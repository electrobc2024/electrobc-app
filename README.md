# Web de Electro BC

Esta rama (`web`) tiene solo la página pública. La app de gestión está en `main` y no se toca desde acá.

- Archivos de la web: `public/`
- Cloudflare (Worker `electrobc`) está conectado a esta rama: cada push se publica solo en 1-2 minutos.
- Configuración en Cloudflare → Workers → electrobc → Settings → Build: rama `web`, deploy command `npx wrangler deploy`, sin build command.
- La web publicada: https://electrobc.electrobcservicios.workers.dev (después, el dominio propio).
