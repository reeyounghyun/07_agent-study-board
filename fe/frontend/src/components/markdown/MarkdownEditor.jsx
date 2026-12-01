import { useId, useLayoutEffect, useRef, useState } from 'react'
import { continueList, indentLines, linkSelection } from './markdownEditing.js'
import MarkdownView from './MarkdownView.jsx'
import styles from './styles/MarkdownEditor.module.css'

const TOOLS = [
  { key: 'heading', label: 'H', title: '제목', kind: 'line', prefix: '## ' },
  { key: 'bold', label: 'B', title: '굵게 (Ctrl+B)', kind: 'wrap', mark: '**', sample: '굵은 글씨' },
  { key: 'italic', label: 'I', title: '기울임 (Ctrl+I)', kind: 'wrap', mark: '*', sample: '기울인 글씨' },
  { key: 'code', label: '</>', title: '인라인 코드', kind: 'wrap', mark: '`', sample: '코드' },
  { key: 'codeBlock', label: '{ }', title: '코드 블록', kind: 'block' },
  { key: 'bullet', label: '•', title: '목록', kind: 'line', prefix: '- ' },
  { key: 'numbered', label: '1.', title: '번호 목록', kind: 'line', numbered: true },
  { key: 'quote', label: '❝', title: '인용', kind: 'line', prefix: '> ' },
  { key: 'link', label: '링크', title: '링크', kind: 'link' },
  { key: 'image', label: '이미지', title: '이미지 (웹 주소)', kind: 'image' },
]

const SYNTAX = [
  ['**글자**', '굵게'],
  ['*글자*', '기울임'],
  ['`코드`', '코드'],
  ['```', '코드 블록'],
  ['## ', '제목'],
  ['- ', '목록'],
  ['1. ', '번호 목록'],
  ['> ', '인용'],
  ['[글자](https://)', '링크'],
  ['![설명](https://)', '이미지 (웹 주소만)'],
]

function applyTool(tool, value, start, end) {
  const selected = value.slice(start, end)

  if (tool.kind === 'wrap') {
    const inner = selected || tool.sample
    const next = value.slice(0, start) + tool.mark + inner + tool.mark + value.slice(end)
    const from = start + tool.mark.length
    return { next, selection: [from, from + inner.length] }
  }

  if (tool.kind === 'line') {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const found = value.indexOf('\n', end)
    const lineEnd = found === -1 ? value.length : found
    const block = value
      .slice(lineStart, lineEnd)
      .split('\n')
      .map((line, index) => (tool.numbered ? `${index + 1}. ` : tool.prefix) + line)
      .join('\n')
    const next = value.slice(0, lineStart) + block + value.slice(lineEnd)
    return { next, selection: [lineStart, lineStart + block.length] }
  }

  if (tool.kind === 'block') {
    const inner = selected || '코드를 입력하세요'
    const before = start > 0 && value[start - 1] !== '\n' ? '\n' : ''
    const opening = `${before}\`\`\`\n`
    const next = `${value.slice(0, start)}${opening}${inner}\n\`\`\`\n${value.slice(end)}`
    const from = start + opening.length
    return { next, selection: [from, from + inner.length] }
  }

  const isImage = tool.kind === 'image'
  const text = selected || (isImage ? '이미지 설명' : '링크 텍스트')
  const bang = isImage ? '!' : ''
  const url = 'https://'
  const next = `${value.slice(0, start)}${bang}[${text}](${url})${value.slice(end)}`
  const from = start + bang.length + text.length + 3
  return { next, selection: [from, from + url.length] }
}

export default function MarkdownEditor({
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  maxLength,
  name,
}) {
  const fieldId = useId()
  const messageId = `${fieldId}-message`
  const textareaRef = useRef(null)
  const [tab, setTab] = useState('write')
  const message = error || hint

  // 본문이 길어지면 입력칸도 따라 늘어난다. 스크롤은 페이지 하나만 남긴다.
  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [value, tab])

  const commit = (result) => {
    if (!result) return false
    const textarea = textareaRef.current
    onChange(result.next)
    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(result.selection[0], result.selection[1])
    })
    return true
  }

  const runTool = (tool) => {
    const textarea = textareaRef.current
    commit(applyTool(tool, value, textarea.selectionStart, textarea.selectionEnd))
  }

  const handleKeyDown = (event) => {
    // 한글처럼 글자를 조합하는 중에 누른 키는 건드리지 않는다.
    if (event.nativeEvent.isComposing) return
    const { selectionStart: start, selectionEnd: end } = event.currentTarget

    if (event.ctrlKey || event.metaKey) {
      const key = event.key.toLowerCase()
      const tool = key === 'b' ? TOOLS[1] : key === 'i' ? TOOLS[2] : null
      if (tool) {
        event.preventDefault()
        runTool(tool)
      }
      return
    }

    if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
      if (commit(continueList(value, start, end))) event.preventDefault()
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      commit(indentLines(value, start, end, event.shiftKey))
    }
  }

  const handlePaste = (event) => {
    const { selectionStart: start, selectionEnd: end } = event.currentTarget
    const result = linkSelection(value, start, end, event.clipboardData.getData('text'))
    if (result) {
      event.preventDefault()
      commit(result)
    }
  }

  return (
    <div className={styles.wrapper}>
      <label htmlFor={fieldId} className={`${styles.label} label1 medium`}>
        {label}
      </label>

      <div className={`${styles.frame} ${error ? styles.invalid : ''}`}>
        <div className={styles.bar}>
          <div className={styles.tabs} role="tablist" aria-label="본문 보기 방식">
            {[
              ['write', '작성'],
              ['preview', '미리보기'],
            ].map(([key, text]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`${styles.tab} ${tab === key ? styles.tabActive : ''} label1 medium`}
                onClick={() => setTab(key)}
              >
                {text}
              </button>
            ))}
          </div>

          {tab === 'write' && (
            <div className={styles.tools} role="toolbar" aria-label="서식">
              {TOOLS.map((tool) => (
                <button
                  key={tool.key}
                  type="button"
                  className={`${styles.tool} ${styles[tool.key] ?? ''} label2 bold`}
                  title={tool.title}
                  aria-label={tool.title}
                  onClick={() => runTool(tool)}
                >
                  {tool.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === 'write' ? (
          <textarea
            ref={textareaRef}
            id={fieldId}
            name={name}
            className={`${styles.textarea} body1-reading`}
            placeholder={placeholder}
            maxLength={maxLength}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
          />
        ) : (
          <div className={styles.preview}>
            {value.trim() ? (
              <MarkdownView text={value} className="body1-reading" />
            ) : (
              <p className={`${styles.empty} body2`}>미리 볼 내용이 없습니다.</p>
            )}
          </div>
        )}
      </div>

      {message && (
        <p id={messageId} className={`${error ? styles.error : styles.hint} caption1`}>
          {message}
        </p>
      )}

      <div className={styles.help}>
        <span className={`${styles.helpTitle} caption1 bold`}>마크다운 문법</span>
        <ul className={styles.syntaxList}>
          {SYNTAX.map(([code, text]) => (
            <li key={text} className={`${styles.syntaxItem} caption1`}>
              <code className={styles.syntax}>{code}</code>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
