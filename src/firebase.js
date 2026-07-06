import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  doc,
  arrayUnion,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

// 1. Create a Firebase project at https://console.firebase.google.com
// 2. Enable Firestore (Build > Firestore Database > Create database)
// 3. Copy your web app config below (Project settings > General > Your apps)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

const requestsRef = collection(db, "requests");
const donorsRef = collection(db, "donors");

// ---------- Requests ----------

export function subscribeToRequests(callback) {
  const q = query(requestsRef, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(requests);
  });
}

export async function createRequest({
  patientName,
  bloodGroup,
  hospital,
  city,
  urgency,
  units,
  contact,
  hospitalVerified,
}) {
  return addDoc(requestsRef, {
    patientName,
    bloodGroup,
    hospital,
    city,
    urgency,
    units,
    contact,
    hospitalVerified: !!hospitalVerified,
    status: "open",
    responded: [],
    createdAt: serverTimestamp(),
  });
}

export async function respondToRequest(requestId, donorName) {
  const ref = doc(db, "requests", requestId);
  return updateDoc(ref, { responded: arrayUnion(donorName) });
}

export async function closeRequest(requestId) {
  const ref = doc(db, "requests", requestId);
  return updateDoc(ref, { status: "fulfilled" });
}

// ---------- Donors ----------

export function subscribeToDonors(callback) {
  return onSnapshot(donorsRef, (snapshot) => {
    const donors = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(donors);
  });
}

export async function registerDonor({ name, bloodGroup, city, phone }) {
  return addDoc(donorsRef, {
    name,
    bloodGroup,
    city,
    phone,
    available: true,
    verified: false,
    lastDonatedAt: null,
    totalDonations: 0,
    createdAt: serverTimestamp(),
  });
}

export async function setDonorAvailability(donorId, available) {
  const ref = doc(db, "donors", donorId);
  return updateDoc(ref, { available });
}
