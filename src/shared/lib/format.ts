const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const thousands = new Intl.NumberFormat('id-ID')

export const formatRupiah = (value: number) => rupiah.format(value)

export const formatThousands = (digits: string) => (digits ? thousands.format(Number(digits)) : '')

export const parseDigits = (text: string, maxLength = 12) =>
  text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, maxLength)
