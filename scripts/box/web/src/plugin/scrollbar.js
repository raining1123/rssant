/**
 * 滚动条：静止时隐藏，滚动时显示灰色细条。
 * DarkReader 会在运行时动态注入样式，因此把修复样式固定在 head 末尾并保持最高优先级。
 * 深色模式下用不透明深灰，避免半透明灰被暗色背景压暗到看不见。
 */
const STYLE_ID = 'rssant-scrollbar-fix'
const ACTIVE_CLASS = 'rssant-scrolling'
const DARK_CLASS = 'rssant-dark'
const HIDE_DELAY = 700
const LIGHT_THUMB = 'rgba(140, 140, 140, 0.65)'
const DARK_THUMB = '#8a8a8a'

const CSS = `
* {
  scrollbar-width: thin !important;
  scrollbar-color: transparent transparent !important;
}
html.${ACTIVE_CLASS}, html.${ACTIVE_CLASS} * {
  scrollbar-color: ${LIGHT_THUMB} transparent !important;
}
::-webkit-scrollbar {
  width: 5px !important;
  height: 5px !important;
  display: block !important;
}
::-webkit-scrollbar-track {
  background: transparent !important;
}
::-webkit-scrollbar-thumb {
  background-color: transparent !important;
  border-radius: 4px !important;
}
html.${ACTIVE_CLASS} ::-webkit-scrollbar-thumb,
html.${ACTIVE_CLASS}::-webkit-scrollbar-thumb {
  background-color: ${LIGHT_THUMB} !important;
}
::-webkit-scrollbar-corner {
  background: transparent !important;
}
/* 深色模式（系统深色 / DarkReader 扩展）：滚动时用不透明深灰，保证清晰可见 */
@media (prefers-color-scheme: dark) {
  html.${ACTIVE_CLASS}, html.${ACTIVE_CLASS} * {
    scrollbar-color: ${DARK_THUMB} transparent !important;
  }
  html.${ACTIVE_CLASS} ::-webkit-scrollbar-thumb,
  html.${ACTIVE_CLASS}::-webkit-scrollbar-thumb {
    background-color: ${DARK_THUMB} !important;
  }
}
html.${DARK_CLASS}.${ACTIVE_CLASS}, html.${DARK_CLASS}.${ACTIVE_CLASS} * {
  scrollbar-color: ${DARK_THUMB} transparent !important;
}
html.${DARK_CLASS}.${ACTIVE_CLASS} ::-webkit-scrollbar-thumb,
html.${DARK_CLASS}.${ACTIVE_CLASS}::-webkit-scrollbar-thumb {
  background-color: ${DARK_THUMB} !important;
}
html[data-darkreader-scheme="dark"].${ACTIVE_CLASS},
html[data-darkreader-scheme="dark"].${ACTIVE_CLASS} * {
  scrollbar-color: ${DARK_THUMB} transparent !important;
}
html[data-darkreader-scheme="dark"].${ACTIVE_CLASS} ::-webkit-scrollbar-thumb,
html[data-darkreader-scheme="dark"].${ACTIVE_CLASS}::-webkit-scrollbar-thumb {
  background-color: ${DARK_THUMB} !important;
}
`

export default function initScrollbarFix() {
  if (typeof document === 'undefined') {
    return
  }
  let style = document.getElementById(STYLE_ID)
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    style.type = 'text/css'
    style.appendChild(document.createTextNode(CSS))
  }
  const head = document.head || document.documentElement
  const root = document.documentElement
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null

  const syncDarkMode = () => {
    const darkReader = root.getAttribute('data-darkreader-scheme') === 'dark' ||
      root.classList.contains('darkreader') ||
      !!head.querySelector('style.dark-reader-style')
    const isDark = !!(media && media.matches) || darkReader
    root.classList.toggle(DARK_CLASS, isDark)
  }

  const ensureLast = () => {
    if (head.lastElementChild !== style) {
      head.appendChild(style)
    }
    syncDarkMode()
  }
  ensureLast()
  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(ensureLast)
    observer.observe(head, { childList: true })
    observer.observe(root, { attributes: true, attributeFilter: ['data-darkreader-scheme', 'class'] })
  }
  if (media) {
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', syncDarkMode)
    } else if (typeof media.addListener === 'function') {
      media.addListener(syncDarkMode)
    }
  }

  // 捕获阶段监听所有滚动容器，滚动时点亮灰色滚动条，停止后自动隐藏
  let timer = null
  const onScroll = () => {
    syncDarkMode()
    root.classList.add(ACTIVE_CLASS)
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      root.classList.remove(ACTIVE_CLASS)
    }, HIDE_DELAY)
  }
  window.addEventListener('scroll', onScroll, true)
}
