import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

export type CameraStatus = 'opening' | 'ready' | 'denied' | 'failed'

type Facing = 'environment' | 'user'

const PHOTO_QUALITY = 0.92

export const isCameraSupported = () => 'mediaDevices' in navigator

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

const isPageVisible = () => document.visibilityState === 'visible'

const isDenied = (error: unknown) => error instanceof DOMException && error.name === 'NotAllowedError'

const stop = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

const hasOtherCamera = async () => {
  const devices = await navigator.mediaDevices.enumerateDevices().catch(() => [])
  return devices.filter((device) => device.kind === 'videoinput').length > 1
}

export function useCamera() {
  const video = useRef<HTMLVideoElement>(null)
  const [facing, setFacing] = useState<Facing>('environment')
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<CameraStatus>('opening')
  const [mirrored, setMirrored] = useState(false)
  const [canFlip, setCanFlip] = useState(false)
  const visible = useSyncExternalStore(subscribeVisibility, isPageVisible)

  useEffect(() => {
    if (!visible) return
    let cancelled = false
    let stream: MediaStream | null = null

    const open = async () => {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: facing }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        })
        if (cancelled) return stop(opened)
        stream = opened

        const [track] = opened.getVideoTracks()
        track.addEventListener('ended', () => {
          if (!cancelled) setStatus('failed')
        })
        const otherCamera = await hasOtherCamera()
        const el = video.current
        if (cancelled || !el) return
        el.srcObject = opened
        await el.play()
        if (cancelled) return

        setMirrored((track.getSettings().facingMode ?? facing) === 'user')
        setCanFlip(otherCamera)
        setStatus('ready')
      } catch (error) {
        if (stream) stop(stream)
        if (!cancelled) setStatus(isDenied(error) ? 'denied' : 'failed')
      }
    }

    void open()
    return () => {
      cancelled = true
      if (stream) stop(stream)
      setStatus('opening')
    }
  }, [facing, attempt, visible])

  const flip = () => {
    setStatus('opening')
    setFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))
  }

  const retry = () => {
    setStatus('opening')
    setAttempt((prev) => prev + 1)
  }

  const takePhoto = async () => {
    const el = video.current
    if (!el?.videoWidth) return null
    const canvas = document.createElement('canvas')
    canvas.width = el.videoWidth
    canvas.height = el.videoHeight
    const context = canvas.getContext('2d')
    if (!context) return null
    context.drawImage(el, 0, 0)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', PHOTO_QUALITY))
    return blob && new File([blob], `foto-${Date.now()}.jpg`, { type: blob.type })
  }

  return { video, status, mirrored, canFlip, flip, retry, takePhoto }
}
