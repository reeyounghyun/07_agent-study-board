import { useState } from 'react'
import styles from './styles/MarkdownView.module.css'

// 마크다운을 React 요소로 그린다. HTML 문자열을 만들거나 dangerouslySetInnerHTML 을 쓰지 않는다.
// 지원: # ## ### 제목, **굵게**, *기울임*, `코드`, ``` 코드 블록, - 목록, 1. 번호 목록, > 인용, --- 구분선,
//       [링크](https://...), ![이미지](https://...)

const FENCE = /^```\s*([\w+-]*)\s*$/
const FENCE_END = /^```\s*$/
const HEADING = /^(#{1,3})\s+(.*)$/
const RULE = /^(-{3,}|\*{3,})\s*$/
const QUOTE = /^>\s?/
const BULLET = /^\s*[-*]\s+/
const NUMBERED = /^\s*(\d+)\.\s+/

const HEADING_CLASS = { 1: 'heading1 bold', 2: 'heading2 bold', 3: 'headline1 bold' }

function isBlockStart(line) {
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    RULE.test(line) ||
    QUOTE.test(line) ||
    BULLET.test(line) ||
    NUMBERED.test(line)
  )
}

function collect(lines, start, pattern) {
  const items = []
  let i = start
  while (i < lines.length && pattern.test(lines[i])) {
    items.push(lines[i].replace(pattern, ''))
    i += 1
  }
  return [items, i]
}

function parseBlocks(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    const fence = line.match(FENCE)
    if (fence) {
      const code = []
      i += 1
      while (i < lines.length && !FENCE_END.test(lines[i])) {
        code.push(lines[i])
        i += 1
      }
      blocks.push({ type: 'code', lang: fence[1], text: code.join('\n') })
      i += 1
      continue
    }

    if (!line.trim()) {
      i += 1
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] })
      i += 1
      continue
    }

    if (RULE.test(line)) {
      blocks.push({ type: 'rule' })
      i += 1
      continue
    }

    if (QUOTE.test(line)) {
      const [items, next] = collect(lines, i, QUOTE)
      blocks.push({ type: 'quote', lines: items })
      i = next
      continue
    }

    if (BULLET.test(line)) {
      const [items, next] = collect(lines, i, BULLET)
      blocks.push({ type: 'ul', items })
      i = next
      continue
    }

    if (NUMBERED.test(line)) {
      const start = Number(line.match(NUMBERED)[1])
      const [items, next] = collect(lines, i, NUMBERED)
      blocks.push({ type: 'ol', start, items })
      i = next
      continue
    }

    const paragraph = []
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      paragraph.push(lines[i])
      i += 1
    }
    blocks.push({ type: 'p', lines: paragraph })
  }

  return blocks
}

// 이미지는 https 주소만 그린다. 업로드 API 가 없어서 이미 웹에 있는 이미지만 쓸 수 있다.
const INLINE =
  /(`[^`\n]+`)|!\[([^\]\n]*)\]\((https:\/\/[^\s)]+)\)|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*/g

function MarkdownImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <span className={styles.imageFallback}>[이미지를 불러오지 못했습니다{alt ? `: ${alt}` : ''}]</span>
  }
  return (
    <img
      className={styles.image}
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

function renderInline(text, keyPrefix) {
  const nodes = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const key = `${keyPrefix}-${match.index}`
    const [whole, code, imageAlt, imageSrc, linkText, href, bold, italic] = match
    if (imageSrc) {
      nodes.push(<MarkdownImage key={key} src={imageSrc} alt={imageAlt} />)
    } else if (code) {
      nodes.push(
        <code key={key} className={styles.inlineCode}>
          {code.slice(1, -1)}
        </code>,
      )
    } else if (linkText) {
      nodes.push(
        <a key={key} href={href} target="_blank" rel="noopener noreferrer">
          {renderInline(linkText, key)}
        </a>,
      )
    } else if (bold) {
      nodes.push(<strong key={key}>{renderInline(bold, key)}</strong>)
    } else if (italic) {
      nodes.push(<em key={key}>{italic}</em>)
    }
    last = match.index + whole.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function renderLines(lines, keyPrefix) {
  return lines.flatMap((line, index) => {
    const content = renderInline(line, `${keyPrefix}-${index}`)
    return index === 0 ? content : [<br key={`${keyPrefix}-br-${index}`} />, ...content]
  })
}

function renderBlock(block, index) {
  const key = `b${index}`
  switch (block.type) {
    case 'heading': {
      const Tag = `h${block.level + 1}`
      return (
        <Tag key={key} className={`${styles.heading} ${HEADING_CLASS[block.level]}`}>
          {renderInline(block.text, key)}
        </Tag>
      )
    }
    case 'code':
      return (
        <figure key={key} className={styles.codeWrap}>
          {block.lang && (
            <figcaption className={`${styles.codeLang} caption1 bold`}>{block.lang}</figcaption>
          )}
          <pre className={`${styles.codeBlock} ${block.lang ? styles.hasLang : ''} label1-reading`}>
            <code>{block.text}</code>
          </pre>
        </figure>
      )
    case 'quote':
      return (
        <blockquote key={key} className={styles.quote}>
          {renderLines(block.lines, key)}
        </blockquote>
      )
    case 'ul':
      return (
        <ul key={key} className={styles.list}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
          ))}
        </ul>
      )
    case 'ol':
      return (
        <ol key={key} className={styles.list} start={block.start}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
          ))}
        </ol>
      )
    case 'rule':
      return <hr key={key} className={styles.rule} />
    default:
      return <p key={key}>{renderLines(block.lines, key)}</p>
  }
}

export default function MarkdownView({ text, className = '' }) {
  return <div className={`${styles.markdown} ${className}`}>{parseBlocks(text).map(renderBlock)}</div>
}
