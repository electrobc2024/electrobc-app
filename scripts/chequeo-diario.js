// Chequeo diario de la app de gestión (solo lectura).
// Uso: NODE_USE_ENV_PROXY=1 node scripts/chequeo-diario.js [url-base]   (por defecto https://app.electrobc.com.ar)
// Abre las secciones principales con Chromium, bloquea toda escritura a la base
// (solo deja pasar lecturas GET) y deja un informe JSON en /tmp/chequeo/informe.json
// con capturas en /tmp/chequeo/*.png. Sale con código 1 si encuentra problemas.
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = (process.argv[2] || 'https://app.electrobc.com.ar').replace(/\/$/, '');
const SB_URL = 'https://wdvzepyxlehmitncnxlv.supabase.co';
const SB_KEY = 'sb_publishable_pMpGWXdigzfRKn2IBznFvg_4is9UlWp';
// Clave de Vercel (Protection Bypass for Automation) para que su control anti-bots deje pasar este chequeo.
// Va en la configuración del entorno, nunca en el código. Se manda solo a la app, no a otros sitios.
const VERCEL_CLAVE = (process.env.VERCEL_AUTOMATION_BYPASS_SECRET || '').trim();
const OUT = '/tmp/chequeo';
// nombre, ruta, texto propio de la sección (prueba de que cambió de pantalla)
const RUTAS = [
  ['Inicio', '/', /esto es lo de hoy/i],
  ['Presupuestos', '/trabajos/presupuestos', /Seguimiento de presupuestos/i],
  ['Por cotizar', '/trabajos/por-cotizar', /Visitas por hacer, relevamientos por cotizar/i],
  ['Clientes', '/trabajos/clientes', /Base de clientes con sus datos/i],
  ['Agenda', '/agenda', /Agenda de obras/i],
  ['Finanzas', '/finanzas', /Ingresos \/ Egresos/i],
  ['Salud del negocio', '/finanzas/salud', /Salud del negocio\s+Salud del negocio|Evolución mensual/i],
  ['Catálogo', '/catalogo/mano-de-obra', /Catálogo de mano de obra/i],
];
const RUIDO = /favicon|Download the React DevTools|in-browser Babel transformer|bluelytics|nominatim|osrm|ERR_ABORTED/i;

async function sbGet(key) {
  const r = await fetch(`${SB_URL}/rest/v1/ebc_data?key=eq.${encodeURIComponent(key)}&select=value,updated_at`,
    { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } });
  if (!r.ok) throw new Error(`Supabase ${key}: HTTP ${r.status}`);
  const d = await r.json();
  return d && d[0] ? d[0] : null;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const inf = { base: BASE, conClaveVercel: !!VERCEL_CLAVE, fecha: new Date().toISOString(), problemas: [], avisos: [], datos: {}, secciones: [], escriturasBloqueadas: [] };
  const problema = (m) => inf.problemas.push(m);

  // 1) Datos directo de la base: cuántos presupuestos hay y cuál es el último número
  let ultimo = null;
  try {
    const q = await sbGet('ebc-quotes-v6');
    let arr = q && q.value; if (typeof arr === 'string') arr = JSON.parse(arr);
    if (!Array.isArray(arr)) { problema('La lista de presupuestos en la base no es una lista.'); arr = []; }
    const nums = arr.map(x => parseInt(x && x.numero, 10)).filter(n => !isNaN(n));
    ultimo = nums.length ? Math.max(...nums) : null;
    const dup = nums.filter((n, i) => nums.indexOf(n) !== i);
    inf.datos.presupuestos = { total: arr.length, conNumero: nums.length, ultimoNumero: ultimo, duplicados: [...new Set(dup)].slice(0, 20), actualizado: q && q.updated_at };
    if (!arr.length) problema('La base devuelve 0 presupuestos.');
    if (dup.length) inf.avisos.push('Números de presupuesto repetidos en la base: ' + [...new Set(dup)].join(', ') + '.');
    const sinId = arr.filter(x => !x || !x.id).length; if (sinId) inf.avisos.push(`${sinId} presupuestos sin id.`);
  } catch (e) { problema('No se pudo leer la base: ' + e.message); }
  try {
    const a = await sbGet('ebc-auth-v1'); var auth = a && a.value;
    if (!auth || !auth.electrobc) problema('No se encontró el usuario Admin en la base (no se puede entrar).');
  } catch (e) { problema('No se pudo leer el login: ' + e.message); }

  // 2) La app en el navegador, entrando como Admin y sin poder escribir nada
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' });
  if (auth && auth.electrobc) {
    const login = JSON.stringify({ u: 'electrobc', h: auth.electrobc.hash.slice(0, 16) });
    await ctx.addInitScript((l) => { try { localStorage.setItem('ebc-login', l); sessionStorage.setItem('ebc-auth', '1'); sessionStorage.setItem('ebc-user', 'electrobc'); } catch (e) {} }, login);
  }
  await ctx.route('**/*', (route) => {
    const r = route.request();
    if (r.url().startsWith(SB_URL) && r.method() !== 'GET' && r.method() !== 'HEAD' && r.method() !== 'OPTIONS') {
      inf.escriturasBloqueadas.push(r.method() + ' ' + r.url().replace(SB_URL, '').slice(0, 120));
      return route.abort();
    }
    if (VERCEL_CLAVE && new URL(r.url()).origin === new URL(BASE).origin) {
      return route.continue({ headers: { ...r.headers(), 'x-vercel-protection-bypass': VERCEL_CLAVE } });
    }
    return route.continue();
  });

  // La app se abre una sola vez y las secciones se recorren desde adentro (sin recargar),
  // para no pedirle a Vercel la página entera ocho veces seguidas.
  const page = await ctx.newPage();
  let errs = [];
  page.on('pageerror', (e) => errs.push('Error JS: ' + (e.message || e).toString().slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !RUIDO.test(m.text())) errs.push('Consola: ' + m.text().slice(0, 300)); });
  page.on('response', (r) => { if (r.status() >= 400 && !RUIDO.test(r.url()) && !r.url().startsWith(SB_URL + '/rest/v1/ebc_data?key=eq.ebc-')) errs.push(`HTTP ${r.status()} ${r.url().slice(0, 150)}`); });

  for (const [nombre, ruta, propio] of RUTAS) {
    errs = [];
    const sec = { nombre, ruta, errores: errs };
    try {
      if (ruta === '/') {
        const resp = await page.goto(BASE + ruta, { waitUntil: 'networkidle', timeout: 60000 });
        sec.http = resp && resp.status();
        if (resp && resp.headers()['x-vercel-mitigated']) {
          inf.bloqueadoPorVercel = true;
          problema(`Vercel frenó al chequeo antes de abrir la app (HTTP ${sec.http}). No se pudo revisar ninguna sección; no indica que la app esté rota.`);
          await page.screenshot({ path: `${OUT}/inicio.png` });
          break;
        }
      } else {
        await page.evaluate((r) => { history.pushState({}, '', r); dispatchEvent(new PopStateEvent('popstate')); }, ruta);
      }
      await page.waitForTimeout(4000);
      const txt = await page.evaluate(() => document.body.innerText || '');
      sec.largoTexto = txt.length;
      sec.inicioTexto = txt.replace(/\s+/g, ' ').slice(0, 300);
      if (!propio.test(txt)) problema(`${nombre}: no apareció el contenido de la sección.`);
      if (sec.http >= 400) problema(`${nombre}: la página respondió HTTP ${sec.http}.`);
      if (txt.trim().length < 80) problema(`${nombre}: la pantalla quedó vacía o casi vacía.`);
      if (/se rompi[oó]|algo sali[oó] mal|something went wrong/i.test(txt)) problema(`${nombre}: muestra un mensaje de error en pantalla.`);
      if (/¿Quién sos\?/.test(txt)) problema(`${nombre}: quedó en la pantalla de login.`);
      if (/Un segundo…|Cargando/.test(txt) && txt.length < 200) problema(`${nombre}: se quedó cargando.`);
      if (nombre === 'Presupuestos' && ultimo) {
        sec.muestraUltimo = new RegExp('#0*' + ultimo + '\\b').test(txt);
        if (!sec.muestraUltimo) problema(`Presupuestos: no aparece el último número de la base (${ultimo}) en la primera hoja.`);
        const m = txt.match(/Todos\s+(\d{1,5})\b/); if (m) sec.totalQueMuestra = +m[1];
        const tb = inf.datos.presupuestos && inf.datos.presupuestos.total;
        if (m && tb && sec.totalQueMuestra < tb) problema(`Presupuestos: la pantalla dice Todos ${sec.totalQueMuestra} pero la base tiene ${tb}.`);
      }
      await page.screenshot({ path: `${OUT}/${ruta === '/' ? 'inicio' : ruta.slice(1).replace(/\//g, '-')}.png` });
    } catch (e) { problema(`${nombre}: no terminó de cargar (${e.message.split('\n')[0]}).`); }
    errs.forEach((e) => problema(`${nombre}: ${e}`));
    inf.secciones.push(sec);
  }
  await browser.close();
  fs.writeFileSync(`${OUT}/informe.json`, JSON.stringify(inf, null, 2));
  console.log(JSON.stringify(inf, null, 2));
  process.exit(inf.problemas.length ? 1 : 0);
})().catch((e) => { console.error('El chequeo falló:', e); process.exit(2); });
