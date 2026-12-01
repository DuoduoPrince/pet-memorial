export function sanitizeFileName(name) {
  return String(name || 'photo')
    .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'photo'
}

export function yearRange(birthYear, passingYear) {
  if (!birthYear) return ''
  return passingYear ? `${birthYear} — ${passingYear}` : `${birthYear} — 至今`
}

export function excerpt(text, max = 60) {
  const value = String(text || '')
  return value.length > max ? `${value.slice(0, max)}…` : value
}
