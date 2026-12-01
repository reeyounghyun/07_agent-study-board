function pad(value) {
  return String(value).padStart(2, '0')
}

function format(value, withTime) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const day = `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
  return withTime ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}

export default function DateText({ value, withTime = false, className }) {
  return (
    <time className={className} dateTime={value}>
      {format(value, withTime)}
    </time>
  )
}
