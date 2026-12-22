/**
 * 跨页链接保留当前查询参数（如 WorkBuddy 分享链接的 sharecode）。
 * 分享链接的静态资源鉴权依赖该参数，跳转时丢失会导致资源 403。
 */
export function withSearch(path: string): string {
  const search = typeof window === 'undefined' ? '' : window.location.search
  return `${path}${search}`
}
