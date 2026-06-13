/**
 * Sidebar navigation. Each item declares the permission required to see it;
 * the Sidebar filters this list with can(role, resource, 'view').
 * `icon` is an emoji placeholder for the scaffold (swap for an icon set later).
 */
export const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: "📊", resource: "dashboard", end: true },
  { to: "/crm", label: "CRM Prospectos", icon: "🧲", resource: "crm" },
  { to: "/clients", label: "Clientes", icon: "👥", resource: "clients" },
  { to: "/calendar", label: "Calendario", icon: "🗓️", resource: "calendar" },
  { to: "/tasks", label: "Tareas", icon: "✅", resource: "tasks" },

  { to: "/metrics", label: "Métricas", icon: "📈", resource: "metrics" },
  { to: "/finance", label: "Finanzas", icon: "💰", resource: "finance" },
  { to: "/reports", label: "Reportes", icon: "📄", resource: "reports" },

  { to: "/settings", label: "Configuración", icon: "⚙️", resource: "settings" },
];
