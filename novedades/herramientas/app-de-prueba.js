// Abre la app de este repositorio en un navegador de prueba: datos inventados y base simulada en memoria (nunca toca la base real).
// Lo usan capturas.js y prueba.js. Necesita Playwright; React y la tipografía se instalan solos en una carpeta temporal.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '../..');
const LIB = path.join(os.tmpdir(), 'ebc-novedades-lib');
const MOD = path.join(LIB, 'node_modules');
if (!fs.existsSync(path.join(MOD, '@fontsource'))) {
  fs.mkdirSync(LIB, { recursive: true });
  execFileSync('npm', ['i', '--prefix', LIB, 'react@18.2.0', 'react-dom@18.2.0', '@fontsource/inter-tight@5'], { stdio: 'ignore' });
}
const FUENTE = [300, 400, 500, 600, 700].map((w) =>
  `@font-face{font-family:"Inter Tight";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${MOD}/@fontsource/inter-tight/files/inter-tight-latin-${w}-normal.woff2`).toString('base64')})}`).join('\n');
const semilla = fs.readFileSync(path.join(__dirname, 'datos-inventados.js'), 'utf8');
const TIPO = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.pdf': 'application/pdf' };

function servidor() {
  const s = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    let f = 'index.html';
    if (/^\/t\/[A-Za-z0-9]+\/?$/.test(u)) f = 'tablero.html';
    else if (u === '/sticker-tablero.js') f = 'sticker-tablero.js';
    else if (/^\/novedades\/[a-z0-9-]+\.(json|pdf)$/.test(u) && fs.existsSync(RAIZ + u)) f = u.slice(1);
    r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] });
    fs.createReadStream(path.join(RAIZ, f)).pipe(r);
  });
  return new Promise((ok) => s.listen(0, () => ok({ base: 'http://localhost:' + s.address().port, cerrar: () => s.close() })));
}
// base: objeto {clave: valor} compartible entre dispositivos; usuario: 'guille' | 'fede' | 'electrobc'
async function dispositivo(nav, { base = {}, usuario = 'guille', celular = true, extra = {}, init = '' } = {}) {
  const ctx = await nav.newContext(Object.assign(celular
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1360, height: 860 }, deviceScaleFactor: 2 }, { locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' }, extra));
  await ctx.addInitScript(semilla + `;localStorage.setItem('ebc-login',JSON.stringify({u:'${usuario}',h:'x'}));` +
    `localStorage.setItem('ebc-ayuda-v1',JSON.stringify({inicio:1,pedidos:1,tracker:1,clients:1,form:1,planificacion:1,movimientos:1,dashboard:1,personal:1,catMdo:1,catMat:1,backups:1}));` + init);
  await ctx.route('**/*', (r) => {
    const q = r.request(), u = q.url();
    if (u.startsWith('http://localhost')) return r.continue();
    if (u.includes('unpkg.com/react-dom')) return r.fulfill({ path: MOD + '/react-dom/umd/react-dom.production.min.js', contentType: 'application/javascript' });
    if (u.includes('unpkg.com/react@')) return r.fulfill({ path: MOD + '/react/umd/react.production.min.js', contentType: 'application/javascript' });
    if (u.includes('fonts.googleapis')) return r.fulfill({ contentType: 'text/css', body: FUENTE });
    if (u.includes('supabase.co')) {
      if (q.method() === 'POST') { [].concat(JSON.parse(q.postData())).forEach((y) => { base[y.key] = y.value; }); return r.fulfill({ status: 201, body: '' }); }
      const k = decodeURIComponent((u.match(/key=eq\.([^&]+)/) || [])[1] || '');
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(k in base ? [{ key: k, value: base[k] }] : []) });
    }
    if (/\.js(\?|$)/.test(u)) return r.fulfill({ contentType: 'application/javascript', body: '' });
    return r.fulfill({ status: 404, body: '' });
  });
  const p = await ctx.newPage();
  p.errores = []; p.on('pageerror', (e) => p.errores.push(e.message)); p.on('dialog', (d) => d.accept());
  return p;
}
module.exports = { RAIZ, FUENTE, servidor, dispositivo, abrirNavegador: () => chromium.launch({ args: ['--lang=es-AR'], env: Object.assign({}, process.env, { LANGUAGE: 'es_AR' }) }) };
