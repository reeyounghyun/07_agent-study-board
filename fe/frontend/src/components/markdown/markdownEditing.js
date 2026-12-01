// 마크다운 에디터의 편집 편의 동작. 모두 { next, selection } 을 돌려주거나, 할 일이 없으면 null 을 돌려준다.

const LIST_LINE = /^(\s*)([-*]|\d+\.|>)(\s+)(.*)$/
const INDENT = '  '

function lineBounds(value, start, end) {
  const lineStart = value.lastIndexOf('\n', start - 1) + 1
  const found = value.indexOf('\n', end)
  const lineEnd = found === -1 ? value.length : found
  return [lineStart, lineEnd]
}

// 목록·번호 목록·인용 줄에서 Enter: 다음 줄에 같은 기호를 이어 준다. 빈 항목에서 Enter 면 기호를 지우고 목록을 끝낸다.
export function continueList(value, start, end) {
  if (start !== end) return null
  const [lineStart, lineEnd] = lineBounds(value, start, start)
  if (start !== lineEnd) return null

  const match = value.slice(lineStart, lineEnd).match(LIST_LINE)
  if (!match) return null
  const [, indent, marker, space, content] = match

  if (!content.trim()) {
    const next = value.slice(0, lineStart) + value.slice(lineEnd)
    return { next, selection: [lineStart, lineStart] }
  }

  const nextMarker = /^\d+\.$/.test(marker) ? `${Number.parseInt(marker, 10) + 1}.` : marker
  const insert = `\n${indent}${nextMarker}${space}`
  const next = value.slice(0, start) + insert + value.slice(end)
  const cursor = start + insert.length
  return { next, selection: [cursor, cursor] }
}

// Tab: 선택한 줄들을 들여쓴다 (선택이 없으면 커서 자리에 공백 두 칸). Shift+Tab: 내어쓴다.
export function indentLines(value, start, end, outdent) {
  if (!outdent && start === end) {
    const next = value.slice(0, start) + INDENT + value.slice(end)
    const cursor = start + INDENT.length
    return { next, selection: [cursor, cursor] }
  }

  const [lineStart, lineEnd] = lineBounds(value, start, end)
  const lines = value.slice(lineStart, lineEnd).split('\n')
  let firstShift = 0
  const changed = lines.map((line, index) => {
    if (!outdent) {
      if (index === 0) firstShift = INDENT.length
      return INDENT + line
    }
    const removed = line.match(/^ {1,2}/)?.[0].length ?? 0
    if (index === 0) firstShift = -removed
    return line.slice(removed)
  })
  const block = changed.join('\n')
  const next = value.slice(0, lineStart) + block + value.slice(lineEnd)
  const selectionStart = Math.max(lineStart, start + firstShift)
  return { next, selection: [selectionStart, lineStart + block.length] }
}

// 글자를 선택한 채 주소를 붙여 넣으면 [선택한 글자](주소) 링크로 바꾼다.
export function linkSelection(value, start, end, pasted) {
  const url = pasted.trim()
  if (start === end || !/^https?:\/\/\S+$/.test(url)) return null
  const text = value.slice(start, end)
  if (text.includes('\n')) return null
  const link = `[${text}](${url})`
  const next = value.slice(0, start) + link + value.slice(end)
  const cursor = start + link.length
  return { next, selection: [cursor, cursor] }
}
