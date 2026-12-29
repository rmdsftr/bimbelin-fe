import { useCallback } from 'react'

export function FotoPreview({ file, className }: { file: File; className: string }) {
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return
      const url = URL.createObjectURL(file)
      img.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={ref} alt={file.name} className={className} />
}
