/**
 * 统一收窄滚动条，解决深色模式 + 移动端下系统默认滚动条过粗的问题。
 * DarkReader 会在运行时动态注入样式，因此把修复样式固定在 head 末尾并保持最高优先级。
 */
const STYLE_ID = 'rssant-scrollbar-fix'

const CSS = `
* {
  scrollbar-width: thin !important;
  scrollbar-color: rgba(140, 140, 140, 0.45) transparent !important;
}
::-webkit-scrollbar {
  width: 4px !important;
  height: 4px !important;
  display: block !important;
}
::-webkit-scrollbar-track {
  background: transparent !important;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(140, 140, 140, 0.45) !important;
  border-radius: 4px !important;
}
::-webkit-scrollbar-thumb:hover {
  background-color: rgba(140, 140, 140, 0.7) !important;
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
}
