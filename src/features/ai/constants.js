/** Assistant modes ("kinds") and prompt scaffolding for the AI module. */

export const KINDS = [
  {
    id: 'ideas',
    label: 'Ideas de contenido',
    icon: '💡',
    placeholder: 'Ej: Generar 30 ideas de contenido para una clínica dental.',
    examples: [
      'Generar 30 ideas para una clínica dental.',
      'Ideas de Reels para una cafetería de especialidad.',
      '10 ideas de carrusel educativo para una agencia inmobiliaria.',
    ],
  },
  {
    id: 'calendar',
    label: 'Calendario mensual',
    icon: '🗓️',
    placeholder: 'Ej: Crear un calendario de contenido para julio (3 posts/semana).',
    examples: [
      'Crear calendario de julio para una marca de ropa deportiva.',
      'Plan de contenido mensual para un restaurante (Instagram + TikTok).',
    ],
  },
  {
    id: 'copy',
    label: 'Copy para redes',
    icon: '✍️',
    placeholder: 'Ej: Escribir un copy para Instagram sobre una promoción 2x1.',
    examples: [
      'Copy para Instagram: lanzamiento de un nuevo sabor de helado.',
      'Texto para post de LinkedIn sobre liderazgo empresarial.',
    ],
  },
  {
    id: 'analysis',
    label: 'Análisis de métricas',
    icon: '📊',
    placeholder: 'Pega aquí las métricas del mes y pide un análisis con recomendaciones.',
    examples: [
      'Analiza estas métricas y dame 3 recomendaciones: seguidores +5%, alcance -12%…',
    ],
  },
]

export const kindById = (id) => KINDS.find((k) => k.id === id)

export const MODELS = [
  { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (rápido)' },
  { value: 'claude-opus-4-8', label: 'Claude Opus 4.8 (máxima calidad)' },
]
