import './ui.css'

/** Styled <select>. Pass options as [{ value, label }]. */
export default function Select({ options = [], placeholder, ...props }) {
  return (
    <select {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
