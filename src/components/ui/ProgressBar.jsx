import './ui.css'

/** Quota progress, e.g. "20 / 24". Turns red when used >= total. */
export default function ProgressBar({ label, used = 0, total = 0 }) {
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
  const full = total > 0 && used >= total
  return (
    <div className="progress">
      <div className="progress__head">
        <span>{label}</span>
        <span style={{ color: 'var(--text-muted)' }}>
          {used} / {total}
        </span>
      </div>
      <div className="progress__track">
        <div
          className={full ? 'progress__fill progress__fill--full' : 'progress__fill'}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
