// Prueba el aviso de novedades con datos inventados, en celular y compu. Uso: node novedades/herramientas/prueba.js [carpeta para capturas]
const fs = require('fs'), path = require('path');
const { RAIZ, servidor, dispositivo, abrirNavegador } = require('./app-de-prueba.js');
const OUT = process.argv[2]; if (OUT) fs.mkdirSync(OUT, { recursive: true });
let mal = 0; const ok = (n, c) => { if (!c) mal++; console.log(c ? 'OK   ' : 'FALLA', n); };
const lista = JSON.parse(fs.readFileSync(RAIZ + '/novedades/novedades.json', 'utf8'));
const foto = async (p, n) => { if (OUT) await p.screenshot({ path: path.join(OUT, n + '.png') }); };
const dia = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
// Reemplaza el listado por uno de prueba en ese dispositivo
const conLista = (p, l) => p.route('**/novedades/novedades.json', (r) => l() ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(l()) }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
const X = lista[0], hoy = [Object.assign({}, X, { fecha: dia(0) })];
const COMPARTIR = `navigator.canShare=()=>true;navigator.share=(d)=>{window.__s=d;return Promise.resolve()};`;

(async () => {
  lista.forEach((x) => {
    ok(`${x.id}: datos completos`, /^[a-z0-9-]+$/.test(x.id) && /^\d{4}-\d\d-\d\d$/.test(x.fecha) && x.resumen && x.ir.v && x.pasos.length > 0);
    ok(`${x.id}: tiene su PDF`, !x.pdf || fs.existsSync(`${RAIZ}/novedades/${x.id}.pdf`));
  });
  const nav = await abrirNavegador(), s = await servidor(), base = {};
  const D = '.ebc-nv', G = '.ebc-nvg';
  const abrir = async (o, l, ruta = '/') => { const p = await dispositivo(nav, Object.assign({ base }, o)); await conLista(p, l || (() => hoy)); await p.goto(s.base + ruta); await p.waitForTimeout(2200); return p; };

  let p = await abrir({ init: COMPARTIR });
  ok('celular: aparece al entrar', await p.locator(D).count() === 1); await foto(p, 'celular-cartel');
  await p.getByRole('button', { name: 'Mandar por WhatsApp' }).click(); await p.waitForTimeout(300);
  ok('celular: comparte el PDF', await p.evaluate(async () => { const f = window.__s && window.__s.files[0]; return !!f && f.type === 'application/pdf' && /^%PDF/.test(await f.text()); }));
  await p.getByRole('button', { name: 'Ir a probarlo' }).click(); await p.waitForTimeout(1200);
  ok('lleva al lugar y lo marca', await p.locator(X.marca + '.ebc-nv-on').count() === 1 && await p.locator(X.marca).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight - 150; }));
  ok('guía en el paso 1', await p.locator(G).getByText('Paso 1 de ' + X.pasos.length).count() === 1); await foto(p, 'celular-guia');
  await p.locator(G).getByText('Siguiente').click(); await p.locator('#ebc-tableros').getByText('Cargar tableros').click(); await p.waitForTimeout(400);
  ok('la guía no tapa el botón Guardar', await p.evaluate(() => document.querySelector('.ebc-qp-ft').getBoundingClientRect().bottom <= document.querySelector('.ebc-nvg').getBoundingClientRect().top + 1)); await foto(p, 'celular-guia-en-la-carga');
  await p.getByRole('button', { name: 'Cancelar' }).click();
  for (let i = 2; i < X.pasos.length; i++) await p.locator(G).getByText('Siguiente').click();
  await p.locator(G).getByText('Listo').click(); ok('la guía termina', await p.locator(G).count() === 0 && await p.locator('.ebc-nv-on').count() === 0);
  await p.goto(s.base); await p.waitForTimeout(2200); ok('no vuelve a aparecer', await p.locator(D).count() === 0);
  await p.getByRole('button', { name: 'Más' }).click(); await p.getByRole('button', { name: 'Novedades' }).click();
  ok('queda en el menú', await p.locator(D).getByText('Ver instructivo').count() === 1); ok('celular: sin errores', !p.errores.length);

  p = await abrir({ celular: false }); ok('misma persona en la compu: ya la vio', await p.locator(D).count() === 0);
  p = await abrir({ celular: false, usuario: 'fede' }); ok('otra persona: le aparece', await p.locator(D).count() === 1); await foto(p, 'compu-cartel');
  await p.evaluate(() => { window.open = (u) => { window.__u = u; }; }); await p.getByRole('button', { name: 'Mandar por WhatsApp' }).click();
  ok('compu: WhatsApp con el link al PDF', decodeURIComponent(await p.evaluate(() => window.__u)).endsWith(`https://app.electrobc.com.ar/novedades/${X.id}.pdf`));
  await p.getByRole('button', { name: 'Ir a probarlo' }).click(); await p.waitForTimeout(1200); await foto(p, 'compu-guia'); ok('compu: guía abierta', await p.locator(G).count() === 1 && !p.errores.length);

  p = await abrir({ base: {}, celular: false, init: `localStorage.setItem('ebc-theme','dark');` }, () => [hoy[0], Object.assign({}, X, { id: 'otra', titulo: ['Otra', 'novedad'], fecha: dia(3), pdf: false }), Object.assign({}, X, { id: 'vieja', fecha: dia(80) })]);
  ok('varias juntas, sin las viejas', await p.locator('.ebc-nv-i').count() === 2 && await p.getByText('Hay 2 novedades').count() === 1); await foto(p, 'compu-varias-oscuro');
  await p.keyboard.press('Escape'); ok('se cierra con Escape', await p.locator(D).count() === 0);
  await p.locator('.ebc-tb').getByText('Novedades').click(); ok('compu: la lista trae todas', await p.locator('.ebc-nv-i').count() === 3);

  p = await abrir({ base: {}, usuario: 'fede' }, () => null); ok('sin listado: la app abre igual', await p.locator(D).count() === 0 && !p.errores.length);

  // Publicada con la app abierta: al volver a la app avisa, y "Ir a probarlo" recarga para tener la versión nueva
  let l = []; const volver = async () => { await p.evaluate(() => { const n = Date.now; Date.now = () => n() + 7e5; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(700); };
  p = await abrir({ base: {} }, () => l, '/presupuesto/nuevo'); l = hoy; await volver(); ok('no interrumpe un presupuesto a medio cargar', await p.locator(D).count() === 0);
  l = []; p = await abrir({ base: {} }, () => l); l = hoy; await volver(); ok('con la app abierta: avisa al volver', await p.locator(D).count() === 1);
  await p.evaluate(() => { window.__vieja = 1; }); await p.getByRole('button', { name: 'Ir a probarlo' }).click(); await p.waitForTimeout(3500);
  ok('recarga y lleva a probarla', await p.evaluate(() => !window.__vieja && !location.search) && await p.locator(G).count() === 1);
  await nav.close(); console.log(mal ? mal + ' con problemas' : 'Todo bien'); process.exit(mal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
