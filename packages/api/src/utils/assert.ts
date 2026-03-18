export type Assert = {
  <T>(value: T, error: Error): asserts value
}

export const assert: Assert = (value, error) => {
  if (!value) {
    throw error
  }
}
