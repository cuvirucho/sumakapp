import './ui.css'

export default function Button({
  variant = 'primary',
  block = false,
  icon = false,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    block && 'btn--block',
    icon && 'btn--icon',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}
