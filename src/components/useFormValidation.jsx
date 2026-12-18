import { useId, useState } from 'react'
import { mobileInput } from '../lib/indianMobile'

const labels = {
  search: 'Model number or part name', name: 'Full name', fullName: 'Full name', email: 'Email address', phone: 'Phone number',
  password: 'Password', password_confirmation: 'Password confirmation', business_name: 'Business name',
  gst_number: 'GST number', address: 'Street address', city: 'City', state: 'State',
  pincode: 'PIN code', query: 'Message', purpose: 'Topic',
}
const limits = { city: 100, state: 100, gst_number: 20 }

function check(field) {
  const { name, required, form } = field
  const value = field.type === 'password' ? field.value : field.value.trim()
  if (!value) {
    if (!required) return ''
    return name === 'purpose' ? 'Select a topic.' : labels[name] + ' is required.'
  }
  const max = field.maxLength > 0 ? field.maxLength : limits[name] ?? 255
  if (value.length > max) return 'Use no more than ' + max + ' characters.'
  if (name === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return 'Enter a valid email address, such as name@example.com.'
  if (name === 'phone' && !/^[6-9]\d{9}$/.test(value)) return 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.'
  if (name === 'pincode' && !/^\d{6}$/.test(value)) return 'Enter a 6-digit PIN code.'
  if (name === 'fullName' && value.length < 2) return 'Enter at least 2 characters.'
  if (name === 'gst_number' && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/i.test(value)) return 'Enter a 15-character GSTIN or leave this field blank.'
  if (name === 'password_confirmation' && value !== form.elements.password.value) return 'Passwords do not match.'
  if (value.length < field.minLength) return 'Enter at least ' + field.minLength + ' characters.'
  return ''
}

export default function useFormValidation() {
  const id = useId()
  const [errors, setErrors] = useState({})
  function field(name, hint) {
    return {
      ...(name === 'phone' && mobileInput),
      name, 'aria-invalid': Boolean(errors[name]),
      'aria-describedby': [hint, errors[name] && id + name].filter(Boolean).join(' ') || undefined,
    }
  }
  function error(name) {
    return errors[name] && <span role="alert" className="field-error" id={id + name}>{errors[name]}</span>
  }
  function show(form, messages) {
    setErrors(messages)
    const first = Array.from(form.elements).find(input => messages[input.name])
    if (first) requestAnimationFrame(() => first.focus())
    return Boolean(first)
  }
  function validate(form) {
    const messages = {}
    for (const input of form.elements) {
      if (!Object.hasOwn(labels, input.name) || !input.willValidate) continue
      const message = check(input)
      if (message) messages[input.name] = message
    }
    return !show(form, messages)
  }
  function server(form, failure) {
    const messages = {}
    for (const [key, list] of Object.entries(failure.errors ?? {})) {
      let name = key.replace(/^customer\./, '')
      if (name === 'name' && form.elements.fullName) name = 'fullName'
      if (name === 'address_line1') name = 'address'
      if (name === 'password' && form.elements.password_confirmation && /confirmation/i.test(list[0])) name = 'password_confirmation'
      if (Object.hasOwn(labels, name) && form.elements.namedItem(name)) messages[name] = list[0]
    }
    return show(form, messages)
  }
  function onChange({ target }) {
    const { name, form } = target
    const confirmation = form.elements.password_confirmation
    if (!errors[name] && !(name === 'password' && confirmation?.value)) return
    const next = { ...errors, [name]: check(target) }
    if (name === 'password' && confirmation?.value) next.password_confirmation = check(confirmation)
    setErrors(next)
  }
  return { field, error, validate, server, reset: () => setErrors({}), formProps: { noValidate: true, onChange } }
}
