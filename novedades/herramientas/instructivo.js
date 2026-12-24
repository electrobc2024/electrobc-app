// Arma novedades/<id>.pdf con los pasos de novedades.json y las capturas de novedades/capturas/<id>/<paso>.png.
// Uso: node novedades/herramientas/instructivo.js <id> [--sin-capturas]   (--sin-capturas: usa las que ya están guardadas)
const fs = require('fs'), path = require('path');
const { RAIZ, FUENTE, servidor, dispositivo, abrirNavegador } = require('./app-de-prueba.js');
const [id, sin] = process.argv.slice(2);
const x = JSON.parse(fs.readFileSync(RAIZ + '/novedades/novedades.json', 'utf8')).find((n) => n.id === id);
if (!x) { console.error('No está en novedades.json: ' + id); process.exit(1); }
const dir = `${RAIZ}/novedades/capturas/${id}`;
const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const logo = fs.readFileSync(RAIZ + '/index.html', 'utf8').match(/const PZ_LOGO = "(.*?)";\n/)[1].replace(/\\"/g, '"');
const [a, m, d] = x.fecha.split('-');
const sitio = 'app.electrobc.com.ar';

(async () => {
  const nav = await abrirNavegador();
  if (!sin) {
    const s = await servidor(); fs.mkdirSync(dir, { recursive: true });
    const p = await dispositivo(nav, { celular: true });
    const foto = async (n) => { await p.waitForTimeout(350); await p.screenshot({ path: `${dir}/${n}.png` }); };
    await require(`./capturas/${id}.js`)({ p, base: s.base, foto });
    if (p.errores.length) throw new Error('La app dio errores: ' + p.errores.join(' | '));
    s.cerrar();
  }
  const img = (n) => fs.existsSync(`${dir}/${n}.png`) ? `<img src="data:image/png;base64,${fs.readFileSync(`${dir}/${n}.png`).toString('base64')}">` : '';
  const paso = (q, i) => `<section class="p"><div class="t"><span>${i + 1}</span><h2>${e(q[0])}</h2><p>${e(q[1])}</p></div>${img(i + 1)}</section>`;
  const pares = []; for (let i = 0; i < x.pasos.length; i += 2) pares.push(x.pasos.slice(i, i + 2).map((q, j) => paso(q, i + j)).join(''));
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Instructivo: ${e(x.titulo.join(' '))}</title><style>${FUENTE}
@page{size:148mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Inter Tight",sans-serif;color:#151514;-webkit-print-color-adjust:exact}
.h{width:148mm;height:210mm;padding:13mm 12mm;position:relative;break-after:page;overflow:hidden}.h:last-child{break-after:auto}
.m{display:flex;align-items:center;gap:3mm;font-size:11pt;font-weight:700}
.tapa{background:#151514;color:#fff;display:flex;flex-direction:column}.tapa .m svg path:last-child{fill:#fff}
.tapa .c{margin-top:auto}.tapa small{font-size:12pt;font-weight:600;color:#EC6C0C}.tapa h1{font-size:40pt;line-height:1.05;letter-spacing:-.02em;font-weight:300;margin:4mm 0 7mm}.tapa h1 b{font-weight:700}
.tapa p{font-size:14pt;line-height:1.45;margin:0;max-width:112mm}.tapa .f{margin-top:16mm;font-size:11pt;line-height:1.5;color:#D9D8D4}.tapa a{color:#fff;font-weight:600}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:9mm;align-items:start}
.p .t{height:57mm}.p span{display:inline-flex;width:8mm;height:8mm;border-radius:50%;border:.35mm solid #151514;align-items:center;justify-content:center;font-size:11pt;font-weight:600}
.p h2{font-size:15pt;line-height:1.15;font-weight:700;margin:3mm 0 2mm}.p p{font-size:11.5pt;line-height:1.4;margin:0}
.p img{display:block;width:100%;border:.3mm solid #C9C9C6;border-radius:4mm}
</style><div class="h tapa"><div class="m">${logo}<span>ELECTRO BC</span></div><div class="c"><small>Novedad en la app, ${+d}/${+m}/${a}</small><h1>${e(x.titulo[0])} <b>${e(x.titulo[1] || '')}</b></h1><p>${e(x.resumen)}</p>
<div class="f">Para probarlo, abrí <a href="https://${sitio}/?novedad=${id}">${sitio}/?novedad=${id}</a><br>La app te lleva y te guía paso a paso. Las capturas tienen datos inventados.</div></div></div>
${pares.map((q) => `<div class="h"><div class="dos">${q}</div></div>`).join('')}</html>`;
  const p = await (await nav.newContext()).newPage();
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const corta = await p.evaluate(() => [...document.querySelectorAll('.h,.p .t')].filter((h) => h.scrollHeight > h.clientHeight + 1).length);
  if (corta) throw new Error('Hay texto que no entra en la hoja: acortá los pasos.');
  await p.pdf({ path: `${RAIZ}/novedades/${id}.pdf`, preferCSSPageSize: true, printBackground: true });
  await nav.close(); console.log(`novedades/${id}.pdf`, Math.round(fs.statSync(`${RAIZ}/novedades/${id}.pdf`).size / 1024) + ' KB');
  process.exit();
})().catch((er) => { console.error(er); process.exit(1); });
