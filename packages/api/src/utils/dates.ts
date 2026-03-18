export const calculateAge = (value: string | null) => {
  if (!value) {
    return null
  }

  const birthDate = new Date(value)
  const now = new Date()

  let age = now.getFullYear() - birthDate.getFullYear()
  const monthDiff = now.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
    age -= 1
  }

  return age
}

export const safePercent = (value: number, total: number) => {
  if (!total) {
    return 0
  }

  return Number(((value / total) * 100).toFixed(2))
}

export const roundMetric = (value: number) => Number(value.toFixed(2))

