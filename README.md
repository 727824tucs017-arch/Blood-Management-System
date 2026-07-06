<<<<<<< HEAD
# RaktSetu — blood donation connect app

A starter codebase matching the v1 tech stack from the project plan: React
frontend, Firebase (Firestore) backend, ready to run locally in demo mode
with no setup, and ready to go live once you add a Firebase project.

## Run it locally (demo mode, no setup needed)

```bash
npm install
npm run dev
```

Open the printed local URL. The app runs with sample data in memory — no
account or Firebase project required. This is the same behavior as the
interactive prototype you saw in chat, now as real, editable source code.

## Project structure

```
src/
  App.jsx                   — top-level state, role switching, demo data
  firebase.js                — Firebase config + Firestore read/write functions
  lib/bloodCompatibility.js  — donor/recipient blood-group matching logic
  components/
    RoleToggle.jsx            — patient / donor switch
    PostRequestForm.jsx        — Firebase-connected version of the request form
    RequestFeed.jsx            — shared list used by both patient and donor views
    DonorDirectory.jsx         — browsable, filterable donor list
  styles.css
```

`App.jsx` currently uses `DEMO_MODE = true` with an in-memory `DemoPostForm`
so the app works immediately. `PostRequestForm.jsx` and `firebase.js` are
already written against Firestore — switching to them is the main step in
"going live."

## Going live with Firebase

1. Create a project at https://console.firebase.google.com
2. In your project, go to **Build → Firestore Database → Create database**
   (start in test mode while developing, then lock it down — see rules below)
3. Go to **Project settings → General → Your apps → Add app → Web**, and
   copy the config object it gives you into `src/firebase.js`, replacing the
   placeholder values.
4. In `src/App.jsx`, set `DEMO_MODE = false` and replace the local state
   (`useState(DEMO_REQUESTS)`, `handleRespond`, `handleNewRequest`) with the
   Firestore-backed functions already written in `src/firebase.js`:
   - `subscribeToRequests(callback)` instead of local `requests` state
   - `subscribeToDonors(callback)` instead of local `donors` state
   - `respondToRequest(requestId, donorName)` instead of `handleRespond`
   - Swap `<DemoPostForm />` for the real `<PostRequestForm />` (already
     wired to `createRequest()`)

### Suggested Firestore security rules (starting point, not final)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /requests/{requestId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(
        ['patientName', 'bloodGroup', 'hospital', 'city', 'urgency', 'units', 'contact']
      );
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(['responded', 'status']);
    }
    match /donors/{donorId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(
        ['name', 'bloodGroup', 'city']
      );
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(['available']);
    }
  }
}
```

This is intentionally permissive for early development (anyone can post a
request or register as a donor). Before any real users touch this, add
Firebase Authentication (phone OTP is the natural fit here) and tighten
these rules so only the request's own creator can update its `status`, etc.

## Known gaps to close before a real launch

- **No authentication yet.** Anyone can currently post as anyone. Add
  Firebase Auth (phone number + OTP fits this use case well) before opening
  this up beyond a closed pilot group.
- **Contact numbers are shown directly.** Consider an in-app relay/masking
  layer instead of exposing raw phone numbers between strangers.
- **No hospital or donor identity verification pipeline yet** — the
  `hospitalVerified` and `verified` fields exist in the data model but there's
  no upload/review flow behind them yet (see the project plan's "Trust layer"
  phase).
- **City matching is a plain string match**, not real geolocation. Fine for
  a pilot in a few named cities; swap for geohash/PostGIS-based proximity
  search if you outgrow that.
=======
# Blood-Management-System
>>>>>>> 0929be38c64390228135b12ce83e6b5bb2c790b8
