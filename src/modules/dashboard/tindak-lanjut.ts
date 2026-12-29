import {
  BookOpenText,
  CircleCheck,
  ClipboardList,
  ClockAlert,
  Coins,
  FilePenLine,
  HandCoins,
  ImagePlus,
  ReceiptText,
  UserCheck,
  type LucideIcon,
} from 'lucide-react'
import type { TindakLanjut, TindakLanjutTutor } from './types'

export type TindakLanjutItem<K extends string> = {
  key: K
  label: string
  icon: LucideIcon
  to: string
}

const TAGIHAN_PATH = '/owner/tagihan?tab=tagihan'
const HONOR_PATH = '/owner/tagihan?tab=pembayaran'
const HONOR_KOSONG_PATH = '/owner/pertemuan?honor=kosong'
const PERTEMUAN_TUTOR_PATH = '/tutor/pertemuan'

export const tindakLanjutOwner: TindakLanjutItem<keyof TindakLanjut>[] = [
  {
    key: 'pertemuanBelumSelesai',
    label: 'Pertemuan lewat belum selesai',
    icon: ClockAlert,
    to: '/owner/pertemuan',
  },
  { key: 'pertemuanBelumDitagih', label: 'Pertemuan belum ditagih', icon: ReceiptText, to: TAGIHAN_PATH },
  { key: 'honorBelumDiisi', label: 'Honor belum diisi', icon: Coins, to: HONOR_KOSONG_PATH },
  { key: 'honorBelumDiproses', label: 'Honor belum diproses', icon: HandCoins, to: HONOR_PATH },
  { key: 'tagihanDraft', label: 'Tagihan draft', icon: FilePenLine, to: TAGIHAN_PATH },
  { key: 'honorDraft', label: 'Honor draft', icon: FilePenLine, to: HONOR_PATH },
]

export const tindakLanjutTutor: TindakLanjutItem<keyof TindakLanjutTutor>[] = [
  { key: 'materiBelumDiisi', label: 'Materi belum diisi', icon: BookOpenText, to: PERTEMUAN_TUTOR_PATH },
  { key: 'dokumentasiBelumAda', label: 'Dokumentasi belum ada', icon: ImagePlus, to: PERTEMUAN_TUTOR_PATH },
  { key: 'absensiBelumDiisi', label: 'Absensi belum diisi', icon: UserCheck, to: PERTEMUAN_TUTOR_PATH },
  { key: 'penilaianBelumLengkap', label: 'Penilaian belum lengkap', icon: ClipboardList, to: PERTEMUAN_TUTOR_PATH },
  { key: 'siapDiselesaikan', label: 'Siap diselesaikan', icon: CircleCheck, to: PERTEMUAN_TUTOR_PATH },
]
