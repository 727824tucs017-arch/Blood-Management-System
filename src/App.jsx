import { useState } from "react";
import RoleToggle from "./components/RoleToggle";
import PostRequestForm from "./components/PostRequestForm";
import RequestFeed from "./components/RequestFeed";
import DonorDirectory from "./components/DonorDirectory";

// DEMO_MODE uses local, in-memory sample data so the app runs immediately
// with `npm run dev` — no Firebase project required.
//
// To go live: set DEMO_MODE to false, finish the config in src/firebase.js,
// and swap the local handlers below for the Firestore functions already
// written there (subscribeToRequests, createRequest, respondToRequest,
// subscribeToDonors). Each local handler below has a comment showing the
// one-line Firebase equivalent.
const DEMO_MODE = true;

const DEMO_DONORS = [
  { id: "1", name: "Arun Kumar", bloodGroup: "O-", city: "Chennai", lastDonated: "4 months ago", available: true, verified: true },
  { id: "2", name: "Priya Nair", bloodGroup: "A+", city: "Chennai", lastDonated: "2 months ago", available: true, verified: true },
  { id: "3", name: "Suresh Babu", bloodGroup: "B+", city: "Coimbatore", lastDonated: "1 month ago", available: false, verified: false },
  { id: "4", name: "Divya Raj", bloodGroup: "AB+", city: "Chennai", lastDonated: "6 months ago", available: true, verified: false },
  { id: "5", name: "Karthik Iyer", bloodGroup: "O+", city: "Madurai", lastDonated: "3 months ago", available: true, verified: true },
  { id: "6", name: "Meena Shree", bloodGroup: "A-", city: "Chennai", lastDonated: "5 months ago", available: true, verified: true },
];

const DEMO_REQUESTS = [
  { id: "r1", patientName: "Ganesh V.", bloodGroup: "O-", hospital: "Apollo Hospital", city: "Chennai", urgency: "critical", units: 2, contact: "98765 43210", responded: [], hospitalVerified: true },
  { id: "r2", patientName: "Lakshmi S.", bloodGroup: "B+", hospital: "KMC Hospital", city: "Coimbatore", urgency: "urgent", units: 1, contact: "91234 56780", responded: ["Suresh Babu"], hospitalVerified: false },
  { id: "r3", patientName: "Ravi T.", bloodGroup: "A+", hospital: "MMM Hospital", city: "Chennai", urgency: "normal", units: 1, contact: "99887 76655", responded: [], hospitalVerified: true },
];

export default function App() {
  const [role, setRole] = useState("patient");
  const [patientTab, setPatientTab] = useState("post");
  const [requests, setRequests] = useState(DEMO_REQUESTS);
  const [donors] = useState(DEMO_DONORS);

  // Local demo handler. Firebase equivalent: respondToRequest(requestId, "You")
  function handleRespond(requestId) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && !r.responded.includes("You")
          ? { ...r, responded: [...r.responded, "You"] }
          : r
      )
    );
  }

  // Local demo handler. Firebase equivalent: use createRequest() directly
  // inside PostRequestForm (already wired there) and subscribeToRequests()
  // here instead of local state.
  function handleNewRequest(newRequest) {
    setRequests((prev) => [{ id: String(Date.now()), responded: [], ...newRequest }, ...prev]);
  }

  return (
    <div className="app">
      {DEMO_MODE && (
        <div className="demo-banner">
          Running in demo mode with sample data. See src/App.jsx to connect Firebase.
        </div>
      )}

      <h1 className="app-title">RaktSetu</h1>
      <p className="app-subtitle">A blood bridge between patients and donors</p>

      <RoleToggle role={role} onChange={setRole} />

      {role === "patient" ? (
        <div>
          <div className="tabs">
            <button className={patientTab === "post" ? "tab active" : "tab"} onClick={() => setPatientTab("post")}>
              Post & track requests
            </button>
            <button className={patientTab === "browse" ? "tab active" : "tab"} onClick={() => setPatientTab("browse")}>
              Browse donors
            </button>
          </div>

          {patientTab === "post" ? (
            <>
              {DEMO_MODE ? (
                <DemoPostForm onSubmit={handleNewRequest} />
              ) : (
                <PostRequestForm />
              )}
              <p className="section-title">Your requests</p>
              <RequestFeed requests={requests} donors={donors} showMatches />
            </>
          ) : (
            <DonorDirectory donors={donors} />
          )}
        </div>
      ) : (
        <div>
          <p className="section-title">Requests near you</p>
          <RequestFeed requests={requests} onRespond={handleRespond} />
        </div>
      )}
    </div>
  );
}

// A demo-mode-only version of the post form that writes to local state
// instead of Firestore, so the app works before Firebase is configured.
function DemoPostForm({ onSubmit }) {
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

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.patientName || !form.hospital || !form.city || !form.contact) return;
    onSubmit({ ...form, units: Number(form.units) });
    setForm({ patientName: "", bloodGroup: "O+", urgency: "normal", hospital: "", city: "", units: 1, contact: "", hospitalVerified: false });
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <p className="form-title">Post a blood request</p>
      <div className="form-grid">
        <input required placeholder="Patient name" value={form.patientName} onChange={(e) => update("patientName", e.target.value)} className="span-2" />
        <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
          {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
        <select value={form.urgency} onChange={(e) => update("urgency", e.target.value)}>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent</option>
          <option value="critical">Critical</option>
        </select>
        <input required placeholder="Hospital name" value={form.hospital} onChange={(e) => update("hospital", e.target.value)} />
        <input required placeholder="City" value={form.city} onChange={(e) => update("city", e.target.value)} />
        <input required type="number" min="1" placeholder="Units needed" value={form.units} onChange={(e) => update("units", e.target.value)} />
        <input required placeholder="Contact number" value={form.contact} onChange={(e) => update("contact", e.target.value)} />
      </div>
      <label className="checkbox-row">
        <input type="checkbox" checked={form.hospitalVerified} onChange={(e) => update("hospitalVerified", e.target.checked)} />
        This request has been confirmed by hospital staff
      </label>
      <button type="submit" className="primary">Post request</button>
    </form>
  );
}
