# Novedades de la app

Cada cambio que se sube a producción y que el equipo va a notar lleva su entrada acá, en el mismo pull request. Los arreglos internos no.

La app lee `novedades.json` al entrar. A cada persona le muestra una vez lo que no vio, la lleva a probarlo con una guía paso a paso y le deja ver o mandar por WhatsApp el instructivo en PDF. Después queda en "Novedades" (arriba en la compu, en "Más" en el celular).

## Sumar una novedad

1. Agregar una entrada en `novedades.json`:
   - `id`: minúsculas, números y guiones. No se cambia ni se repite: con eso se sabe quién la vio.
   - `fecha`: el día en que se publica (AAAA-MM-DD). Pasados 45 días ya no salta sola.
   - `titulo`: `["parte fina", "parte en negrita"]`, siempre palabras enteras.
   - `resumen`: qué es y para qué sirve, en una o dos frases.
   - `ir`: `{"v":"<pantalla>"}`, con las claves de `RUTAS` en `index.html` (inicio, pedidos, tracker, clients, form, planificacion, movimientos, dashboard, personal, catMdo, catMat, backups). `{"v":"trabajo"}` abre la ficha del último trabajo aceptado.
   - `marca`: selector del lugar nuevo, por ejemplo `#ebc-tableros`. Si no tiene `id`, agregárselo.
   - `pasos`: `[["Qué tocar", "Detalle corto"], …]`. Son los mismos en la guía y en el PDF. La prueba se hace con los datos reales: aclarar cómo salir sin guardar.
   - `pdf`: `true`.
2. Escribir `herramientas/capturas/<id>.js`, que recorre la app y saca una captura por paso (copiar el de `tableros-y-planos`).
3. `node novedades/herramientas/instructivo.js <id>` arma `<id>.pdf`. Usa datos inventados y una base simulada. Mirar el PDF antes de subirlo.
4. `node novedades/herramientas/prueba.js` revisa el listado y el aviso. Prueba la guía con la primera entrada: si lleva a otra pantalla, adaptar esos pasos.

Los PDF son públicos (se abren con el link): nunca poner datos de clientes ni precios reales.
