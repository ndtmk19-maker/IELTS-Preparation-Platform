export function getQuery(): URLSearchParams {
  const q = location.hash.split('?')[1] || ''
  return new URLSearchParams(q)
}
