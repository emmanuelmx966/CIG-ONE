/** Módulo 40 — Gestión Documental. */
import { L } from '../helpers.ts'
import { codeF, dateF, entity, enumF, module, str } from '../helpers.ts'

const documents = entity(
  'documents',
  'documents',
  L('Documentos', 'Documents'),
  'document-management',
  'company',
  [
    codeF(),
    str('title', L('Título', 'Title'), { required: true, listVisible: true }),
    enumF('doc_type', L('Tipo', 'Type'), ['policy', 'procedure', 'work_instruction', 'form', 'record', 'manual'], {
      required: true,
      listVisible: true,
    }),
    str('area', L('Área', 'Area'), { maxLength: 60, listVisible: true }),
    str('version', L('Versión', 'Version'), { maxLength: 20, listVisible: true }),
    str('file_name', L('Archivo', 'File'), { maxLength: 200 }),
    enumF('status', L('Estado', 'Status'), ['draft', 'review', 'approved', 'obsolete'], {
      defaultValue: 'draft',
      listVisible: true,
    }),
    dateF('approved_at', L('Aprobado el', 'Approved on')),
  ],
  {
    workflow: {
      initial: 'draft',
      transitions: [
        { from: 'draft', to: 'review', label: L('A revisión', 'To review') },
        { from: 'review', to: 'approved', permission: 'approve', label: L('Aprobar', 'Approve') },
        { from: 'approved', to: 'obsolete', permission: 'approve', label: L('Obsoletar', 'Obsolete') },
      ],
    },
  },
)

export const documentManagementModule = module(
  'document-management',
  L('Gestión Documental', 'Document Management'),
  L(
    'Control documental por área y versión con ciclo draft → revisión → aprobado → obsoleto.',
    'Document control per area and version with a draft → review → approved → obsolete cycle.',
  ),
  'platform',
  'files',
  [documents],
)
