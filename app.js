import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, updateDoc, doc, setDoc, getDoc, onSnapshot, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCc5_XMdGx2iGbB96oL1XltnHtrSaRXrWE",
  authDomain: "sports-arena-manager.firebaseapp.com",
  projectId: "sports-arena-manager",
  storageBucket: "sports-arena-manager.firebasestorage.app",
  messagingSenderId: "444515048674",
  appId: "1:444515048674:web:3f44a25632773cfbcf92bb"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const bookingsRef = collection(db, "arena_bookings_final");

const FACILITIES = [
  { id: "badminton-1", name: "Badminton Court 1", type: "Indoor - Non-Marking Shoes", maxPlayers: 4 },
  { id: "badminton-2", name: "Badminton Court 2", type: "Indoor - Non-Marking Shoes", maxPlayers: 4 },
  { id: "badminton-3", name: "Badminton Court 3", type: "Indoor - Non-Marking Shoes", maxPlayers: 4 },
  { id: "badminton-4", name: "Badminton Court 4", type: "Indoor - Non-Marking Shoes", maxPlayers: 4 },
  { id: "cricket-1", name: "Main Cricket Ground", type: "Outdoor - Pitch & Nets", maxPlayers: 22 },
  { id: "tt-1", name: "Table Tennis Table 1", type: "Indoor - Arena Hall", maxPlayers: 4 },
  { id: "tt-2", name: "Table Tennis Table 2", type: "Indoor - Arena Hall", maxPlayers: 4 }
];

const SLOTS = [
  "06:00 AM - 07:00 AM (1 Hr)",
  "07:00 AM - 08:00 AM (1 Hr)",
  "07:30 AM - 08:30 AM (1 Hr)",
  "03:30 PM - 04:30 PM (1 Hr)",
  "04:30 PM - 05:30 PM (1 Hr)",
  "05:30 PM - 06:30 PM (1 Hr)",
  "06:30 PM - 07:30 PM (1 Hr)",
  "07:30 PM - 08:30 PM (1 Hr)"
];

const GRACE_PERIOD_MS = 10 * 60 * 1000;
const nowObj = new Date();
const todayStr = nowObj.toLocaleDateString('en-CA');
const isMonday = nowObj.getDay() === 1;

let currentUser = JSON.parse(localStorage.getItem("arenaAuthUser") || "null");
let todayBookings = [];

const facSelect = document.getElementById("book-facility");
FACILITIES.forEach(f => {
  const opt = document.createElement("option");
  opt.value = f.id;
  opt.textContent = `${f.name} (Max ${f.maxPlayers} Players)`;
  facSelect.appendChild(opt);
});

const modeSelect = document.getElementById("book-mode");
[
  { val: "ACTIVE", text: "Immediate Check-In (At Complex Now)" },
  { val: "RESERVED", text: "Reserve Slot (10-Min Grace Period to Arrive)" }
].forEach(m => {
  const opt = document.createElement("option");
  opt.value = m.val;
  opt.textContent = m.text;
  modeSelect.appendChild(opt);
});

const slotSelect = document.getElementById("book-slot");
SLOTS.forEach(s => {
  const opt = document.createElement("option");
  opt.value = s;
  opt.textContent = s;
  slotSelect.appendChild(opt);
});

document.getElementById("tab-login").onclick = () => toggleAuthMode("login");
document.getElementById("tab-register").onclick = () => toggleAuthMode("register");
document.getElementById("btn-login").onclick = handleLogin;
document.getElementById("btn-register").onclick = handleRegister;
document.getElementById("btn-logout").onclick = logoutUser;
document.getElementById("demo-override").onchange = checkHolidayState;
document.getElementById("btn-book-submit").onclick = handleBookingSubmit;
document.getElementById("btn-staff-unlock").onclick = unlockStaffPanel;
document.getElementById("btn-staff-lock").onclick = lockStaffPanel;

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => switchView(btn.dataset.target);
});

function toggleAuthMode(mode) {
  document.getElementById("auth-msg").textContent = "";
  document.getElementById("tab-login").classList.toggle("active", mode === "login");
  document.getElementById("tab-register").classList.toggle("active", mode === "register");
  document.getElementById("login-box").classList.toggle("hidden", mode !== "login");
  document.getElementById("register-box").classList.toggle("hidden", mode !== "register");
}

async function handleRegister() {
  const msg = document.getElementById("auth-msg");
  msg.className = "msg-box";
  const name = document.getElementById("reg-name").value.trim();
  const sen = document.getElementById("reg-sen").value.trim().toUpperCase();
  const password = document.getElementById("reg-pass").value;

  if (!name || !sen || password.length < 4) {
    msg.classList.add("msg-error");
    msg.textContent = "Please enter Name, SEN, and a password (min 4 chars).";
    return;
  }

  const userDocRef = doc(db, "arena_students", sen);
  const existing = await getDoc(userDocRef);
  if (existing.exists()) {
    msg.classList.add("msg-error");
    msg.textContent = `SEN ${sen} is already registered! Switch to Sign In.`;
    return;
  }

  await setDoc(userDocRef, { name, sen, password, createdAt: Date.now() });
  currentUser = { name, sen };
  localStorage.setItem("arenaAuthUser", JSON.stringify(currentUser));
  enterPortal();
}

async function handleLogin() {
  const msg = document.getElementById("auth-msg");
  msg.className = "msg-box";
  const sen = document.getElementById("login-sen").value.trim().toUpperCase();
  const password = document.getElementById("login-pass").value;

  const userSnap = await getDoc(doc(db, "arena_students", sen));
  if (!userSnap.exists()) {
    msg.classList.add("msg-error");
    msg.textContent = `SEN ${sen} not found. Click "Register SEN" first.`;
    return;
  }

  const userData = userSnap.data();
  if (userData.password !== password) {
    msg.classList.add("msg-error");
    msg.textContent = "Incorrect password for this SEN.";
    return;
  }

  currentUser = { name: userData.name, sen: userData.sen };
  localStorage.setItem("arenaAuthUser", JSON.stringify(currentUser));
  enterPortal();
}

function enterPortal() {
  if (!currentUser) {
    document.getElementById("auth-screen").classList.remove("hidden");
    document.getElementById("app-shell").classList.add("hidden");
    return;
  }
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.getElementById("nav-user-label").textContent = `${currentUser.name} (${currentUser.sen})`;
  document.getElementById("book-host").value = `${currentUser.name} (${currentUser.sen})`;
  document.getElementById("book-date").value = `${todayStr} (${nowObj.toLocaleDateString('en-US', { weekday: 'long' })} - Same-Day Only)`;
  checkHolidayState();
  startLiveListener();
}

function logoutUser() {
  localStorage.removeItem("arenaAuthUser");
  currentUser = null;
  enterPortal();
}

function checkHolidayState() {
  const override = document.getElementById("demo-override").checked;
  const locked = isMonday && !override;
  document.getElementById("monday-banner").classList.toggle("hidden", !isMonday);
  document.getElementById("btn-book-submit").disabled = locked;
}

function switchView(viewId) {
  document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  document.querySelector(`.nav-btn[data-target="${viewId}"]`).classList.add("active");
}

window.quickSelectCourt = (facId) => {
  document.getElementById("book-facility").value = facId;
  switchView("view-book");
};

async function enforceGracePeriod(list) {
  const now = Date.now();
  for (const b of list) {
    if (b.status === "RESERVED" && (now - b.createdAt) > GRACE_PERIOD_MS) {
      await updateDoc(doc(db, "arena_bookings_final", b.docId), {
        status: "AUTO_RELEASED",
        logoutTime: "No-Show (10m Expired)"
      });
    }
  }
}

function startLiveListener() {
  const q = query(bookingsRef, where("date", "==", todayStr));
  onSnapshot(q, async (snapshot) => {
    todayBookings = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));
    todayBookings.sort((a, b) => b.createdAt - a.createdAt);
    await enforceGracePeriod(todayBookings);
    renderAll();
  });
}

setInterval(() => {
  if (currentUser && todayBookings.length > 0) {
    enforceGracePeriod(todayBookings);
    renderAll();
  }
}, 15000);

function isLiveSession(b) {
  return b.status === "ACTIVE" || b.status === "RESERVED";
}

function renderAll() {
  renderCourtsAndInsights();
  renderInvitesAndRegister();
  renderStaffPanel();
}

function renderCourtsAndInsights() {
  let busyCount = 0;
  const grid = document.getElementById("courts-grid");

  grid.innerHTML = FACILITIES.map(fac => {
    const active = todayBookings.find(b => b.facilityId === fac.id && isLiveSession(b));
    const isBusy = Boolean(active);
    if (isBusy) busyCount++;

    const squad = active ? (active.acceptedSquad || []) : [];
    const totalPlayers = isBusy ? (1 + squad.length) : 0;
    const isReserved = active && active.status === "RESERVED";
    const minsLeft = isReserved ? Math.max(1, Math.ceil((GRACE_PERIOD_MS - (Date.now() - active.createdAt)) / 60000)) : 0;

    return `
      <div class="court-card ${isBusy ? (isReserved ? 'reserved' : 'occupied') : ''}">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <div>
              <h3 style="margin:0; font-size:1.08rem;">${fac.name}</h3>
              <small style="color:#64748b;">${fac.type}</small>
            </div>
            <span class="status-badge ${isBusy ? (isReserved ? 'reserved' : 'busy') : 'free'}">
              ${isBusy ? (isReserved ? 'Reserved' : 'Occupied') : 'Available'}
            </span>
          </div>
          <div style="font-size:0.78rem; font-weight:700; color:#334155; margin-bottom:8px;">
            Players: ${totalPlayers} / ${fac.maxPlayers} ${isBusy && totalPlayers < fac.maxPlayers ? '- Open to Join' : ''}
          </div>
          <div style="font-size:0.86rem; color:#334155; line-height:1.45; margin-bottom:12px;">
            ${isBusy ? `
              <strong>Host:</strong> ${active.hostName} (${active.hostSen})<br>
              <strong>Slot:</strong> ${active.slot}<br>
              <strong>${isReserved ? 'Reserved' : 'Checked In'}:</strong> ${active.loginTime}<br>
              <strong>Squad:</strong> <span class="squad-tag">${active.hostSen}</span>
              ${squad.map(p => `<span class="squad-tag">${p.sen}</span>`).join("")}
              ${isReserved ? `<div style="color:#b45309; font-weight:700; margin-top:4px;">${minsLeft}m left before auto-release</div>` : ''}
            ` : `Ready for 1-hr slot (6:00-8:30 AM & 3:30-8:30 PM).`}
          </div>
        </div>
        ${!isBusy ? `<button class="btn btn-sm" onclick="quickSelectCourt('${fac.id}')">Book 1-Hr Slot</button>` : ``}
      </div>
    `;
  }).join("");

  document.getElementById("insight-occupancy").textContent = `${busyCount} / ${FACILITIES.length} Facilities Occupied`;
  const crowdEl = document.getElementById("insight-crowd");
  if (busyCount <= 2) {
    crowdEl.textContent = "Low Crowd - Courts Wide Open!";
    crowdEl.style.color = "#34d399";
  } else if (busyCount <= 5) {
    crowdEl.textContent = "Moderate Crowd - Book Before Walking";
    crowdEl.style.color = "#fbbf24";
  } else {
    crowdEl.textContent = "Peak Rush Hour - Almost Full!";
    crowdEl.style.color = "#f87171";
  }
}

function renderInvitesAndRegister() {
  if (!currentUser) return;

  const myInvites = todayBookings.filter(b =>
    isLiveSession(b) &&
    (b.invitedSens || []).includes(currentUser.sen) &&
    !(b.acceptedSquad || []).some(p => p.sen === currentUser.sen) &&
    !(b.declinedSens || []).includes(currentUser.sen)
  );

  const pill = document.getElementById("invite-pill");
  pill.textContent = myInvites.length;
  pill.classList.toggle("hidden", myInvites.length === 0);

  document.getElementById("invites-container").innerHTML = myInvites.map(inv => `
    <div class="invite-card">
      <div>
        <strong>Squad Invite from ${inv.hostName} (${inv.hostSen})</strong><br>
        <span style="font-size:0.88rem;">Court: <strong>${inv.facilityName}</strong> | Slot: <strong>${inv.slot}</strong></span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm" style="background:#10b981;" onclick="handleInviteResponse('${inv.docId}', true)">Accept & Join</button>
        <button class="btn btn-sm" style="background:#64748b;" onclick="handleInviteResponse('${inv.docId}', false)">Decline</button>
      </div>
    </div>
  `).join("");

  const regList = document.getElementById("register-list");
  const headerHtml = `<div class="reg-row reg-head"><div>Host & Squad</div><div>Facility</div><div>1-Hr Slot</div><div>Log-In</div><div>Log-Out / Action</div></div>`;
  if (todayBookings.length === 0) {
    regList.innerHTML = headerHtml + `<div style="padding:16px; text-align:center; color:#64748b;">No entries recorded today yet.</div>`;
    return;
  }

  regList.innerHTML = headerHtml + todayBookings.map(b => {
    const squadNames = (b.acceptedSquad || []).map(p => `${p.name} (${p.sen})`).join(", ");
    const isParticipant = b.hostSen === currentUser.sen || (b.acceptedSquad || []).some(p => p.sen === currentUser.sen);

    let actionHtml = "";
    if (b.status === "RESERVED") {
      actionHtml = isParticipant
        ? `<button class="btn btn-sm" style="background:#f59e0b; color:#000;" onclick="handleCheckIn('${b.docId}')">Check In Now</button>`
        : `<span style="color:#d97706; font-weight:700;">Reserved (10m Grace)</span>`;
    } else if (b.status === "ACTIVE") {
      actionHtml = isParticipant
        ? `<button class="btn btn-sm" style="background:#ef4444;" onclick="handleCheckout('${b.docId}')">Log Out & Free</button>`
        : `<span style="color:#2563eb; font-weight:700;">Playing Now</span>`;
    } else if (b.status === "AUTO_RELEASED") {
      actionHtml = `<span style="color:#ef4444; font-weight:700;">Auto-Released</span>`;
    } else {
      actionHtml = `<span style="color:#10b981; font-weight:700;">Out: ${b.logoutTime}</span>`;
    }

    return `
      <div class="reg-row">
        <div><strong>${b.hostName}</strong> (${b.hostSen})${squadNames ? `<br><small style="color:#2563eb;">+ Squad: ${squadNames}</small>` : ""}</div>
        <div>${b.facilityName}</div>
        <div>${b.slot}</div>
        <div>${b.loginTime}</div>
        <div>${actionHtml}</div>
      </div>
    `;
  }).join("");
}

function renderStaffPanel() {
  const staffList = document.getElementById("staff-list");
  const activeList = todayBookings.filter(b => isLiveSession(b));
  if (activeList.length === 0) {
    staffList.innerHTML = `<div style="padding:16px; text-align:center; color:#64748b;">All courts are currently free.</div>`;
    return;
  }
  staffList.innerHTML = activeList.map(b => `
    <div class="reg-row">
      <div><strong>${b.facilityName}</strong></div>
      <div>${b.hostName} (${b.hostSen})</div>
      <div>${b.status}</div>
      <div style="display:flex; gap:6px;">
        ${b.status === "RESERVED" ? `<button class="btn btn-sm" style="background:#f59e0b; color:#000;" onclick="handleCheckIn('${b.docId}')">Confirm Arrival</button>` : ""}
        <button class="btn btn-sm" style="background:#ef4444;" onclick="handleCheckout('${b.docId}')">Force Free</button>
      </div>
    </div>
  `).join("");
}

async function handleBookingSubmit() {
  const msg = document.getElementById("book-msg");
  msg.className = "msg-box";
  msg.textContent = "";

  const override = document.getElementById("demo-override").checked;
  if (isMonday && !override) {
    msg.classList.add("msg-error");
    msg.textContent = "Blocked: Arena is closed on Mondays (Weekly Holiday).";
    return;
  }

  const facilityId = document.getElementById("book-facility").value;
  const mode = document.getElementById("book-mode").value;
  const slot = document.getElementById("book-slot").value;
  const rawInvites = document.getElementById("book-invites").value;
  const facObj = FACILITIES.find(f => f.id === facilityId);

  const alreadyActive = todayBookings.some(b =>
    isLiveSession(b) && (b.hostSen === currentUser.sen || (b.acceptedSquad || []).some(p => p.sen === currentUser.sen))
  );
  if (alreadyActive) {
    msg.classList.add("msg-error");
    msg.textContent = `Blocked: Your SEN (${currentUser.sen}) already has an active/reserved 1-hr slot today.`;
    return;
  }

  const courtBusy = todayBookings.some(b => b.facilityId === facilityId && isLiveSession(b));
  if (courtBusy) {
    msg.classList.add("msg-error");
    msg.textContent = `Blocked: ${facObj.name} is currently occupied or reserved.`;
    return;
  }

  const invitedSens = rawInvites
    .split(",")
    .map(s => s.trim().toUpperCase())
    .filter(s => s && s !== currentUser.sen);

  const loginTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  await addDoc(bookingsRef, {
    hostName: currentUser.name,
    hostSen: currentUser.sen,
    facilityId,
    facilityName: facObj.name,
    date: todayStr,
    slot,
    invitedSens,
    acceptedSquad: [],
    declinedSens: [],
    loginTime,
    logoutTime: "",
    status: mode,
    createdAt: Date.now()
  });

  document.getElementById("book-invites").value = "";
  msg.classList.add("msg-success");
  msg.textContent = mode === "RESERVED" ? "Slot Reserved! Check in within 10 mins." : "Checked In! Court status updated live & squad invites sent.";
  setTimeout(() => switchView("view-courts"), 900);
}

window.handleInviteResponse = async (docId, accept) => {
  const booking = todayBookings.find(b => b.docId === docId);
  if (!booking) return;

  if (accept) {
    const alreadyInGame = todayBookings.some(b =>
      isLiveSession(b) && (b.hostSen === currentUser.sen || (b.acceptedSquad || []).some(p => p.sen === currentUser.sen))
    );
    if (alreadyInGame) {
      alert(`Blocked: Your SEN (${currentUser.sen}) is already in another active session today.`);
      return;
    }
    const updatedSquad = [...(booking.acceptedSquad || []), { name: currentUser.name, sen: currentUser.sen }];
    await updateDoc(doc(db, "arena_bookings_final", docId), { acceptedSquad: updatedSquad });
  } else {
    const updatedDeclined = [...(booking.declinedSens || []), currentUser.sen];
    await updateDoc(doc(db, "arena_bookings_final", docId), { declinedSens: updatedDeclined });
  }
};

window.handleCheckIn = async (docId) => {
  const arrivalTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  await updateDoc(doc(db, "arena_bookings_final", docId), { status: "ACTIVE", loginTime: arrivalTime });
};

window.handleCheckout = async (docId) => {
  const logoutTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  await updateDoc(doc(db, "arena_bookings_final", docId), { status: "COMPLETED", logoutTime });
};

function unlockStaffPanel() {
  const pin = document.getElementById("staff-pin-input").value;
  const msg = document.getElementById("staff-msg");
  if (pin === "1234") {
    msg.textContent = "";
    document.getElementById("staff-lock-box").classList.add("hidden");
    document.getElementById("staff-panel-box").classList.remove("hidden");
  } else {
    msg.className = "msg-box msg-error";
    msg.textContent = "Invalid Staff PIN (Hint: use 1234).";
  }
}

function lockStaffPanel() {
  document.getElementById("staff-pin-input").value = "";
  document.getElementById("staff-lock-box").classList.remove("hidden");
  document.getElementById("staff-panel-box").classList.add("hidden");
}

enterPortal();
