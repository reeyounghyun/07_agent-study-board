const STORAGE_KEY = 'theme'

export function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// 색은 tokens.css 가 data-theme 로 바꾼다. 여기서는 속성만 바꾸고 색은 다루지 않는다.
// color-scheme 은 select, 스크롤바, 자동완성처럼 브라우저가 그리는 부분을 테마에 맞춘다.
export function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // 저장소를 쓸 수 없으면 새로고침 전까지만 유지된다.
  }
}
