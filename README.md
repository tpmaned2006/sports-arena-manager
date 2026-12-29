# 🏸 ArenaSync — College Sports Complex Management & Live Slot Portal

A real-time web application built to replace the physical paper register at our college/hostel sports complex and eliminate wasted trips when courts or grounds are full.

## 🎯 Problem Solved
Previously, students had to change into sportswear and non-marking shoes and walk to the sports complex only to discover that all 4 badminton courts, the cricket ground, or the table tennis tables were occupied—or run into disputes over who claimed a court first. **ArenaSync** lets students check live court availability from their hostel/campus, reserve a 1-hour same-day slot, invite friends, and log entry/exit times digitally.

## ✨ Key Features & Business Rules
- **Unique SEN + Password Authentication:** Students register once with their Name, unique SEN (Student Enrollment Number), and password—preventing anyone from booking extra courts using a friend's SEN.
- **Live Court & Ground Status:** Real-time cards for **Badminton Courts 1–4**, **Main Cricket Ground**, and **Table Tennis Tables 1–2**, displaying live `Available`, `Reserved`, or `Occupied` status along with current player capacity.
- **Strict Arena Timings & Monday Holiday Lock:** Supports 1-hour slots during morning (`6:00 AM – 8:30 AM`) and evening (`3:30 PM – 8:30 PM`) sessions, and automatically locks bookings on **Mondays** (weekly holiday).
- **Same-Day Fair Booking & Anti-Hoarding:** Locks reservations strictly to today's date (preventing unfair advance hoarding) and restricts each SEN to **one active 1-hour session** at a time.
- **Squad Invites (Accept / Decline):** Hosts can invite friends by SEN; invited players log in with their own account to accept and join the court squad.
- **10-Minute No-Show Grace Period:** Reserved slots automatically expire and release the court back to `Available` if the host does not check in at the arena within 10 minutes.
- **Digital Entry/Exit Register & Staff Override:** Replaces the physical logbook with timestamped check-in/log-out records, plus a PIN-protected (`1234`) Staff Override view for complex attendants.

## 🛠️ Tech Stack & Architecture
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules) — multi-view interface separated cleanly into `index.html` (UI/layout) and `app.js` (business logic & state).
- **Real-Time Cloud Database:** Firebase Firestore (`onSnapshot` real-time listeners so court updates sync instantly across all devices).
- **Hosting:** GitHub Pages.

## 🚀 How to Run & Test
1. Open the **Live Project URL** on GitHub Pages (or serve `index.html` via a local web server such as VS Code Live Server, since ES6 modules require HTTP/HTTPS).
2. Click **Register SEN** to create a student account, explore live court availability, and reserve a 1-hour slot.
3. Open an Incognito window with a second registered SEN to test **Squad Invites** and real-time court status updates.
