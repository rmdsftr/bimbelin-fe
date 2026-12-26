export type SseEvent = {
  event: string
  data: unknown
}

const parseBlock = (block: string): SseEvent | null => {
  let event = 'message'
  const data: string[] = []
  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).trim()
    else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''))
  }
  return data.length ? { event, data: JSON.parse(data.join('\n')) } : null
}

export async function readSse(response: Response, onEvent: (event: SseEvent) => void) {
  const reader = response.body?.getReader()
  if (!reader) return
  const decoder = new TextDecoder()
  let buffer = ''

  const flush = (blocks: string[]) => {
    for (const block of blocks) {
      const parsed = parseBlock(block)
      if (parsed) onEvent(parsed)
    }
  }

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const blocks = buffer.split(/\r?\n\r?\n/)
      buffer = blocks.pop() ?? ''
      flush(blocks)
    }
    buffer += decoder.decode()
    flush([buffer])
  } finally {
    reader.cancel().catch(() => undefined)
  }
}
