import { notices, type NoticeType } from './scenarios'

export function noticeKey(value: string | null | undefined): NoticeType | undefined {
  return value && Object.hasOwn(notices, value) ? value as NoticeType : undefined
}

export function slideNumber(value: string | null) {
  return value && /^(?:[1-9]|1[0-5])$/.test(value) ? Number(value) : undefined
}

export function slideOrigin(url = new URL(location.href)) {
  const path = url.pathname.replace(/\/$/, '')
  return path === '/presentacion' ? slideNumber(url.searchParams.get('diapositiva')) ?? 1
    : slideNumber(url.searchParams.get('desde') ?? (path === '/recorrido' ? url.searchParams.get('diapositiva') : null))
}

export function contextualHref(href: string) {
  const origin = slideOrigin()
  if (!origin) return href
  const url = new URL(href, location.origin)
  if (url.pathname === '/presentacion') url.searchParams.set('diapositiva', String(origin))
  else url.searchParams.set('desde', String(origin))
  return url.pathname + url.search
}
