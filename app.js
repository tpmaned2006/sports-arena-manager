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
  { id: "badminton-1", sport: "badminton", name: "Badminton Court 1", maxPlayers: 4 },
  { id: "badminton-2", sport: "badminton", name: "Badminton Court 2", maxPlayers: 4 },
  { id: "badminton-3", sport: "badminton", name: "Badminton Court 3", maxPlayers: 4 },
  { id: "badminton-4", sport: "badminton", name: "Badminton Court 4", maxPlayers: 4 },
  { id: "tt-1", sport: "tt", name: "Table Tennis Table 1", maxPlayers: 4 },
  { id: "tt-2", sport: "tt", name: "Table Tennis Table 2", maxPlayers: 4 },
  { id: "tennis-1", sport: "tennis", name: "Tennis Court 1", maxPlayers: 4 },
  { id: "tennis-2", sport: "tennis", name: "Tennis Court 2", maxPlayers: 4 },
  { id: "squash-1", sport: "squash", name: "Squash Court 1", maxPlayers: 2 },
  { id: "squash-2", sport: "squash", name: "Squash Court 2", maxPlayers: 2 },
  { id: "nets-1", sport: "nets", name: "Cricket Net 1", maxPlayers: 6 },
  { id: "nets-2", sport: "nets", name: "Cricket Net 2", maxPlayers: 6 },
  { id: "cricket-1", sport: "cricket", name: "Main Cricket Ground", maxPlayers: 22 }
];

const SLOTS = [
  { label: "06:00 AM - 07:00 AM (1 Hr)", endHour: 7, endMin: 0 },
  { label: "07:00 AM - 08:00 AM (1 Hr)", endHour: 8, endMin: 0 },
  { label: "07:30 AM - 08:30 AM (1 Hr)", endHour: 8, endMin: 30 },
  { label: "03:30 PM - 04:30 PM (1 Hr)", endHour: 16, endMin: 30 },
  { label: "04:30 PM - 05:30 PM (1 Hr)", endHour: 17, endMin: 30 },
  { label: "05:30 PM - 06:30 PM (1 Hr)", endHour: 18, endMin: 30 },
  { label: "06:30 PM - 07:30 PM (1 Hr)", endHour: 19, endMin: 30 },
  { label: "07:30 PM - 08:30 PM (1 Hr)", endHour: 20, endMin: 30 }
];

const nowObj = new Date();
const todayStr = nowObj.toLocaleDateString("en-CA");
const isMonday = nowObj.getDay() === 1;

let currentUser = JSON.parse(localStorage.getItem("arenaAuthUser") || "null");
let todayBookings = new Array();

document.getElementById("root").innerHTML = `
  <div id="auth-screen" class="auth-page">
    <div class="auth-card">
      <div class="auth-banner">
        <img src="./logo.png" alt="Logo" style="width:52px; height:52px; object-fit:contain; background:#fff; border-radius:8px; padding:3px;" onerror="this.style.display='none'" />
        <div>
          <div class="dept-tag">Amity University Bengaluru • Sports</div>
          <h1>ArenaSync Portal</h1>
        </div>
      </div>
      <div class="auth-body">
        <div class="auth-tabs">
          <button type="button" id="tab-login" class="auth-tab active">Sign In</button>
          <button type="button" id="tab-register" class="auth-tab">Register</button>
        </div>
        <div id="login-box">
          <div class="field-label">SEN</div>
          <input type="text" id="login-sen" placeholder="e.g., A866132524022" style="text-transform:uppercase;" />
          <div class="field-label">Password</div>
          <div class="pass-wrap">
            <input type="password" id="login-pass" placeholder="Enter password" />
            <button type="button" class="eye-btn" onclick="togglePass('login-pass', this)">👁️</button>
          </div>
          <button type="button" id="btn-login" class="btn">Sign In</button>
        </div>
        <div id="register-box" class="hidden">
          <div class="field-label">Full Name</div>
          <input type="text" id="reg-name" placeholder="e.g., Disha Maned" />
          <div class="field-label">SEN</div>
          <input type="text" id="reg-sen" placeholder="e.g., A866132524022" maxlength="14" style="text-transform:uppercase;" />
          <div class="field-label">Password</div>
          <div class="pass-wrap">
            <input type="password" id="reg-pass" placeholder="Min 4 characters" />
            <button type="button" class="eye-btn" onclick="togglePass('reg-pass', this)">👁️</button>
          </div>
          <button type="button" id="btn-register" class="btn">Create Account</button>
        </div>
        <div id="auth-msg" class="msg-box"></div>
      </div>
    </div>
  </div>

    <div id="app-shell" class="layout hidden">
    <div class="mobile-bar">
      <button type="button" class="hamburger-btn" id="btn-hamburger">☰</button>
      <div style="display:flex; align-items:center; gap:8px; font-weight:700;">
        <img src="./logo.png" alt="Logo" style="width:28px; height:28px; object-fit:contain; background:#fff; border-radius:4px; padding:2px;" onerror="this.style.display='none'" />
        <span>ArenaSync</span>
      </div>
      <div style="width:32px;"></div>
    </div>

    <aside class="sidebar" id="sidebar">
      <div>
        <div class="sidebar-top">
          <div class="hide-collapsed" style="display:flex; align-items:center; gap:10px;">
            <img src="./logo.png" alt="Logo" style="width:38px; height:38px; object-fit:contain; background:#fff; border-radius:6px; padding:2px;" onerror="this.style.display='none'" />
            <div>
              <div style="font-weight:800; font-size:1.05rem; color:#fff;">ArenaSync</div>
              <div style="font-size:0.68rem; color:#f5b800; font-weight:600;">Amity Bengaluru Sports</div>
            </div>
          </div>
          <button type="button" class="hamburger-btn" id="btn-close-sidebar" title="Toggle Menu" style="font-size:1rem;">☰</button>
        </div>
        <div class="nav-stack">
          <button class="nav-btn active" data-target="view-courts"><span>🏟️ <span class="hide-collapsed">Court Status</span></span></button>
          <button class="nav-btn" data-target="view-book"><span>⚡ <span class="hide-collapsed">Book a Slot</span></span></button>
          <button class="nav-btn" data-target="view-register">
            <span>📋 <span class="hide-collapsed">Squad & Logs</span></span>
            <span id="invite-pill" class="pill-count hidden">0</span>
          </button>
          <button class="nav-btn" data-target="view-staff"><span>🛡️ <span class="hide-collapsed">Staff Desk</span></span></button>
        </div>
      </div>

      <div style="border-top:1px solid #1e3a5f; padding-top:14px;">
        <div id="nav-user-label" class="hide-collapsed" style="font-size:0.84rem; color:#cbd5e1; margin-bottom:10px; font-weight:600;">Student</div>
        <button id="btn-logout" class="btn btn-sm" style="width:100%; background:#b91c1c;">Logout</button>
      </div>
    </aside>

    <main class="main-area">
      <div id="hours-banner" class="notice-bar hidden">
        <div id="hours-banner-text"></div>
        <div style="display:flex; align-items:center; gap:6px;"><input type="checkbox" id="demo-override" style="width:auto;" /> Demo Hours Override</div>
      </div>

      <div id="view-courts" class="view-section active">
        <div class="summary-strip">
          <div class="summary-item"><span>Live Occupancy</span><strong id="insight-occupancy">0 / 13 Facilities</strong></div>
          <div class="summary-item"><span>Arena Status</span><strong id="insight-crowd">Open</strong></div>
          <div class="summary-item"><span>Today's Hours</span><strong>6:00 AM – 8:30 AM • 3:30 PM – 8:30 PM</strong></div>
        </div>
        <div class="sport-block"><h3 class="sport-heading">Badminton Courts</h3><div class="grid-cards" id="grid-badminton"></div></div>
        <div class="sport-block"><h3 class="sport-heading">Table Tennis</h3><div class="grid-cards" id="grid-tt"></div></div>
        <div class="sport-block"><h3 class="sport-heading">Tennis Courts</h3><div class="grid-cards" id="grid-tennis"></div></div>
        <div class="sport-block"><h3 class="sport-heading">Squash Courts</h3><div class="grid-cards" id="grid-squash"></div></div>
        <div class="sport-block"><h3 class="sport-heading">Cricket Nets</h3><div class="grid-cards" id="grid-nets"></div></div>
        <div class="sport-block"><h3 class="sport-heading">Cricket Ground</h3><div class="grid-cards" id="grid-cricket"></div></div>
      </div>

      <div id="view-book" class="view-section">
        <div class="form-card">
          <h2 style="margin-top:0;">Book a 1-Hour Slot</h2>
          <div class="field-label">Host Student</div>
          <input type="text" id="book-host" readonly />
          <div class="field-label">Select Sport</div>
          <select id="book-sport"></select>
          <div class="field-label">Select Facility</div>
          <select id="book-facility"></select>
          <div class="field-label">Available 1-Hour Slots (Today)</div>
          <select id="book-slot"></select>
          <div class="field-label">Invite Friends by SEN</div>
          <input type="text" id="book-invites" placeholder="e.g., A866132524023, A866132524024" style="text-transform:uppercase;" />
          <button type="button" class="btn" id="btn-book-submit">Confirm Slot & Send Invites</button>
          <div id="book-msg" class="msg-box"></div>
        </div>
      </div>

      <div id="view-register" class="view-section">
        <div id="invites-container"></div>
        <div class="table-card">
          <h2 style="margin-top:0;">Today's Entry & Exit Register</h2>
          <div id="register-list"></div>
        </div>
      </div>

      <div id="view-staff" class="view-section">
        <div class="form-card" id="staff-lock-box">
          <h2 style="margin-top:0;">Staff Desk Access</h2>
          <div class="field-label">Staff PIN (Demo: 1234)</div>
          <input type="password" id="staff-pin-input" placeholder="Enter PIN" />
          <button type="button" id="btn-staff-unlock" class="btn">Unlock Desk</button>
          <div id="staff-msg" class="msg-box"></div>
        </div>
        <div class="table-card hidden" id="staff-panel-box">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h2 style="margin:0;">Active Sessions — Staff Desk</h2>
            <button type="button" id="btn-staff-lock" class="btn btn-sm" style="background:#64748b;">Lock</button>
          </div>
          <div id="staff-list"></div>
        </div>
      </div>
    </main>
  </div>
`;

function isArenaClosedNow() {
  const override = document.getElementById("demo-override").checked;
  if (override) return false;
  if (isMonday) return true;

  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const inMorning = mins >= (6 * 60) && mins < (8 * 60 + 30);
  const inEvening = mins >= (15 * 60 + 30) && mins < (20 * 60 + 30);
  return !(inMorning || inEvening);
}

window.togglePass = (inputId, btn) => {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
};

function populateSportDropdown() {
  const sportSelect = document.getElementById("book-sport");
  sportSelect.innerHTML = `<option value="">Select Sport...</option>`;
  [
    { val: "badminton", label: "Badminton" },
    { val: "tt", label: "Table Tennis" },
    { val: "tennis", label: "Tennis" },
    { val: "squash", label: "Squash" },
    { val: "nets", label: "Cricket Nets" },
    { val: "cricket", label: "Cricket Ground" }
  ].forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.val;
    opt.textContent = s.label;
    sportSelect.appendChild(opt);
  });
}

function filterFacilitiesBySport(selectedSport, preselectFacId = "") {
  const facSelect = document.getElementById("book-facility");
  facSelect.innerHTML = `<option value="">Select Facility...</option>`;
  if (!selectedSport) return;

  FACILITIES.filter(f => f.sport === selectedSport).forEach(f => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} (Max ${f.maxPlayers} Players)`;
    if (f.id === preselectFacId) opt.selected = true;
    facSelect.appendChild(opt);
  });
}

function populateAvailableSlots() {
  const slotSelect = document.getElementById("book-slot");
  const currentVal = slotSelect.value;
  slotSelect.innerHTML = `<option value="">Select Time Slot...</option>`;
  const override = document.getElementById("demo-override").checked;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  SLOTS.forEach(s => {
    const slotEndMinutes = s.endHour * 60 + s.endMin;
    const isPast = !override && (currentMinutes >= slotEndMinutes);
    const opt = document.createElement("option");
    opt.value = s.label;
    opt.textContent = isPast ? `${s.label} — Passed` : s.label;
    opt.disabled = isPast;
    if (s.label === currentVal && !isPast) opt.selected = true;
    slotSelect.appendChild(opt);
  });
}

populateSportDropdown();
filterFacilitiesBySport("");

document.getElementById("book-sport").onchange = (e) => filterFacilitiesBySport(e.target.value);
document.getElementById("tab-login").onclick = () => toggleAuthMode("login");
document.getElementById("tab-register").onclick = () => toggleAuthMode("register");
document.getElementById("btn-login").onclick = handleLogin;
document.getElementById("btn-register").onclick = handleRegister;
document.getElementById("btn-logout").onclick = logoutUser;

document.getElementById("demo-override").onchange = () => {
  checkHoursState();
  populateAvailableSlots();
  renderAll();
};

document.getElementById("btn-book-submit").onclick = handleBookingSubmit;
document.getElementById("btn-staff-unlock").onclick = unlockStaffPanel;
document.getElementById("btn-staff-lock").onclick = lockStaffPanel;

document.getElementById("btn-hamburger").onclick = () => {
  document.getElementById("sidebar").classList.add("open");
};

document.getElementById("btn-close-sidebar").onclick = () => {
  const sb = document.getElementById("sidebar");
  if (window.innerWidth <= 820) {
    sb.classList.remove("open");
  } else {
    sb.classList.toggle("collapsed");
  }
};

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => {
    switchView(btn.dataset.target);
    document.getElementById("sidebar").classList.remove("open");
  };
});

function toggleAuthMode(mode) {
  document.getElementById("auth-msg").textContent = "";
  document.getElementById("tab-login").classList.toggle("active", mode === "login");
  document.getElementById("tab-register").classList.toggle("active", mode === "register");
  document.getElementById("login-box").classList.toggle("hidden", mode !== "login");
  document.getElementById("register-box").classList.toggle("hidden", mode !== "register");
}

function isValidSen(sen) {
  return /^A8[A-Z0-9]{10,12}$/.test(sen);
}

async function handleRegister() {
  const msg = document.getElementById("auth-msg");
  msg.className = "msg-box";
  const name = document.getElementById("reg-name").value.trim();
  const sen = document.getElementById("reg-sen").value.trim().toUpperCase();
  const password = document.getElementById("reg-pass").value;

  if (!name || !isValidSen(sen) || password.length < 4) {
    msg.classList.add("msg-error");
    msg.textContent = "Enter Full Name, valid SEN (starts with A8, 12–14 chars), and password (min 4 chars).";
    return;
  }

  const userDocRef = doc(db, "arena_students", sen);
  const existing = await getDoc(userDocRef);
  if (existing.exists()) {
    msg.classList.add("msg-error");
    msg.textContent = `SEN ${sen} is already registered. Please Sign In.`;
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
    msg.textContent = `SEN ${sen} not found. Click Register first.`;
    return;
  }

  const userData = userSnap.data();
  if (userData.password !== password) {
    msg.classList.add("msg-error");
    msg.textContent = "Incorrect password.";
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
  populateAvailableSlots();
  checkHoursState();
  startLiveListener();
}

function logoutUser() {
  localStorage.removeItem("arenaAuthUser");
  currentUser = null;
  enterPortal();
}

function checkHoursState() {
  const closed = isArenaClosedNow();
  const banner = document.getElementById("hours-banner");
  const textEl = document.getElementById("hours-banner-text");
  banner.classList.toggle("hidden", !closed);
  if (closed) {
    textEl.innerHTML = isMonday
      ? `<strong>Arena Closed Today (Monday Weekly Holiday)</strong> — Operating hours: 6:00 AM – 8:30 AM & 3:30 PM – 8:30 PM.`
      : `<strong>Arena Currently Closed (Off-Hours)</strong> — Operating hours: 6:00 AM – 8:30 AM & 3:30 PM – 8:30 PM.`;
  }
  document.getElementById("btn-book-submit").disabled = closed;
}

function switchView(viewId) {
  document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  document.querySelector(`.nav-btn[data-target="${viewId}"]`).classList.add("active");
  if (viewId === "view-book") populateAvailableSlots();
}

window.quickSelectCourt = (sport, facId) => {
  document.getElementById("book-sport").value = sport;
  filterFacilitiesBySport(sport, facId);
  switchView("view-book");
};

function startLiveListener() {
  const q = query(bookingsRef, where("date", "==", todayStr));
  onSnapshot(q, (snapshot) => {
    todayBookings = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));
    todayBookings.sort((a, b) => b.createdAt - a.createdAt);
    renderAll();
  });
}

function renderAll() {
  renderSportSections();
  renderInvitesAndRegister();
  renderStaffPanel();
}

function renderSportSections() {
  let busyCount = 0;
  const closedNow = isArenaClosedNow();

  const sportGrids = {
    badminton: document.getElementById("grid-badminton"),
    tt: document.getElementById("grid-tt"),
    tennis: document.getElementById("grid-tennis"),
    squash: document.getElementById("grid-squash"),
    nets: document.getElementById("grid-nets"),
    cricket: document.getElementById("grid-cricket")
  };

  Object.values(sportGrids).forEach(el => (el.innerHTML = ""));

  FACILITIES.forEach(fac => {
    const active = todayBookings.find(b => b.facilityId === fac.id && b.status === "ACTIVE");
    const isBusy = Boolean(active);
    if (isBusy) busyCount++;

    const squad = active && active.acceptedSquad ? active.acceptedSquad : new Array();
    const totalPlayers = isBusy ? (1 + squad.length) : 0;

    let cardClass = "court-card";
    let badgeClass = "status-badge free";
    let badgeText = "Available";

    if (isBusy) {
      cardClass += " occupied";
      badgeClass = "status-badge busy";
      badgeText = "Occupied";
    } else if (closedNow) {
      cardClass += " closed-card";
      badgeClass = "status-badge closed";
      badgeText = "Closed";
    }

    const cardHtml = `
      <div class="${cardClass}">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <h4 style="margin:0; font-size:1.02rem;">${fac.name}</h4>
            <span class="${badgeClass}">${badgeText}</span>
          </div>
          <div style="font-size:0.78rem; font-weight:700; color:#334155; margin-bottom:8px;">
            Players: ${totalPlayers} / ${fac.maxPlayers} ${isBusy && totalPlayers < fac.maxPlayers ? '• Open to Join' : ''}
          </div>
          <div style="font-size:0.85rem; color:#334155; line-height:1.45; margin-bottom:12px;">
            ${isBusy ? `
              <strong>Host:</strong> ${active.hostName} (${active.hostSen})<br>
              <strong>Slot:</strong> ${active.slot}<br>
              <strong>Checked In:</strong> ${active.loginTime}<br>
              <strong>Squad:</strong> <span class="squad-tag">${active.hostSen}</span>
              ${squad.map(p => `<span class="squad-tag">${p.sen}</span>`).join("")}
            ` : (closedNow
              ? `Closed now. Reopens at 6:00 AM / 3:30 PM.`
              : `Available for 1-hour slot booking today.`)}
          </div>
        </div>
        ${!isBusy && !closedNow
          ? `<button class="btn btn-sm" onclick="quickSelectCourt('${fac.sport}', '${fac.id}')">Book 1-Hr Slot</button>`
          : ``}
      </div>
    `;

    if (sportGrids[fac.sport]) {
      sportGrids[fac.sport].innerHTML += cardHtml;
    }
  });

  document.getElementById("insight-occupancy").textContent = `${busyCount} / ${FACILITIES.length} Facilities Occupied`;
  const statusEl = document.getElementById("insight-crowd");
  if (closedNow) {
    statusEl.textContent = isMonday ? "Closed (Monday Holiday)" : "Closed (Off-Hours)";
    statusEl.style.color = "#f5b800";
  } else if (busyCount <= 4) {
    statusEl.textContent = "Open — Courts Available";
    statusEl.style.color = "#4ade80";
  } else if (busyCount <= 9) {
    statusEl.textContent = "Open — Moderate Crowd";
    statusEl.style.color = "#facc15";
  } else {
    statusEl.textContent = "Open — Peak Rush Hour";
    statusEl.style.color = "#f87171";
  }
}

function renderInvitesAndRegister() {
  if (!currentUser) return;

  const myInvites = todayBookings.filter(b =>
    b.status === "ACTIVE" &&
    (b.invitedSens || new Array()).includes(currentUser.sen) &&
    !(b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen) &&
    !(b.declinedSens || new Array()).includes(currentUser.sen)
  );

  const pill = document.getElementById("invite-pill");
  pill.textContent = myInvites.length;
  pill.classList.toggle("hidden", myInvites.length === 0);

  document.getElementById("invites-container").innerHTML = myInvites.map(inv => `
    <div class="invite-card">
      <div>
        <strong>Squad Invite from ${inv.hostName} (${inv.hostSen})</strong><br>
        <span style="font-size:0.88rem;">Facility: <strong>${inv.facilityName}</strong> | Slot: <strong>${inv.slot}</strong></span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm" style="background:#15803d;" onclick="handleInviteResponse('${inv.docId}', true)">Accept & Join</button>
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
    const squadNames = (b.acceptedSquad || new Array()).map(p => `${p.name} (${p.sen})`).join(", ");
    const isParticipant = b.hostSen === currentUser.sen || (b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen);

    let actionHtml = "";
    if (b.status === "ACTIVE") {
      actionHtml = isParticipant
        ? `<button class="btn btn-sm" style="background:#b91c1c;" onclick="handleCheckout('${b.docId}')">Log Out & Free</button>`
        : `<span style="color:#1d4ed8; font-weight:700;">Playing Now</span>`;
    } else {
      actionHtml = `<span style="color:#15803d; font-weight:700;">Out: ${b.logoutTime}</span>`;
    }

    return `
      <div class="reg-row">
        <div><strong>${b.hostName}</strong> (${b.hostSen})${squadNames ? `<br><small style="color:#1d4ed8;">+ Squad: ${squadNames}</small>` : ""}</div>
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
  const activeList = todayBookings.filter(b => b.status === "ACTIVE");
  if (activeList.length === 0) {
    staffList.innerHTML = `<div style="padding:16px; text-align:center; color:#64748b;">All courts are currently free.</div>`;
    return;
  }
  staffList.innerHTML = activeList.map(b => `
    <div class="reg-row">
      <div><strong>${b.facilityName}</strong></div>
      <div>${b.hostName} (${b.hostSen})</div>
      <div>${b.slot}</div>
      <div><button class="btn btn-sm" style="background:#b91c1c;" onclick="handleCheckout('${b.docId}')">Force Free</button></div>
    </div>
  `).join("");
}

function startLiveListener() {
  const q = query(bookingsRef, where("date", "==", todayStr));
  onSnapshot(q, (snapshot) => {
    todayBookings = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));
    todayBookings.sort((a, b) => b.createdAt - a.createdAt);
    renderAll();
  });
}

function renderAll() {
  renderSportSections();
  renderInvitesAndRegister();
  renderStaffPanel();
}

function renderSportSections() {
  let busyCount = 0;
  const closedNow = isArenaClosedNow();

  const sportGrids = {
    badminton: document.getElementById("grid-badminton"),
    tt: document.getElementById("grid-tt"),
    tennis: document.getElementById("grid-tennis"),
    squash: document.getElementById("grid-squash"),
    nets: document.getElementById("grid-nets"),
    cricket: document.getElementById("grid-cricket")
  };

  Object.values(sportGrids).forEach(el => (el.innerHTML = ""));

  FACILITIES.forEach(fac => {
    const active = todayBookings.find(b => b.facilityId === fac.id && b.status === "ACTIVE");
    const isBusy = Boolean(active);
    if (isBusy) busyCount++;

    const squad = active && active.acceptedSquad ? active.acceptedSquad : new Array();
    const totalPlayers = isBusy ? (1 + squad.length) : 0;

    let cardClass = "court-card";
    let badgeClass = "status-badge free";
    let badgeText = "Available";

    if (isBusy) {
      cardClass += " occupied";
      badgeClass = "status-badge busy";
      badgeText = "Occupied";
    } else if (closedNow) {
      cardClass += " closed-card";
      badgeClass = "status-badge closed";
      badgeText = "Closed";
    }

    const cardHtml = `
      <div class="${cardClass}">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <h4 style="margin:0; font-size:1.02rem;">${fac.name}</h4>
            <span class="${badgeClass}">${badgeText}</span>
          </div>
          <div style="font-size:0.78rem; font-weight:700; color:#334155; margin-bottom:8px;">
            Players: ${totalPlayers} / ${fac.maxPlayers} ${isBusy && totalPlayers < fac.maxPlayers ? '• Open to Join' : ''}
          </div>
          <div style="font-size:0.85rem; color:#334155; line-height:1.45; margin-bottom:12px;">
            ${isBusy ? `
              <strong>Host:</strong> ${active.hostName} (${active.hostSen})<br>
              <strong>Slot:</strong> ${active.slot}<br>
              <strong>Checked In:</strong> ${active.loginTime}<br>
              <strong>Squad:</strong> <span class="squad-tag">${active.hostSen}</span>
              ${squad.map(p => `<span class="squad-tag">${p.sen}</span>`).join("")}
            ` : (closedNow
              ? `Closed now. Reopens at 6:00 AM / 3:30 PM.`
              : `Available for 1-hour slot booking today.`)}
          </div>
        </div>
        ${!isBusy && !closedNow
          ? `<button class="btn btn-sm" onclick="quickSelectCourt('${fac.sport}', '${fac.id}')">Book 1-Hr Slot</button>`
          : ``}
      </div>
    `;

    if (sportGrids[fac.sport]) {
      sportGrids[fac.sport].innerHTML += cardHtml;
    }
  });

  document.getElementById("insight-occupancy").textContent = `${busyCount} / ${FACILITIES.length} Facilities Occupied`;
  const statusEl = document.getElementById("insight-crowd");
  if (closedNow) {
    statusEl.textContent = isMonday ? "Closed (Monday Holiday)" : "Closed (Off-Hours)";
    statusEl.style.color = "#f5b800";
  } else if (busyCount <= 4) {
    statusEl.textContent = "Open — Courts Available";
    statusEl.style.color = "#4ade80";
  } else if (busyCount <= 9) {
    statusEl.textContent = "Open — Moderate Crowd";
    statusEl.style.color = "#facc15";
  } else {
    statusEl.textContent = "Open — Peak Rush Hour";
    statusEl.style.color = "#f87171";
  }
}

function renderInvitesAndRegister() {
  if (!currentUser) return;

  const myInvites = todayBookings.filter(b =>
    b.status === "ACTIVE" &&
    (b.invitedSens || new Array()).includes(currentUser.sen) &&
    !(b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen) &&
    !(b.declinedSens || new Array()).includes(currentUser.sen)
  );

  const pill = document.getElementById("invite-pill");
  pill.textContent = myInvites.length;
  pill.classList.toggle("hidden", myInvites.length === 0);

  document.getElementById("invites-container").innerHTML = myInvites.map(inv => `
    <div class="invite-card">
      <div>
        <strong>Squad Invite from ${inv.hostName} (${inv.hostSen})</strong><br>
        <span style="font-size:0.88rem;">Facility: <strong>${inv.facilityName}</strong> | Slot: <strong>${inv.slot}</strong></span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm" style="background:#15803d;" onclick="handleInviteResponse('${inv.docId}', true)">Accept & Join</button>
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
    const squadNames = (b.acceptedSquad || new Array()).map(p => `${p.name} (${p.sen})`).join(", ");
    const isParticipant = b.hostSen === currentUser.sen || (b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen);

    let actionHtml = "";
    if (b.status === "ACTIVE") {
      actionHtml = isParticipant
        ? `<button class="btn btn-sm" style="background:#b91c1c;" onclick="handleCheckout('${b.docId}')">Log Out & Free</button>`
        : `<span style="color:#1d4ed8; font-weight:700;">Playing Now</span>`;
    } else {
      actionHtml = `<span style="color:#15803d; font-weight:700;">Out: ${b.logoutTime}</span>`;
    }

    return `
      <div class="reg-row">
        <div><strong>${b.hostName}</strong> (${b.hostSen})${squadNames ? `<br><small style="color:#1d4ed8;">+ Squad: ${squadNames}</small>` : ""}</div>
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
  const activeList = todayBookings.filter(b => b.status === "ACTIVE");
  if (activeList.length === 0) {
    staffList.innerHTML = `<div style="padding:16px; text-align:center; color:#64748b;">All courts are currently free.</div>`;
    return;
  }
  staffList.innerHTML = activeList.map(b => `
    <div class="reg-row">
      <div><strong>${b.facilityName}</strong></div>
      <div>${b.hostName} (${b.hostSen})</div>
      <div>${b.slot}</div>
      <div><button class="btn btn-sm" style="background:#b91c1c;" onclick="handleCheckout('${b.docId}')">Force Free</button></div>
    </div>
  `).join("");
}

async function handleBookingSubmit() {
  const msg = document.getElementById("book-msg");
  msg.className = "msg-box";
  msg.textContent = "";

  const override = document.getElementById("demo-override").checked;
  if (isArenaClosedNow()) {
    msg.classList.add("msg-error");
    msg.textContent = "Blocked: Arena is currently closed.";
    return;
  }

  const sport = document.getElementById("book-sport").value;
  const facilityId = document.getElementById("book-facility").value;
  const slotLabel = document.getElementById("book-slot").value;
  const rawInvites = document.getElementById("book-invites").value;

  if (!sport) {
    msg.classList.add("msg-error");
    msg.textContent = "Please select a Sport.";
    return;
  }
  if (!facilityId) {
    msg.classList.add("msg-error");
    msg.textContent = "Please select a Facility.";
    return;
  }
  if (!slotLabel) {
    msg.classList.add("msg-error");
    msg.textContent = "Please select an available Time Slot.";
    return;
  }

  const facObj = FACILITIES.find(f => f.id === facilityId);

  const slotObj = SLOTS.find(s => s.label === slotLabel);
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  if (!override && slotObj && currentMinutes >= (slotObj.endHour * 60 + slotObj.endMin)) {
    msg.classList.add("msg-error");
    msg.textContent = `Blocked: ${slotLabel} has already passed.`;
    populateAvailableSlots();
    return;
  }

  const alreadyActive = todayBookings.some(b =>
    b.status === "ACTIVE" && (b.hostSen === currentUser.sen || (b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen))
  );
  if (alreadyActive) {
    msg.classList.add("msg-error");
    msg.textContent = `Blocked: Your SEN (${currentUser.sen}) already has an active 1-hr slot today.`;
    return;
  }

  const courtBusy = todayBookings.some(b => b.facilityId === facilityId && b.status === "ACTIVE");
  if (courtBusy) {
    msg.classList.add("msg-error");
    msg.textContent = `Blocked: ${facObj.name} is currently occupied.`;
    return;
  }

  const invitedSens = rawInvites
    .split(",")
    .map(s => s.trim().toUpperCase())
    .filter(s => s && s !== currentUser.sen);

  const loginTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  await addDoc(bookingsRef, {
    hostName: currentUser.name,
    hostSen: currentUser.sen,
    facilityId,
    facilityName: facObj.name,
    date: todayStr,
    slot: slotLabel,
    invitedSens,
    acceptedSquad: new Array(),
    declinedSens: new Array(),
    loginTime,
    logoutTime: "",
    status: "ACTIVE",
    createdAt: Date.now()
  });

  document.getElementById("book-invites").value = "";
  msg.classList.add("msg-success");
  msg.textContent = "Confirmed! Court status updated live & squad invites sent.";
  setTimeout(() => switchView("view-courts"), 900);
}

window.handleInviteResponse = async (docId, accept) => {
  const booking = todayBookings.find(b => b.docId === docId);
  if (!booking) return;

  if (accept) {
    const squadList = booking.acceptedSquad || new Array();
    const alreadyInGame = todayBookings.some(b =>
      b.status === "ACTIVE" && (b.hostSen === currentUser.sen || (b.acceptedSquad || new Array()).some(p => p.sen === currentUser.sen))
    );
    if (alreadyInGame) {
      alert(`Blocked: Your SEN (${currentUser.sen}) is already in another active session today.`);
      return;
    }
    squadList.push({ name: currentUser.name, sen: currentUser.sen });
    await updateDoc(doc(db, "arena_bookings_final", docId), { acceptedSquad: squadList });
  } else {
    const declinedList = booking.declinedSens || new Array();
    declinedList.push(currentUser.sen);
    await updateDoc(doc(db, "arena_bookings_final", docId), { declinedSens: declinedList });
  }
};

window.handleCheckout = async (docId) => {
  const logoutTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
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
    msg.textContent = "Invalid Staff PIN (Demo: 1234).";
  }
}

function lockStaffPanel() {
  document.getElementById("staff-pin-input").value = "";
  document.getElementById("staff-lock-box").classList.remove("hidden");
  document.getElementById("staff-panel-box").classList.add("hidden");
}

enterPortal();
