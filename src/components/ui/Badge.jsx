import './ui.css'

export default function Badge({ variant, children, ...props }) {
  const cls = variant ? `badge badge--${variant}` : 'badge'
  return (
    <span className={cls} {...props}>
      {children}
    </span>
  )
}
