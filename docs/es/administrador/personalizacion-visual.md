# Personalización visual desde el navegador

> Logo, favicon, colores, tema y nombre de la aplicación se personalizan **sin tocar código ni recompilar**, por despliegue (cada cliente tiene su propia fila en `branding_settings`). Cambios: *Administración → Personalización visual* (puerto 8081).

## Qué se puede personalizar

| Elemento | Detalle | Mecanismo |
| --- | --- | --- |
| **Nombre de la app** | Título de pestaña, login y barra lateral | `branding_settings.app_name`, inyectado en `generateMetadata` |
| **Logo** | PNG, SVG o WebP ≤ 2 MB | `branding_settings.logo_data` (bytea) servido en `/api/branding/logo` |
| **Favicon** | PNG, SVG o ICO ≤ 512 KB | `branding_settings.favicon_data`, servido en `/api/branding/favicon`; el navegador actualiza el `<link rel="icon">` sin recargar |
| **Colores** | primario, secundario, acento, fondo, superficie, texto | Variables CSS `--brand-*` sobre `:root`, mapeadas por Tailwind v4 (`@theme inline`) |
| **Tema** | claro / oscuro / sistema | Clase `.dark` + preferencia guardada |

## Cómo funciona por dentro

1. **Persistencia**: la tabla `branding_settings` guarda todo (incluidos los binarios del logo y favicon) en PostgreSQL; el respaldo de la base incluye la personalización.
2. **Inyección**: el layout raíz de cada app lee la fila y emite un bloque `<style id="cig-branding">` con las variables CSS en cada petición — nada queda compilado.
3. **Validación**: colores hex `#RRGGBB` (restricción SQL también), tipos MIME y tamaños permitidos, nombre 1-100 caracteres.
4. **Aplicación inmediata**: al guardar, el formulario aplica las variables al documento actual y refresca el favicon con parámetro anti-caché. En el sistema general el cambio es visible en la siguiente navegación (renderizado por petición).
5. **Aislamiento por cliente**: al ser una tabla con clave por despliegue, dos clientes en dos bases (o dos esquemas) nunca comparten branding.

## Vista previa

El panel lateral derecho del formulario muestra en vivo el efecto de colores y nombre (superficie, tarjetas, botones) antes de guardar. El botón *Vista previa* aplica la paleta a toda la página sin escribirla en base de datos.

## Pruebas que lo garantizan

- `tests/integration/branding.test.ts` — persistencia, validación de color/MIME/tamaño, servido de binarios, borrado, auditoría de quién cambió.
- E2E pasos 17-19: cambio de color + subida de logo desde `:8081`, visibles inmediatamente en `:8080`.
