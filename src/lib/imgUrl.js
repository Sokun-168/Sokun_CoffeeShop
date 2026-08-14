export function imgUrl(src) {
  if (!src) return undefined
  if (/^(https?:|data:|blob:)/i.test(src)) return src
  const base = import.meta.env.BASE_URL || '/'
  return (
    base.replace(/\/+$/, '') +
    (src.startsWith('/') ? src : '/' + src)
  )
}