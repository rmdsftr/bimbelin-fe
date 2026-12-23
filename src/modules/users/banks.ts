export const BANK_LAINNYA = 'lainnya'

const banks = [
  'Bank Jago',
  'Bank Mega',
  'Bank Nagari',
  'Bank Riau Kepri Syariah',
  'Bank Sumut',
  'BCA',
  'BCA Syariah',
  'blu (BCA Digital)',
  'BNI',
  'BRI',
  'BSI (Bank Syariah Indonesia)',
  'BTN',
  'CIMB Niaga',
  'Danamon',
  'Jenius (SMBC Indonesia)',
  'Mandiri',
  'Muamalat',
  'OCBC',
  'Panin',
  'Permata',
  'SeaBank',
]

export const bankOptions = [
  ...banks.map((bank) => ({ value: bank, label: bank })),
  { value: BANK_LAINNYA, label: 'Lainnya' },
]
