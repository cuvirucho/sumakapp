import { useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { aiGenerate } from '../../firebase/functions'
import { KINDS, kindById, MODELS } from '../../features/ai/constants'
import './ai.css'

/**
 * AI assistant. Calls the `aiGenerate` Cloud Function (Claude lives server-side
 * so the API key is never exposed). Optionally injects a client's brand context
 * into the prompt to ground the output.
 */
export default function AssistantPage() {
  const { docs: clients } = useCollection('clients')

  const [kind, setKind] = useState('ideas')
  const [model, setModel] = useState('claude-sonnet-4-6')
  const [clientId, setClientId] = useState('')
  const [prompt, setPrompt] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const active = kindById(kind)

  function buildPrompt() {
    const client = clients.find((c) => c.id === clientId)
    if (!client) return prompt
    const b = client.brand || {}
    const ctx = [
      `Marca: ${client.name}${client.company ? ` (${client.company})` : ''}.`,
      b.audience && `Público objetivo: ${b.audience}.`,
      b.tone && `Tono de comunicación: ${b.tone}.`,
      b.slogan && `Eslogan: ${b.slogan}.`,
    ].filter(Boolean).join(' ')
    return `${ctx}\n\n${prompt}`
  }

  async function handleGenerate() {
    if (!prompt.trim()) return setError('Escribe una instrucción.')
    setError('')
    setLoading(true)
    setOutput('')
    try {
      const { data } = await aiGenerate({ kind, prompt: buildPrompt(), model })
      setOutput(data.text || 'Sin respuesta.')
    } catch (err) {
      console.error(err)
      setError(
        err?.code === 'functions/unauthenticated'
          ? 'Sesión no válida. Vuelve a iniciar sesión.'
          : 'No se pudo generar. Verifica que la Cloud Function "aiGenerate" esté desplegada y que la API key de Anthropic esté configurada.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1 className="page__title">Asistente IA ✨</h1>
      <p className="page__subtitle">Genera ideas, calendarios, copies y análisis con Claude.</p>

      <div className="ai__kinds">
        {KINDS.map((k) => (
          <button
            key={k.id}
            className={kind === k.id ? 'ai__kind is-active' : 'ai__kind'}
            onClick={() => { setKind(k.id); setOutput(''); setError('') }}
          >
            <span className="ai__kind-icon">{k.icon}</span>
            <span className="ai__kind-label">{k.label}</span>
          </button>
        ))}
      </div>

      <Card style={{ padding: 'var(--sp-5)', marginBottom: 'var(--sp-5)' }}>
        <div className="form-grid">
          <Field label="Cliente (contexto opcional)">
            <Select value={clientId} onChange={(e) => setClientId(e.target.value)}
              options={clients.map((c) => ({ value: c.id, label: c.name }))} placeholder="Sin contexto" />
          </Field>
          <Field label="Modelo">
            <Select value={model} onChange={(e) => setModel(e.target.value)} options={MODELS} />
          </Field>
        </div>

        <div className="ai__examples">
          {active.examples.map((ex, i) => (
            <button key={i} type="button" className="ai__chip" onClick={() => setPrompt(ex)}>
              {ex}
            </button>
          ))}
        </div>

        <Field label="Instrucción" textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
          placeholder={active.placeholder} style={{ minHeight: 110 }} />

        {error && <p className="ai__notice" style={{ marginTop: 'var(--sp-3)' }}>{error}</p>}

        <div style={{ marginTop: 'var(--sp-4)' }}>
          <Button onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generando…' : `${active.icon} Generar`}
          </Button>
        </div>
      </Card>

      {output && (
        <Card style={{ padding: 'var(--sp-5)' }}>
          <div className="ai__output-head">
            <strong>Resultado</strong>
            <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(output)}>📋 Copiar</Button>
          </div>
          <div className="ai__output">{output}</div>
        </Card>
      )}
    </div>
  )
}
