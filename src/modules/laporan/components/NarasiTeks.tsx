import { Fragment } from 'react'
import { toPotongan } from '../narasi'

export function NarasiTeks({ teks }: { teks: string }) {
  return toPotongan(teks).map((potongan, index) =>
    potongan.tebal ? (
      <strong key={index}>{potongan.teks}</strong>
    ) : (
      <Fragment key={index}>{potongan.teks}</Fragment>
    ),
  )
}
