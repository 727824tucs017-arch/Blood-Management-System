export default function RoleToggle({ role, onChange }) {
  return (
    <div className="role-toggle">
      <button
        className={role === "patient" ? "active" : ""}
        onClick={() => onChange("patient")}
      >
        Patient view
      </button>
      <button
        className={role === "donor" ? "active" : ""}
        onClick={() => onChange("donor")}
      >
        Donor view
      </button>
    </div>
  );
}
