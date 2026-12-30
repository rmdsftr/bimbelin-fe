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

const eWallets = ['DANA', 'GoPay', 'LinkAja', 'OVO', 'ShopeePay']

export const bankOptions = [
  ...[...banks, ...eWallets].map((nama) => ({ value: nama, label: nama })),
  { value: BANK_LAINNYA, label: 'Lainnya' },
]

export const noRekeningPlaceholder = (bank: string) => {
  if (!bank) return 'Pilih bank atau e-wallet dulu'
  return eWallets.includes(bank) ? `Nomor HP akun ${bank}` : 'Nomor rekening'
}
