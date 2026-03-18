import type { MonitoringSummaryRowDto } from '@edulens/shared'

const reportColumns = [
  { key: 'organizationName', label: 'Организация' },
  { key: 'totalEmployees', label: 'Сотрудники' },
  { key: 'pedagogicalEmployees', label: 'Педагоги' },
  { key: 'staffingRate', label: 'Укомплектованность, %' },
  { key: 'vacancyRate', label: 'Вакансии, %' },
  { key: 'youngTeachersRate', label: 'Молодые педагоги, %' },
  { key: 'seniorTeachersRate', label: 'Старшая группа, %' },
  { key: 'overdueAttestations', label: 'Просроченные аттестации' },
  { key: 'overdueTrainings', label: 'Просроченное ПК' },
] as const

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const columnLetter = (index: number) => {
  let current = index
  let result = ''

  while (current >= 0) {
    result = String.fromCharCode(65 + (current % 26)) + result
    current = Math.floor(current / 26) - 1
  }

  return result
}

const createSheetXml = (rows: MonitoringSummaryRowDto[]) => {
  const headerRow = reportColumns
    .map(
      (column, index) =>
        `<c r="${columnLetter(index)}1" t="inlineStr"><is><t>${escapeXml(column.label)}</t></is></c>`,
    )
    .join('')

  const dataRows = rows
    .map((row, rowIndex) => {
      const cells = reportColumns
        .map((column, columnIndex) => {
          const reference = `${columnLetter(columnIndex)}${rowIndex + 2}`
          const value = row[column.key]

          if (typeof value === 'number') {
            return `<c r="${reference}" t="n"><v>${value}</v></c>`
          }

          return `<c r="${reference}" t="inlineStr"><is><t>${escapeXml(String(value ?? ''))}</t></is></c>`
        })
        .join('')

      return `<row r="${rowIndex + 2}">${cells}</row>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="15"/>
  <cols>${reportColumns
    .map((_, index) => `<col min="${index + 1}" max="${index + 1}" width="20" customWidth="1"/>`)
    .join('')}</cols>
  <sheetData>
    <row r="1">${headerRow}</row>
    ${dataRows}
  </sheetData>
</worksheet>`
}

const createWorkbookFiles = (rows: MonitoringSummaryRowDto[]) => [
  {
    name: '[Content_Types].xml',
    data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`),
  },
  {
    name: '_rels/.rels',
    data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
  },
  {
    name: 'xl/workbook.xml',
    data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Summary" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`),
  },
  {
    name: 'xl/_rels/workbook.xml.rels',
    data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),
  },
  {
    name: 'xl/worksheets/sheet1.xml',
    data: Buffer.from(createSheetXml(rows)),
  },
  {
    name: 'xl/styles.xml',
    data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1">
    <font>
      <sz val="11"/>
      <name val="Calibri"/>
    </font>
  </fonts>
  <fills count="1">
    <fill>
      <patternFill patternType="none"/>
    </fill>
  </fills>
  <borders count="1">
    <border/>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
  </cellXfs>
</styleSheet>`),
  },
]

const createCrc32Table = () => {
  const table = new Uint32Array(256)

  for (let index = 0; index < 256; index += 1) {
    let current = index

    for (let bit = 0; bit < 8; bit += 1) {
      current = (current & 1) === 1 ? (0xedb88320 ^ (current >>> 1)) : (current >>> 1)
    }

    table[index] = current >>> 0
  }

  return table
}

const crc32Table = createCrc32Table()

const calculateCrc32 = (buffer: Buffer) => {
  let crc = 0xffffffff

  for (const value of buffer) {
    crc = crc32Table[(crc ^ value) & 0xff] ^ (crc >>> 8)
  }

  return (crc ^ 0xffffffff) >>> 0
}

const getDosDateTime = (value: Date) => {
  const year = Math.max(value.getFullYear(), 1980)
  const month = value.getMonth() + 1
  const day = value.getDate()
  const hours = value.getHours()
  const minutes = value.getMinutes()
  const seconds = Math.floor(value.getSeconds() / 2)

  const dosTime = (hours << 11) | (minutes << 5) | seconds
  const dosDate = ((year - 1980) << 9) | (month << 5) | day

  return {
    dosDate,
    dosTime,
  }
}

const createStoredZip = (files: Array<{ name: string; data: Buffer }>) => {
  const localParts: Buffer[] = []
  const centralParts: Buffer[] = []
  let offset = 0
  const now = getDosDateTime(new Date())

  files.forEach((file) => {
    const fileName = Buffer.from(file.name)
    const crc32 = calculateCrc32(file.data)

    const localHeader = Buffer.alloc(30)
    localHeader.writeUInt32LE(0x04034b50, 0)
    localHeader.writeUInt16LE(20, 4)
    localHeader.writeUInt16LE(0, 6)
    localHeader.writeUInt16LE(0, 8)
    localHeader.writeUInt16LE(now.dosTime, 10)
    localHeader.writeUInt16LE(now.dosDate, 12)
    localHeader.writeUInt32LE(crc32, 14)
    localHeader.writeUInt32LE(file.data.length, 18)
    localHeader.writeUInt32LE(file.data.length, 22)
    localHeader.writeUInt16LE(fileName.length, 26)
    localHeader.writeUInt16LE(0, 28)

    localParts.push(localHeader, fileName, file.data)

    const centralHeader = Buffer.alloc(46)
    centralHeader.writeUInt32LE(0x02014b50, 0)
    centralHeader.writeUInt16LE(20, 4)
    centralHeader.writeUInt16LE(20, 6)
    centralHeader.writeUInt16LE(0, 8)
    centralHeader.writeUInt16LE(0, 10)
    centralHeader.writeUInt16LE(now.dosTime, 12)
    centralHeader.writeUInt16LE(now.dosDate, 14)
    centralHeader.writeUInt32LE(crc32, 16)
    centralHeader.writeUInt32LE(file.data.length, 20)
    centralHeader.writeUInt32LE(file.data.length, 24)
    centralHeader.writeUInt16LE(fileName.length, 28)
    centralHeader.writeUInt16LE(0, 30)
    centralHeader.writeUInt16LE(0, 32)
    centralHeader.writeUInt16LE(0, 34)
    centralHeader.writeUInt16LE(0, 36)
    centralHeader.writeUInt32LE(0, 38)
    centralHeader.writeUInt32LE(offset, 42)

    centralParts.push(centralHeader, fileName)
    offset += localHeader.length + fileName.length + file.data.length
  })

  const centralDirectory = Buffer.concat(centralParts)
  const localDirectory = Buffer.concat(localParts)
  const endOfCentralDirectory = Buffer.alloc(22)

  endOfCentralDirectory.writeUInt32LE(0x06054b50, 0)
  endOfCentralDirectory.writeUInt16LE(0, 4)
  endOfCentralDirectory.writeUInt16LE(0, 6)
  endOfCentralDirectory.writeUInt16LE(files.length, 8)
  endOfCentralDirectory.writeUInt16LE(files.length, 10)
  endOfCentralDirectory.writeUInt32LE(centralDirectory.length, 12)
  endOfCentralDirectory.writeUInt32LE(localDirectory.length, 16)
  endOfCentralDirectory.writeUInt16LE(0, 20)

  return Buffer.concat([localDirectory, centralDirectory, endOfCentralDirectory])
}

export const buildSummaryWorkbookBuffer = (rows: MonitoringSummaryRowDto[]) =>
  createStoredZip(createWorkbookFiles(rows))
