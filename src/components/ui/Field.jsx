import './ui.css'

/**
 * Label + control wrapper. Renders an <input> by default, a <textarea> when
 * `textarea` is set, or arbitrary children (e.g. a Select) when provided.
 */
export default function Field({ label, hint, textarea, children, ...props }) {
  return (
    <label className="field">
      {label && <span>{label}</span>}
      {children ? (
        children
      ) : textarea ? (
        <textarea {...props} />
      ) : (
        <input {...props} />
      )}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}
