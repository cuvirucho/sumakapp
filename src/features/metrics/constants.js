/** Networks and their metric fields for the Metrics module. */

export const NETWORKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    icon: '📸',
    fields: [
      { key: 'followers', label: 'Seguidores' },
      { key: 'reach', label: 'Alcance' },
      { key: 'impressions', label: 'Impresiones' },
      { key: 'engagement', label: 'Engagement (%)' },
    ],
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: '👍',
    fields: [
      { key: 'reach', label: 'Alcance' },
      { key: 'likes', label: 'Me gusta' },
      { key: 'shares', label: 'Compartidos' },
    ],
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: '🎵',
    fields: [
      { key: 'views', label: 'Visualizaciones' },
      { key: 'watchTime', label: 'Tiempo de visualización' },
      { key: 'followers', label: 'Seguidores ganados' },
    ],
  },
  {
    id: 'youtube',
    label: 'YouTube',
    icon: '▶️',
    fields: [
      { key: 'views', label: 'Vistas' },
      { key: 'subscribers', label: 'Suscriptores' },
      { key: 'watchTime', label: 'Tiempo de reproducción' },
    ],
  },
]

export const networkById = (id) => NETWORKS.find((n) => n.id === id)

/** Build a stable doc id for a client's monthly metrics on a network. */
export const metricDocId = (clientId, ym, network) => `${clientId}_${ym}_${network}`
