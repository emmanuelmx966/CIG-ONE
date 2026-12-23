# Gestión Documental

> Módulo `document-management` — Plataforma · Ruta: `/es/modules/document-management`

Control documental por área y versión con ciclo draft → revisión → aprobado → obsoleto.

## Permisos

`document-management:read` · `document-management:write` · `document-management:approve`

## Entidades

### Documentos (`documents`)

- Tabla: `documents`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Título |
| `doc_type` | enum | sí | Tipo — policy · procedure · work_instruction · form · record · manual |
| `area` | string | — | Área |
| `version` | string | — | Versión |
| `file_name` | string | — | Archivo |
| `status` | enum | — | Estado — draft · review · approved · obsolete |
| `approved_at` | date | — | Aprobado el |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `review`
- `review` → `approved` *(requiere approve)*
- `approved` → `obsolete` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
