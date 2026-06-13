function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("es", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function Row({ icon, label, value, full }) {
  return (
    <div className={`info-row${full ? " info-row--full" : ""}`}>
      <div className="info-row__icon">{icon}</div>
      <div className="info-row__body">
        <span className="info-row__label">{label}</span>
        <span className="info-row__value">{value}</span>
      </div>
    </div>
  );
}

export default function InfoTab({ client, users }) {
  const owner = users.find((u) => u.id === client.ownerUid);
  const ownerName = owner
    ? owner.name || owner.email || owner.id
    : "Sin asignar";

  const satisfaction =
    client.satisfaction != null
      ? "★".repeat(client.satisfaction) + "☆".repeat(5 - client.satisfaction)
      : "—";

  return (
    <div className="tab-section">
      <div className="info-card">
        <Row icon="📍" label="Dirección" value={client.address || "—"} full />
        <Row
          icon="📅"
          label="Fecha de inicio"
          value={formatDate(client.startDate)}
        />
        <Row
          icon="🔄"
          label="Renovación"
          value={formatDate(client.renewalDate)}
        />
        <Row icon="👤" label="Responsable" value={ownerName} />
        <Row icon="⭐" label="Satisfacción" value={satisfaction} />
      </div>

      <div className="info-card">
        <Row icon="👤" label="Usuario" value={client.email || "—"} />
      </div>
    </div>
  );
}
