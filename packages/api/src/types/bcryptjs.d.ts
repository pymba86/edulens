declare module 'bcryptjs' {
  const bcryptjs: {
    compareSync: (value: string, hash: string) => boolean
    hashSync: (value: string, salt?: number | string) => string
  }

  export default bcryptjs
}
