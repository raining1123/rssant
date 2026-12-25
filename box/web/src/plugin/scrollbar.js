/**
 * 滚动条：静止时隐藏，滚动时显示灰色细条。
 * DarkReader 会在运行时动态注入样式，因此把修复样式固定在 head 末尾并保持最高优先级。
 */
const STYLE_ID = 'rssant-scrollbar-fix'
const ACTIVE_CLASS = 'rssant-scrolling'
const HIDE_DELAY = 700

const CSS = `
* {
  scrollbar-width: thin !important;
  scrollbar-color: transparent transparent !important;
}
html.${ACTIVE_CLASS}, html.${ACTIVE_CLASS} * {
  scrollbar-color: rgba(140, 140, 140, 0.65) transparent !important;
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
  background-color: rgba(140, 140, 140, 0.65) !important;
}
::-webkit-scrollbar-corner {
  background: transparent !important;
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
  const ensureLast = () => {
    if (head.lastElementChild !== style) {
      head.appendChild(style)
    }
  }
  ensureLast()
  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(ensureLast)
    observer.observe(head, { childList: true })
  }

  // 捕获阶段监听所有滚动容器，滚动时点亮灰色滚动条，停止后自动隐藏
  let timer = null
  const root = document.documentElement
  const onScroll = () => {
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
