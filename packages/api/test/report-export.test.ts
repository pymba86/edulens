import test from 'node:test'
import assert from 'node:assert/strict'

import type { MonitoringSummaryRowDto } from '@edulens/shared'

import { buildSummaryWorkbookBuffer } from '../src/utils/report-export.js'

const rows: MonitoringSummaryRowDto[] = [
  {
    organizationId: 'org-1',
    organizationName: 'МБОУ СОШ №1',
    totalEmployees: 10,
    pedagogicalEmployees: 8,
    staffingRate: 80,
    vacancyRate: 20,
    youngTeachersRate: 10,
    seniorTeachersRate: 50,
    overdueAttestations: 2,
    overdueTrainings: 1,
  },
]

test('xlsx export creates zip workbook buffer', () => {
  const buffer = buildSummaryWorkbookBuffer(rows)

  assert.equal(buffer.subarray(0, 2).toString(), 'PK')
  assert.equal(buffer.includes(Buffer.from('xl/workbook.xml')), true)
})
