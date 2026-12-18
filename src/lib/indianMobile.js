export function mobileDigits(raw) {
  const compact = String(raw ?? '').replace(/[\s()-]/g, '')
  if (/^\+?91\d{10}$/.test(compact)) return compact.slice(-10)
  return /^\d{0,10}$/.test(compact) ? compact : ''
}

export const mobileInput = {
  inputMode: 'numeric',
  pattern: '[6-9][0-9]{9}',
  onBeforeInput(event) {
    const input = event.currentTarget
    if (event.data?.length !== 1) return
    if (!/^[0-9]$/.test(event.data) ||
        (input.value.length >= 10 && input.selectionStart === input.selectionEnd)) {
      event.preventDefault()
    }
  },
  onInput(event) {
    const input = event.currentTarget
    const digits = mobileDigits(input.value)
    if (digits !== input.value) input.value = digits
  },
}
