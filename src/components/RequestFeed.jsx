import { matchDonors } from "../lib/bloodCompatibility";

function UrgencyBadge({ urgency }) {
  const map = {
    critical: { className: "badge badge-danger", label: "Critical" },
    urgent: { className: "badge badge-warning", label: "Urgent" },
    normal: { className: "badge badge-neutral", label: "Normal" },
  };
  const { className, label } = map[urgency] || map.normal;
  return <span className={className}>{label}</span>;
}

function BloodGroupBadge({ bloodGroup }) {
  return <span className="badge badge-accent">{bloodGroup}</span>;
}

function VerifiedBadge({ label }) {
  return <span className="badge badge-success">✓ {label}</span>;
}

/**
 * Renders a list of requests. Pass `donors` + `showMatches` to show the
 * compatible-donor preview (patient view). Pass `onRespond` to show the
 * "I can help" action (donor view).
 */
export default function RequestFeed({ requests, donors = [], showMatches, onRespond, respondedLabel = "You" }) {
  if (requests.length === 0) {
    return <p className="muted">No requests yet.</p>;
  }

  return (
    <div className="stack">
      {requests.map((r) => {
        const responded = r.responded || [];
        const alreadyResponded = responded.includes(respondedLabel);
        const matches = showMatches ? matchDonors(donors, r) : [];

        return (
          <div className="card request-card" key={r.id}>
            <div className="request-header">
              <div className="badges">
                <BloodGroupBadge bloodGroup={r.bloodGroup} />
                <UrgencyBadge urgency={r.urgency} />
                {r.hospitalVerified && <VerifiedBadge label="Hospital verified" />}
              </div>
              <span className="muted small">
                {r.units} unit{r.units > 1 ? "s" : ""} needed
              </span>
            </div>

            <p className="request-name">{r.patientName}</p>
            <p className="muted small">{r.hospital}, {r.city}</p>
            <p className="muted small">
              {responded.length} donor{responded.length === 1 ? "" : "s"} responded
            </p>

            {onRespond && (
              <div className="request-action">
                {alreadyResponded ? (
                  <span className="success-text">✓ Responded</span>
                ) : (
                  <button className="primary" onClick={() => onRespond(r.id)}>
                    I can help
                  </button>
                )}
              </div>
            )}

            {showMatches && (
              <div className="matched-donors">
                <p className="muted small">Compatible donors matched</p>
                {matches.length === 0 ? (
                  <p className="muted small">No compatible donors available yet.</p>
                ) : (
                  <div className="chip-row">
                    {matches.slice(0, 4).map((d) => (
                      <span className="chip" key={d.id}>
                        {d.name} · {d.bloodGroup}
                        {d.city === r.city ? ` · ${d.city}` : ""}
                        {d.verified ? " ✓" : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
