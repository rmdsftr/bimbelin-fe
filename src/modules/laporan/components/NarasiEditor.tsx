import { useState } from 'react'
import { Bold } from '@tiptap/extension-bold'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { toDokumen, toNarasi } from '../narasi'
import styles from './NarasiField.module.css'
import { TombolTebal } from './TombolTebal'

const extensions = [Document, Paragraph, Text, Bold, HardBreak, UndoRedo]

type NarasiEditorProps = {
  id: string
  value: string
  error?: string
  onChange: (narasi: string) => void
}

export default function NarasiEditor({ id, value, error, onChange }: NarasiEditorProps) {
  const [content] = useState(() => toDokumen(value))
  const editor = useEditor({
    extensions,
    content,
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        class: styles.isi,
        'aria-label': 'Narasi',
        'aria-multiline': 'true',
        ...(error && { 'aria-invalid': 'true', 'aria-describedby': fieldErrorId(id) }),
      },
    },
    onUpdate: ({ editor: current }) => onChange(toNarasi(current.getJSON())),
  })
  const tebal = useEditorState({ editor, selector: ({ editor: current }) => current.isActive('bold') })

  return (
    <FormField
      label="Narasi"
      htmlFor={id}
      error={error}
      action={<TombolTebal aktif={tebal} onClick={() => editor.chain().focus().toggleBold().run()} />}
    >
      <EditorContent editor={editor} className={styles.kotak} data-invalid={error ? true : undefined} />
    </FormField>
  )
}
