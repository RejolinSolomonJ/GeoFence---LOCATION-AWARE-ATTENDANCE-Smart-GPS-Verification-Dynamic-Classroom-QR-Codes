# LOCATION-AWARE STUDENT ATTENDANCE SYSTEM
### Smart GPS Verification + Faculty Dynamic Classroom QR Station (Slots A–D)
**College:** Saveetha School of Engineering  
**Department:** Department of Computer Science & Engineering  
**Campus Location:** Tower 16 (T16) - 10th Floor Room 08 (`T16-F10-R08`)  
**Technology Stack:** HTML5, CSS3, Vanilla JavaScript, Leaflet.js, OpenStreetMap, QRCode.js, Html5Qrcode, W3C Geolocation API, LocalStorage  

---

## 📌 Project Overview

This project implements a complete **Two-Tier Hybrid Geofenced Attendance System** featuring:
1. **Student Mobile Portal**: Real-time GPS verification against **Tower 16 (45-meter geofence)** + In-browser camera QR code scanner.
2. **Faculty / Admin Portal**: Multi-slot lecture management (**Slot A through Slot D**), daily dynamic QR code generation for classroom projectors, real-time live attendance rosters, and Excel/CSV export.

---

## 🌟 Architecture & Key Features

### 1. Dual Portal Login & 3-Person Automatic AI Face Recognition
- **Automatic 1-Tap AI Face Login**: Students do not need to manually select their name.
  * Tapping **"Scan Face to Login (Automatic AI Recognition)"** activates the front camera.
  * The system actively compares the sensed face against the **3 enrolled authorized students**:
    1. **`Rejolin Solomon`** (`21CS042`)
    2. **`Renjith`** (`21CS043`)
    3. **`Sivasankar`** (`21CS044`)
  * **Automatic Recognition:** When any of these 3 persons is sensed, the AI automatically identifies them, announces their identity (e.g. `Identified: Renjith (Match: 91%)`), and logs them in immediately!
  * **Intruder Rejection:** Any other face is strictly blocked with a **Red Alert HUD**, **Audio Rejection Buzzer**, and an **Access Denied: Unauthorized Face** security overlay.
- **Dedicated Face Enrollment Option**:
  * Each of the 3 students has an **"Add Face"** button to capture and save their live webcam snapshot and 16-point biometric feature vector directly into their slot.
- **Viva 1-Click Evaluation Chips**:
  * Includes 1-click test chips for examiners:
    * `Rejolin Solomon` (Auto-identifies & logs in)
    * `Renjith` (Auto-identifies & logs in)
    * `Sivasankar` (Auto-identifies & logs in)
    * `Other Face (Reject)` (Demonstrates intruder block & buzzer)
- **Faculty Admin Portal**: Login with Faculty ID (`FACULTY01`) and Password (`admin`).

### 2. Multi-Slot Lecture & Classroom Scheduling (Slots A – H)
Configured in `config.js` for Saveetha School of Engineering:
* **Slot A (08:30 AM – 09:30 AM):** Mobile Computing (`CS8601`) &bull; Classroom: **`T16-F10-R08`** (10th Floor, Room 08)
* **Slot B (09:30 AM – 10:30 AM):** Cloud Computing & DevOps (`CS8602`) &bull; Classroom: **`T16-F10-R12`** (10th Floor, Room 12)
* **Slot C (11:00 AM – 12:00 PM):** Artificial Intelligence & Data Science (`CS8603`) &bull; Classroom: **`T16-F09-R04`** (9th Floor, Room 04)
* **Slot D (01:30 PM – 02:30 PM):** IoT & Embedded Systems (`CS8604`) &bull; Classroom: **`T16-F08-R02`** (8th Floor, Room 02)
* **Slot E (02:30 PM – 03:30 PM):** Cybersecurity & Cryptography (`CS8605`) &bull; Classroom: **`T16-F07-R06`** (7th Floor, Room 06)
* **Slot F (03:30 PM – 04:30 PM):** Full Stack Web Technologies (`CS8606`) &bull; Classroom: **`T16-F06-R15`** (6th Floor, Room 15)
* **Slot G (08:30 AM – 10:30 AM):** Machine Learning & AI Research Lab (`CS8611`) &bull; Classroom: **`T16-F11-L01`** (11th Floor, Advanced Lab 01)
* **Slot H (11:00 AM – 12:30 PM):** Distributed Systems & Blockchain (`CS8612`) &bull; Classroom: **`T16-F05-SH01`** (5th Floor, Smart Seminar Hall 01)

### 3. Faculty Dynamic QR Station & Projector Mode
- Automatically generates a dynamic, high-contrast QR code for the selected lecture slot.
- **Dynamic Payload:** Includes college ID, date key, slot ID, classroom ID, and session security token (`SEC|YYYY-MM-DD|SLOT-A|T16-F10-R08|TOKEN`).
- **Projector Mode:** One-click full-screen display for classroom screens or blackboards.
- **Live Class Roster:** Displays students who marked attendance in real time.
- **Excel / CSV Export:** One-click download of attendance sheets for college records.

### 4. Student Two-Step Fraud-Proof Verification & Anti-Spoofing Guard
- **Step 1: Tower 16 Macro GPS Check + Anti-Mock Location Defense:**
  - **Anti-Mock Location Engine:** Detects and blocks Fake GPS apps, Developer Options mock providers, and synthetic emulator overrides.
    * *Zero-Jitter Filter:* Detects static identical float injections lacking natural GNSS atmospheric jitter.
    * *Synthetic Accuracy Anomaly Trap:* Rejects artificial sub-meter accuracy (< 1.2m) and zero-accuracy mocks.
    * *Teleportation Velocity Trap:* Flags sudden indoor coordinate leaps (> 35 m/s).
    * *Automated Driver Guard:* Blocks headless browser emulators (`navigator.webdriver`).
  - **3D Vertical Geofencing (Floor Verification):** Physical elevation and floor level must match the assigned classroom (e.g. 10th floor students are blocked from verifying 9th floor classes).
  - **Macro Geofence Boundary:** Browser Geolocation API checks that the student is physically within **45 meters** of Tower 16 (`13.02650, 80.01702`).
  - Outside or spoofing students are rejected immediately.
- **Step 2: Classroom QR Code Scan:**
  - Integrated HTML5 camera scanner scans the projector QR code.
  - Also includes an **Auto-Scan Demo Button** for quick viva demonstration!
- **Duplicate Prevention:** Prevents a student from marking attendance for the same slot more than once per day.

---

## 🔑 Login Credentials

| Role | Username / ID | Password | Access Details |
| :--- | :--- | :--- | :--- |
| **Student** | Any Name (e.g. `Siva Kumar`) | Roll Number (e.g. `21CS042`) | Student Attendance Dashboard |
| **Faculty Admin** | `FACULTY01` | `admin` | Faculty Control & QR Station |

---

## 🚀 How to Run on Windows (VS Code / Python)

> [!IMPORTANT]
> The browser **Geolocation API requires a secure context (`http://localhost`)** to access real GPS. Run using one of the local server options below.

### Method 1: VS Code Live Server (Recommended)
1. Open the project folder `location-aware-attendance` in VS Code.
2. Right-click `index.html` $\rightarrow$ **"Open with Live Server"**.
3. Opens at `http://127.0.0.1:5500/index.html`.

### Method 2: Python HTTP Server
```powershell
cd "c:\Users\SIVA\Documents\MOBILE COMPUTING CAPSTONE\location-aware-attendance"
python -m http.server 8000
```
Open `http://localhost:8000` in Google Chrome or Edge.

---

## 🧪 Step-by-Step Viva Demo Walkthrough

### 1. Faculty View (Projector Side)
1. Open the website, click the **Faculty Admin** tab.
2. Log in with `FACULTY01` / `admin`.
3. Select **Slot A** (Mobile Computing &bull; `T16-F10-R08`).
4. Notice the high-contrast QR code generated on the screen.
5. Click **Projector Mode** to display the QR full-screen on the classroom screen.

### 2. Student View (Attendance Marking)
1. In another browser tab (or incognito window), open the website.
2. Under **Student Portal**, log in with `Siva Kumar` and `21CS042`.
3. Select **Slot A** (Assigned Room: `T16-F10-R08`).
4. Click **1. Verify Tower 16 GPS**:
   * Browser acquires coordinates (`13.02650, 80.01702`).
   * Distance shows $\le 45\text{m}$.
   * Status changes to 🟢 **GPS VERIFIED**.
   * Button **2. Scan Classroom QR Code** unlocks!
5. Scan the QR code:
   * **Option A (Camera):** Click **2. Scan Classroom QR Code** and point your laptop/phone webcam at the faculty tab's QR code.
   * **Option B (Instant Demo):** Click **Auto-Scan Projector QR (Demo)**.
6. **Result:** Success notification appears! Record is saved in the student's log and shows immediately in the Faculty's Live Class Roster table!
7. Try marking attendance again: Duplicate attendance is blocked.
8. Switch back to the Faculty tab: Click **Export Excel/CSV** to download the class attendance sheet.

---

## 🎓 Mobile Computing Viva Q&A

### Q1: Why combine GPS Geofencing with Dynamic QR Codes?
**Answer:**
GPS alone cannot distinguish indoor elevation (floors 1 through 10 in Tower 16 share identical coordinates). QR codes alone are vulnerable to buddy punching (a student could photograph the QR code and send it to an absent friend). 
By combining **Tower 16 GPS ($\le 45\text{m}$)** with a **Dynamic Daily Lecture QR Code**, both vulnerabilities are eliminated: the friend outside campus is blocked by GPS, and the student on the ground floor cannot scan without being physically present in the classroom.

### Q2: What formula calculates the real-time distance from Tower 16?
**Answer:**
The **Haversine Formula**:
$$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
where $R = 6,371,000\text{ m}$ (mean Earth radius), and $\phi, \lambda$ are latitude and longitude in radians.

---

## 📁 File Structure

```text
location-aware-attendance/
│
├── index.html        # Dual UI: Student Portal + Faculty Admin Portal
├── style.css         # Modern styling: slots grid, QR station, projector mode, scanner
├── script.js         # Core engine: Haversine, GPS, QRCode.js, Html5Qrcode, LocalStorage
├── config.js         # Saveetha Tower 16 coordinates, slots A-D, faculty credentials
└── README.md         # Complete documentation, demo guide & viva questions
```
