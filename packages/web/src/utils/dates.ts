import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import utc from 'dayjs/plugin/utc'

dayjs.extend(customParseFormat)
dayjs.extend(localizedFormat)
dayjs.extend(utc)
dayjs.locale('ru')

const dateInputFormat = 'YYYY-MM-DD'

export const formatDate = (value: string | null | undefined) => {
  if (!value) {
    return '—'
  }

  const parsed = dayjs(value, dateInputFormat, true)

  if (parsed.isValid()) {
    return parsed.format('DD.MM.YYYY')
  }

  const dateTime = dayjs.utc(value)

  return dateTime.isValid() ? dateTime.local().format('DD.MM.YYYY') : value
}

export const formatDateTime = (value: string | null | undefined) => {
  if (!value) {
    return '—'
  }

  const parsed = dayjs.utc(value)

  return parsed.isValid() ? parsed.local().format('DD.MM.YYYY HH:mm') : value
}

export const toDateInputValue = (value?: string | null) => {
  if (!value) {
    return dayjs().format(dateInputFormat)
  }

  const parsedDate = dayjs(value, dateInputFormat, true)

  if (parsedDate.isValid()) {
    return parsedDate.format(dateInputFormat)
  }

  const parsedDateTime = dayjs.utc(value)

  return parsedDateTime.isValid() ? parsedDateTime.local().format(dateInputFormat) : dayjs().format(dateInputFormat)
}
