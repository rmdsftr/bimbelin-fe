import { useRef } from 'react'

type FotoServerProps = {
  url: string
  alt: string
  className: string
  onExpired: () => void
}

export function FotoServer({ url, alt, className, onExpired }: FotoServerProps) {
  const retried = useRef(false)

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      onLoad={() => {
        retried.current = false
      }}
      onError={() => {
        if (retried.current) return
        retried.current = true
        onExpired()
      }}
    />
  )
}
