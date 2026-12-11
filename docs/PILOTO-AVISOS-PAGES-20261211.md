# Mi Congregación: piloto de avisos en Cloudflare Pages
- Base de hosting: rama privada de preview ya conectada a Pages y protegida por Access. No se activa producción de Pages, no se cambia GitHub visibilidad, Vercel, DNS, ni Supabase.
- El flujo Vercel que se porta es el lector publicado en 330cfa0. La vista de prueba conserva su contrato y controles con Request/Response y Web Crypto. La autoridad y avisos son fixtures en memoria, no consultas reales. No escribe ni publica avisos.
- Entrada: /api/qa/piloto-avisos en el Pages protegido. La UI muestra una cuenta de muestra admitida y otra rechazada. No usar credenciales reales.
- Verificar: dos avisos rotulados Reuniones y Servicio; la lectura repetida no duplica; sesión denegada, cierre y datos sin caché; dominio oficial no sirve este fixture. Esta prueba no valida Auth real, RLS, entrega cruzada ni un cambio de producción.
- Antes de un cambio de hosting, probar por separado la identidad y avisos con cuentas aprobadas por Core; no desbloquear permisos ni modificar callbacks de producción durante esta prueba.
