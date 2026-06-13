import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCollection } from "../../hooks/useCollection";
import { useAuth } from "../../context/AuthContext";
import { can } from "../../rbac/can";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import ClientFormModal from "./ClientFormModal";
import {
  STATUS,
  PLAN_TIERS,
  STATUS_OPTIONS,
  PLAN_OPTIONS,
} from "../../features/clients/constants";
import { computeHealth, HEALTH_META } from "../../features/health/health";
import "./clients.css";

export default function ClientsList() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { docs: clients, loading } = useCollection("clients");
  const { docs: users } = useCollection("users");
  const { docs: payments } = useCollection("payments");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [plan, setPlan] = useState("");
  const [owner, setOwner] = useState("");
  const [showForm, setShowForm] = useState(false);

  const userById = useMemo(
    () =>
      Object.fromEntries(users.map((u) => [u.id, u.name || u.email || u.id])),
    [users],
  );
  const paymentsByClient = useMemo(() => {
    const map = {};
    for (const p of payments) (map[p.clientId] ||= []).push(p);
    return map;
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (status && c.status !== status) return false;
      if (plan && c.plan?.tier !== plan) return false;
      if (owner && c.ownerUid !== owner) return false;
      if (q) {
        const hay = `${c.name} ${c.company} ${c.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [clients, search, status, plan, owner]);

  if (loading) return <Spinner full />;

  const canCreate = can(role, "clients", "create");

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="page__title">Clientes</h1>
          <p className="page__subtitle">
            {clients.length} clientes en tu agencia.
          </p>
        </div>
        {canCreate && (
          <Button onClick={() => setShowForm(true)}>+ Nuevo cliente</Button>
        )}
      </div>

      <div className="clients__toolbar">
        <input
          className="clients__search field__control"
          placeholder="Buscar por nombre, empresa o correo…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="clients__filters">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos los estados</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="">Todos los planes</option>
            {PLAN_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="">Todos los responsables</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name || u.email}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="👥"
          title="Sin clientes"
          message={
            clients.length === 0
              ? "Aún no has agregado clientes."
              : "Ningún cliente coincide con los filtros."
          }
          action={
            canCreate && clients.length === 0 ? (
              <Button onClick={() => setShowForm(true)}>+ Nuevo cliente</Button>
            ) : null
          }
        />
      ) : (
        <div className="clients__grid">
          {filtered.map((c) => (
            <Card
              key={c.id}
              className="client-card"
              onClick={() => navigate(`/clients/${c.id}`)}
            >
              <div className="client-card__head">
                <Avatar name={c.name} src={c.logoUrl} size={44} />
                <div>
                  <div className="client-card__name">{c.name}</div>
                  <div className="client-card__company">{c.company || "—"}</div>
                </div>
              </div>
              <div className="client-card__badges">
                <Badge variant={STATUS[c.status]?.badge}>
                  {STATUS[c.status]?.label || c.status}
                </Badge>
                <Badge>{PLAN_TIERS[c.plan?.tier] || "Sin plan"}</Badge>
                {(() => {
                  const h = computeHealth(c, paymentsByClient[c.id] || []);
                  return (
                    <Badge variant={HEALTH_META[h.level].badge}>
                      {HEALTH_META[h.level].icon} {h.score}
                    </Badge>
                  );
                })()}
              </div>
              <div className="client-card__meta">
                <span>Responsable: {userById[c.ownerUid] || "—"}</span>
                <span>{c.renewalDate ? `Renueva ${c.renewalDate}` : ""}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <ClientFormModal
          open={showForm}
          users={users}
          onClose={() => setShowForm(false)}
          onSaved={(id) => navigate(`/clients/${id}`)}
        />
      )}
    </div>
  );
}
