import { useState } from "react";
import { BLOOD_GROUPS } from "../lib/bloodCompatibility";

export default function DonorDirectory({ donors }) {
  const [filter, setFilter] = useState("all");
  const filtered = donors.filter((d) => filter === "all" || d.bloodGroup === filter);

  return (
    <div>
      <div className="filter-row">
        <label className="muted small">Filter by blood group</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="muted">No donors match that blood group yet.</p>
      ) : (
        <div className="donor-grid">
          {filtered.map((d) => (
            <div className="card donor-card" key={d.id}>
              <div className="donor-card-header">
                <span className="badge badge-accent">{d.bloodGroup}</span>
                <span className={d.available ? "success-text small" : "muted small"}>
                  {d.available ? "Available" : "Unavailable"}
                </span>
              </div>
              <p className="donor-name">
                {d.name} {d.verified && <span className="success-text">✓</span>}
              </p>
              <p className="muted small">{d.city} · last donated {d.lastDonated || "—"}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
