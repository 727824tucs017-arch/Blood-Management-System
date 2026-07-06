import { useState } from "react";
import { BLOOD_GROUPS } from "../lib/bloodCompatibility";
import { createRequest } from "../firebase";

export default function PostRequestForm() {
  const [form, setForm] = useState({
    patientName: "",
    bloodGroup: "O+",
    urgency: "normal",
    hospital: "",
    city: "",
    units: 1,
    contact: "",
    hospitalVerified: false,
  });
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.patientName || !form.hospital || !form.city || !form.contact) return;
    setSubmitting(true);
    try {
      await createRequest({ ...form, units: Number(form.units) });
      setForm({
        patientName: "",
        bloodGroup: "O+",
        urgency: "normal",
        hospital: "",
        city: "",
        units: 1,
        contact: "",
        hospitalVerified: false,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <p className="form-title">Post a blood request</p>
      <div className="form-grid">
        <input
          required
          placeholder="Patient name"
          value={form.patientName}
          onChange={(e) => update("patientName", e.target.value)}
          className="span-2"
        />
        <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
        <select value={form.urgency} onChange={(e) => update("urgency", e.target.value)}>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent</option>
          <option value="critical">Critical</option>
        </select>
        <input
          required
          placeholder="Hospital name"
          value={form.hospital}
          onChange={(e) => update("hospital", e.target.value)}
        />
        <input
          required
          placeholder="City"
          value={form.city}
          onChange={(e) => update("city", e.target.value)}
        />
        <input
          required
          type="number"
          min="1"
          placeholder="Units needed"
          value={form.units}
          onChange={(e) => update("units", e.target.value)}
        />
        <input
          required
          placeholder="Contact number"
          value={form.contact}
          onChange={(e) => update("contact", e.target.value)}
        />
      </div>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={form.hospitalVerified}
          onChange={(e) => update("hospitalVerified", e.target.checked)}
        />
        This request has been confirmed by hospital staff
      </label>
      <button type="submit" className="primary" disabled={submitting}>
        {submitting ? "Posting…" : "Post request"}
      </button>
    </form>
  );
}
