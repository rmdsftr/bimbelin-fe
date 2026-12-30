const UKURAN_FOTO_MAX_MB = 10
const FORMAT_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
const EKSTENSI_FOTO = /\.(jpe?g|png|webp|heic)$/i

export const validateFoto = (files: File[]) => {
  const errors: string[] = []
  const sesuaiFormat = files.filter((file) => FORMAT_FOTO.includes(file.type) || EKSTENSI_FOTO.test(file.name))
  if (sesuaiFormat.length < files.length) errors.push('Format foto harus JPG, PNG, WEBP, atau HEIC')
  const valid = sesuaiFormat.filter((file) => file.size <= UKURAN_FOTO_MAX_MB * 1024 * 1024)
  if (valid.length < sesuaiFormat.length) errors.push(`Ukuran foto maksimal ${UKURAN_FOTO_MAX_MB} MB`)
  return { valid, errors }
}
