import './ui.css'

/** Controlled tab strip. `tabs` = [{ id, label }]; `value`/`onChange` drive it. */
export default function Tabs({ tabs = [], value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className={value === t.id ? 'tabs__tab is-active' : 'tabs__tab'}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
