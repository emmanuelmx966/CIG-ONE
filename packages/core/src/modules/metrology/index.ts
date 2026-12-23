/** Módulo 29 — Metrología y Calibración. */
import { L } from '../helpers.ts'
import { codeF, dateF, dec, entity, enumF, fkF, module, nameF, qty, str } from '../helpers.ts'

const measurementInstruments = entity(
  'measurement-instruments',
  'measurement_instruments',
  L('Instrumentos de medición', 'Measurement instruments'),
  'metrology',
  'plant',
  [
    codeF(),
    nameF(),
    str('instrument_type', L('Tipo de instrumento', 'Instrument type'), { maxLength: 60, listVisible: true }),
    str('manufacturer', L('Fabricante', 'Manufacturer'), { maxLength: 100 }),
    str('serial_no', L('Número de serie', 'Serial number'), { maxLength: 60, listVisible: true }),
    qty('range_min', L('Rango mínimo', 'Range min')),
    qty('range_max', L('Rango máximo', 'Range max')),
    str('unit', L('Unidad', 'Unit'), { maxLength: 20 }),
    dateF('calibration_due', L('Calibración vence', 'Calibration due'), { listVisible: true }),
    enumF('status', L('Estado', 'Status'), ['active', 'out_of_service', 'retired'], {
      defaultValue: 'active',
      listVisible: true,
    }),
  ],
)

const calibrationRecords = entity(
  'calibration-records',
  'calibration_records',
  L('Registros de calibración', 'Calibration records'),
  'metrology',
  'none',
  [
    fkF('instrument_id', L('Instrumento', 'Instrument'), 'measurement-instruments', 'code', {
      required: true,
      listVisible: true,
    }),
    dateF('calibration_date', L('Fecha de calibración', 'Calibration date'), {
      required: true,
      listVisible: true,
    }),
    dateF('next_due', L('Próxima calibración', 'Next due'), { required: true, listVisible: true }),
    str('performed_by', L('Realizada por', 'Performed by'), { required: true, maxLength: 200 }),
    enumF('result', L('Resultado', 'Result'), ['pass', 'adjusted', 'fail'], {
      required: true,
      listVisible: true,
    }),
    str('certificate_no', L('Certificado', 'Certificate'), { maxLength: 60 }),
    dec('deviation', L('Desviación', 'Deviation'), [18, 6]),
  ],
)

export const metrologyModule = module(
  'metrology',
  L('Metrología y Calibración', 'Metrology and Calibration'),
  L(
    'Instrumentos de medición con rango y vencimiento de calibración, e historial certificado de calibraciones.',
    'Measurement instruments with range and calibration due date, and certified calibration history.',
  ),
  'quality',
  'ruler',
  [measurementInstruments, calibrationRecords],
)
