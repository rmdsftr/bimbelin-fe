export type TujuanItem = {
  id: string
  text: string
  tujuanId?: string
}

export const tujuanInputId = (id: string) => `tujuan_${id}`
