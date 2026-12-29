# 🏟️ ArenaSync — Amity University Bengaluru Sports Complex Portal

A real-time web application built to replace the physical paper register at the **Amity University Bengaluru Sports Complex** and eliminate wasted trips when courts or grounds are full.

## 🎯 Problem Solved
Students often walk to the sports complex only to find all courts occupied—or run into disputes over slot timing and manual register entries. **ArenaSync** lets students check live court availability from anywhere on campus, book a 1-hour same-day slot, join open squads, invite friends, and log entry/exit times digitally.

## ✨ Key Features & Business Rules
- **Institutional SEN + Password Authentication:** Students register once with their Full Name, unique college SEN (`A8...`, 12–14 characters), and password—preventing duplicate accounts or SEN spoofing.
- **Smart Live Status Across All 6 Sports (13 Facilities):** Dedicated sections for **Badminton (4 courts)**, **Table Tennis (2 tables)**, **Tennis (2 courts)**, **Squash (2 courts)**, **Cricket Nets (2 nets)**, and **Main Cricket Ground (1 ground)** displaying real-time `Available`, `Open to Join` (with live remaining spot count and 1-click **Join Squad**), `Full`, and `Closed` badges.
- **Operating Hours & Past-Slot Protection:** Enforces complex hours (`6:00 AM – 8:30 AM` & `3:30 PM – 8:30 PM`, closed Mondays), automatically disables past time slots based on the live clock, and includes a **Demo Hours Override** toggle for off-hours evaluation.
- **Fair Anti-Hoarding & Multi-Sport Play:** Prevents students from booking overlapping sessions in the same time slot or hogging the **same sport twice in one day**, while allowing them to book **different sports in different time slots**.
- **Verified Squad Invites (Accept / Decline):** Hosts can invite friends by SEN; invited players log in with their own password-protected account to accept and join the court squad.
- **Digital Entry/Exit Register & Staff Desk:** Replaces the physical logbook with timestamped check-in/log-out records, plus a PIN-protected (`1234`) **Staff Desk** for caretakers to free up courts if players leave early or forget to log out.

## 🛠️ Tech Stack & Architecture
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules) — separated cleanly into `index.html` (responsive styling & collapsible left navigation) and `app.js` (dynamic rendering, validation rules & real-time state).
- **Real-Time Cloud Database:** Firebase Firestore (`onSnapshot` real-time listeners so court updates sync instantly across all devices).
- **Hosting:** GitHub Pages.

## 🚀 How to Run & Test
1. Open the **Live Project URL** on GitHub Pages.
2. Click **Register** to create a student account using a valid `A8...` SEN format (e.g., `A866132524022`).
3. If testing outside complex operating hours, check **Demo Hours Override** at the top to unlock facilities and book a 1-hour slot.
4. Open an Incognito window with a second registered SEN to test **Open to Join** squads, **Squad Invites**, and real-time court status updates.
