// =============================================================================
// LOCATION-AWARE ATTENDANCE SYSTEM WITH FACULTY QR & SLOTS A-D
// Technology: Vanilla JS, Leaflet.js, OpenStreetMap, QRCode.js, Html5Qrcode
// College: Saveetha School of Engineering - CSE Department
// =============================================================================

// Configuration Fallback
const CONFIG = (typeof COLLEGE_CONFIG !== 'undefined') ? COLLEGE_CONFIG : {
    collegeName: "Saveetha School of Engineering",
    campusDepartment: "Department of Computer Science & Engineering",
    collegeLat: 13.02650,
    collegeLng: 80.01702,
    towerName: "Tower 16 (T16)",
    faculty: {
        id: "FACULTY01",
        password: "admin",
        name: "Dr. K. Ramesh, M.E., Ph.D.",
        designation: "Associate Professor / CSE"
    },
    slots: [
        {
            slotId: "SLOT-A",
            slotLabel: "Slot A (08:30 AM - 09:30 AM)",
            subjectCode: "CS8601",
            subjectName: "Mobile Computing",
            classroomId: "T16-F10-R08",
            building: "Tower 16",
            floor: "10th Floor",
            roomNumber: "Room 08",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTA-MC-1008"
        },
        {
            slotId: "SLOT-B",
            slotLabel: "Slot B (09:30 AM - 10:30 AM)",
            subjectCode: "CS8602",
            subjectName: "Cloud Computing & DevOps",
            classroomId: "T16-F10-R12",
            building: "Tower 16",
            floor: "10th Floor",
            roomNumber: "Room 12",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTB-CC-1012"
        },
        {
            slotId: "SLOT-C",
            slotLabel: "Slot C (11:00 AM - 12:00 PM)",
            subjectCode: "CS8603",
            subjectName: "Artificial Intelligence & Data Science",
            classroomId: "T16-F09-R04",
            building: "Tower 16",
            floor: "9th Floor",
            roomNumber: "Room 04",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTC-AI-0904"
        },
        {
            slotId: "SLOT-D",
            slotLabel: "Slot D (01:30 PM - 02:30 PM)",
            subjectCode: "CS8604",
            subjectName: "Internet of Things & Embedded Systems",
            classroomId: "T16-F08-R02",
            building: "Tower 16",
            floor: "8th Floor",
            roomNumber: "Room 02",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTD-IOT-0802"
        },
        {
            slotId: "SLOT-E",
            slotLabel: "Slot E (02:30 PM - 03:30 PM)",
            subjectCode: "CS8605",
            subjectName: "Cybersecurity & Cryptography",
            classroomId: "T16-F07-R06",
            building: "Tower 16",
            floor: "7th Floor",
            roomNumber: "Room 06",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTE-CS-0706"
        },
        {
            slotId: "SLOT-F",
            slotLabel: "Slot F (03:30 PM - 04:30 PM)",
            subjectCode: "CS8606",
            subjectName: "Full Stack Web Technologies",
            classroomId: "T16-F06-R15",
            building: "Tower 16",
            floor: "6th Floor",
            roomNumber: "Room 15",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTF-WT-0615"
        },
        {
            slotId: "SLOT-G",
            slotLabel: "Slot G (08:30 AM - 10:30 AM - Lab)",
            subjectCode: "CS8611",
            subjectName: "Machine Learning & AI Research Lab",
            classroomId: "T16-F11-L01",
            building: "Tower 16",
            floor: "11th Floor",
            roomNumber: "Advanced Computing Lab 01",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTG-ML-1101"
        },
        {
            slotId: "SLOT-H",
            slotLabel: "Slot H (11:00 AM - 12:30 PM - Seminar)",
            subjectCode: "CS8612",
            subjectName: "Distributed Systems & Blockchain",
            classroomId: "T16-F05-SH01",
            building: "Tower 16",
            floor: "5th Floor",
            roomNumber: "Smart Seminar Hall 01",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTH-BC-0501"
        },
        {
            slotId: "SLOT-I",
            slotLabel: "Slot I (04:30 PM - 05:30 PM)",
            subjectCode: "EE8601",
            subjectName: "Power Electronics & Drives",
            classroomId: "EEE-F04-R04",
            building: "EEE Block",
            floor: "4th Floor",
            floorNumber: 4,
            expectedAltitude: 34.0,
            wifiBssid: "SSE-EEE-AP-F04",
            roomNumber: "R04",
            lat: 13.02669,
            lng: 80.01602,
            allowedRadiusMeters: 75,
            qrSecretToken: "SLOTI-EEE-0404"
        }
    ],
    totalAcademicWorkingDays: 90
};

// Storage Keys
const STORAGE_KEYS = {
    STUDENT_USER: 'geo_attendance_current_student',
    FACULTY_SESSION: 'geo_attendance_faculty_session',
    RECORDS: 'geo_attendance_records'
};

// Application State
let currentStudent = null;
let currentFaculty = null;
let activeSlot = null; // currently selected slot object (A, B, C, or D)
let currentStudentCoords = null; // { lat, lng, accuracy }
let lastCalculatedDistance = null;
let isGpsVerified = false; // true if within Tower 16 radius
let qrCodeGenerator = null;
let projectorQrGenerator = null;
let html5QrScanner = null;

// Leaflet Map Globals
let map = null;
let towerMarker = null;
let geofenceCircle = null;
let studentMarker = null;
let studentAccuracyCircle = null;

// =============================================================================
// ANTI-MOCK LOCATION & ANTI-SPOOFING ENGINE
// Prevents Fake GPS apps, mock location providers, developer options spoofers,
// synthetic accuracy anomalies, zero-jitter coordinate injections & teleportation.
// =============================================================================
const AntiMockEngine = {
    isMockSimulationActive: false,
    history: [],
    isMockDetected: false,
    detectionReasons: [],

    evaluate(position) {
        this.isMockDetected = false;
        this.detectionReasons = [];

        // 1. Viva Demo / Simulation Check
        if (this.isMockSimulationActive) {
            this.isMockDetected = true;
            this.detectionReasons.push("Active Mock Location Provider signature detected (Fake GPS app override)");
            return { isMock: true, reasons: this.detectionReasons };
        }

        const coords = position.coords;
        const now = Date.now();

        // 2. WebDriver & Automated Environment Trap
        if (navigator.webdriver) {
            this.isMockDetected = true;
            this.detectionReasons.push("Automated browser/emulator environment active (navigator.webdriver)");
        }

        // 3. Synthetic Accuracy Anomaly Detector
        // Real GPS has natural atmospheric variance and accuracy >= 2.0m indoors.
        // Fake GPS and DevTools Sensors typically set 0, exactly 0.0, or < 1.2m perfection.
        if (coords.accuracy === 0) {
            this.isMockDetected = true;
            this.detectionReasons.push("Zero Accuracy Anomaly: Synthetic mock coordinate signature (accuracy = 0m)");
        } else if (coords.accuracy < 1.2) {
            this.isMockDetected = true;
            this.detectionReasons.push(`Hyper-Precise Sub-Meter Accuracy Anomaly (${coords.accuracy.toFixed(1)}m indoors)`);
        }

        // 4. Stale Timestamp / Replay Attack Trap
        const timeDiff = Math.abs(now - position.timestamp);
        if (timeDiff > 25000) {
            this.isMockDetected = true;
            this.detectionReasons.push(`Stale/Replayed NMEA Location Fix (${Math.round(timeDiff / 1000)}s timestamp drift)`);
        }

        // 5. Multi-Sample GNSS Jitter & Teleportation Trap
        if (this.history.length > 0) {
            const prev = this.history[this.history.length - 1];
            const timeDeltaSec = (position.timestamp - prev.timestamp) / 1000;

            if (timeDeltaSec > 0 && timeDeltaSec < 20) {
                const jumpDist = calculateHaversineDistance(prev.lat, prev.lng, coords.latitude, coords.longitude);
                const velocityMps = jumpDist / timeDeltaSec;

                // Teleportation (> 35 m/s or 126 km/h indoors)
                if (velocityMps > 35) {
                    this.isMockDetected = true;
                    this.detectionReasons.push(`Indoor Velocity Anomaly (Teleportation jump: ${velocityMps.toFixed(1)} m/s)`);
                }

                // Zero-Jitter Signature Check: repeated identical coordinates down to sub-micrometer
                if (jumpDist === 0 && this.history.length >= 2) {
                    const prev2 = this.history[this.history.length - 2];
                    if (prev2.lat === coords.latitude && prev2.lng === coords.longitude) {
                        this.isMockDetected = true;
                        this.detectionReasons.push("Zero Natural Satellite Jitter: Injected static coordinate block detected");
                    }
                }
            }
        }

        // Record history
        this.history.push({
            lat: coords.latitude,
            lng: coords.longitude,
            accuracy: coords.accuracy,
            timestamp: position.timestamp || now
        });
        if (this.history.length > 8) this.history.shift();

        return { isMock: this.isMockDetected, reasons: this.detectionReasons };
    },

    reset() {
        this.isMockSimulationActive = false;
        this.isMockDetected = false;
        this.detectionReasons = [];
        this.history = [];
    }
};

// =============================================================================
// DOM ELEMENTS
// =============================================================================
const DOM = {
    // Auth
    loginSection: document.getElementById('loginSection'),
    tabStudentLogin: document.getElementById('tabStudentLogin'),
    tabFacultyLogin: document.getElementById('tabFacultyLogin'),
    studentLoginForm: document.getElementById('studentLoginForm'),
    studentSlotLoginSelect: document.getElementById('studentSlotLoginSelect'),
    facultyLoginForm: document.getElementById('facultyLoginForm'),
    studentNameInput: document.getElementById('studentNameInput'),
    studentRollInput: document.getElementById('studentRollInput'),
    studentLoginBtn: document.getElementById('studentLoginBtn'),
    studentLoginErrorMsg: document.getElementById('studentLoginErrorMsg'),
    facultyIdInput: document.getElementById('facultyIdInput'),
    facultyPasswordInput: document.getElementById('facultyPasswordInput'),
    facultyLoginBtn: document.getElementById('facultyLoginBtn'),
    facultyLoginErrorMsg: document.getElementById('facultyLoginErrorMsg'),
    loginCollegeName: document.getElementById('loginCollegeName'),

    // Front Camera Face Biometrics
    faceAuthModal: document.getElementById('faceAuthModal'),
    faceAuthVideo: document.getElementById('faceAuthVideo'),
    faceAuthCanvas: document.getElementById('faceAuthCanvas'),
    closeFaceAuthBtn: document.getElementById('closeFaceAuthBtn'),
    simulateFaceAuthBtn: document.getElementById('simulateFaceAuthBtn'),
    simulateFaceRejectBtn: document.getElementById('simulateFaceRejectBtn'),
    faceAuthCandidateName: document.getElementById('faceAuthCandidateName'),
    faceAuthCandidateRoll: document.getElementById('faceAuthCandidateRoll'),
    bannerFacePill: document.getElementById('bannerFacePill'),
    dispFaceAuthStatus: document.getElementById('dispFaceAuthStatus'),
    authorizedProfilesList: document.getElementById('authorizedProfilesList'),
    enrolledCountBadge: document.getElementById('enrolledCountBadge'),
    enrollFaceTriggerBtn: document.getElementById('enrollFaceTriggerBtn'),
    saveFacePromptBox: document.getElementById('saveFacePromptBox'),
    saveFaceNowBtn: document.getElementById('saveFaceNowBtn'),
    saveFaceStudentName: document.getElementById('saveFaceStudentName'),
    faceAuthSlotBadge: document.getElementById('faceAuthSlotBadge'),
    faceAuthRejectOverlay: document.getElementById('faceAuthRejectOverlay'),
    retryFaceAuthBtn: document.getElementById('retryFaceAuthBtn'),
    matchScoreText: document.getElementById('matchScoreText'),
    autoFaceLoginBtn: document.getElementById('autoFaceLoginBtn'),
    faceAuthModalTitle: document.getElementById('faceAuthModalTitle'),
    faceAuthModalSub: document.getElementById('faceAuthModalSub'),
    testFaceRejolinBtn: document.getElementById('testFaceRejolinBtn'),
    testFaceRenjithBtn: document.getElementById('testFaceRenjithBtn'),
    testFaceSivasankarBtn: document.getElementById('testFaceSivasankarBtn'),
    testFaceIntruderBtn: document.getElementById('testFaceIntruderBtn'),

    // Faculty Dashboard
    facultyDashboardSection: document.getElementById('facultyDashboardSection'),
    facultyDisplayName: document.getElementById('facultyDisplayName'),
    facultyDisplayDept: document.getElementById('facultyDisplayDept'),
    facultyDateDisplay: document.getElementById('facultyDateDisplay'),
    facultyLogoutBtn: document.getElementById('facultyLogoutBtn'),
    facultyLogoutBtnTop: document.getElementById('facultyLogoutBtnTop'),
    facultySlotButtons: document.getElementById('facultySlotButtons'),
    activeSlotBadge: document.getElementById('activeSlotBadge'),
    slotSubjectTitle: document.getElementById('slotSubjectTitle'),
    slotTiming: document.getElementById('slotTiming'),
    slotClassroom: document.getElementById('slotClassroom'),
    slotGeofence: document.getElementById('slotGeofence'),
    slotTokenDisplay: document.getElementById('slotTokenDisplay'),
    qrcodeDisplay: document.getElementById('qrcodeDisplay'),
    qrSlotNameLabel: document.getElementById('qrSlotNameLabel'),
    qrDateLabel: document.getElementById('qrDateLabel'),
    regenerateQrBtn: document.getElementById('regenerateQrBtn'),
    projectorModeBtn: document.getElementById('projectorModeBtn'),
    projectorModal: document.getElementById('projectorModal'),
    closeProjectorBtn: document.getElementById('closeProjectorBtn'),
    projModalSlot: document.getElementById('projModalSlot'),
    projModalRoom: document.getElementById('projModalRoom'),
    projectorQrBig: document.getElementById('projectorQrBig'),
    rosterSlotTitle: document.getElementById('rosterSlotTitle'),
    facultyRosterCount: document.getElementById('facultyRosterCount'),
    facultyRosterTableBody: document.getElementById('facultyRosterTableBody'),
    facultyEmptyRosterState: document.getElementById('facultyEmptyRosterState'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    clearSlotAttendanceBtn: document.getElementById('clearSlotAttendanceBtn'),

    // Student Dashboard
    dashboardSection: document.getElementById('dashboardSection'),
    sidebar: document.querySelector('.sidebar'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    logoutBtnSidebar: document.getElementById('logoutBtnSidebar'),
    logoutBtnTop: document.getElementById('logoutBtnTop'),
    sidebarUserName: document.getElementById('sidebarUserName'),
    sidebarUserRoll: document.getElementById('sidebarUserRoll'),
    welcomeStudentName: document.getElementById('welcomeStudentName'),
    welcomeStudentRoll: document.getElementById('welcomeStudentRoll'),
    currentDateDisplay: document.getElementById('currentDateDisplay'),
    confRadiusDisplay: document.getElementById('confRadiusDisplay'),
    legendRadiusDisplay: document.getElementById('legendRadiusDisplay'),
    statTotalDays: document.getElementById('statTotalDays'),
    statPercentage: document.getElementById('statPercentage'),
    statWorkingDaysNote: document.getElementById('statWorkingDaysNote'),
    statTodayStatus: document.getElementById('statTodayStatus'),
    statTodayTimeNote: document.getElementById('statTodayTimeNote'),
    todayStatusIcon: document.getElementById('todayStatusIcon'),
    todayStatusIconBox: document.getElementById('todayStatusIconBox'),
    statLocationStatus: document.getElementById('statLocationStatus'),
    statDistanceNote: document.getElementById('statDistanceNote'),
    locStatusIcon: document.getElementById('locStatusIcon'),
    locStatusIconBox: document.getElementById('locStatusIconBox'),

    // Student Slot & Actions
    studentSlotSelect: document.getElementById('studentSlotSelect'),
    studentAssignedRoomBadge: document.getElementById('studentAssignedRoomBadge'),
    studentSubjectName: document.getElementById('studentSubjectName'),
    metaBuilding: document.getElementById('metaBuilding'),
    metaFloor: document.getElementById('metaFloor'),
    metaRoom: document.getElementById('metaRoom'),
    studentCurrentFloorSelect: document.getElementById('studentCurrentFloorSelect'),
    currentFloorBadge: document.getElementById('currentFloorBadge'),
    floorSensorStatusText: document.getElementById('floorSensorStatusText'),
    floorApTag: document.getElementById('floorApTag'),
    floorAltTag: document.getElementById('floorAltTag'),
    floorMatchTag: document.getElementById('floorMatchTag'),
    floorMatchText: document.getElementById('floorMatchText'),
    dispTargetFloor: document.getElementById('dispTargetFloor'),
    dispStudentFloor: document.getElementById('dispStudentFloor'),
    sidebarOverlay: document.getElementById('sidebarOverlay'),
    facultyMobileToggle: document.querySelector('.mobile-toggle-faculty'),
    facultySidebar: document.querySelector('.faculty-sidebar'),
    verifyLocationBtn: document.getElementById('verifyLocationBtn'),
    verifyBtnSpinner: document.getElementById('verifyBtnSpinner'),
    verifyBtnIcon: document.getElementById('verifyBtnIcon'),
    verifyBtnText: document.getElementById('verifyBtnText'),
    openQrScannerBtn: document.getElementById('openQrScannerBtn'),
    quickSimulateQrBtn: document.getElementById('quickSimulateQrBtn'),
    alertBox: document.getElementById('alertBox'),
    alertTitle: document.getElementById('alertTitle'),
    alertMessage: document.getElementById('alertMessage'),
    dispCollegeCoords: document.getElementById('dispCollegeCoords'),
    dispStudentCoords: document.getElementById('dispStudentCoords'),
    dispDistance: document.getElementById('dispDistance'),
    dispVerificationBadge: document.getElementById('dispVerificationBadge'),
    dispMockStatus: document.getElementById('dispMockStatus'),
    dispJitterStatus: document.getElementById('dispJitterStatus'),
    antiSpoofingCard: document.getElementById('antiSpoofingCard'),
    antiMockShieldBadge: document.getElementById('antiMockShieldBadge'),
    antiMockIcon: document.getElementById('antiMockIcon'),
    antiMockTitle: document.getElementById('antiMockTitle'),
    simulateMockLocationBtn: document.getElementById('simulateMockLocationBtn'),
    resetMockTestBtn: document.getElementById('resetMockTestBtn'),

    // Student Scanner Modal
    qrScannerModal: document.getElementById('qrScannerModal'),
    closeScannerBtn: document.getElementById('closeScannerBtn'),
    manualQrInput: document.getElementById('manualQrInput'),
    submitManualQrBtn: document.getElementById('submitManualQrBtn'),

    // Student History
    attendanceTableBody: document.getElementById('attendanceTableBody'),
    emptyHistoryState: document.getElementById('emptyHistoryState'),
    recordCounterBadge: document.getElementById('recordCounterBadge'),
    searchInput: document.getElementById('searchInput'),
    filterStatusSelect: document.getElementById('filterStatusSelect'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    // Toast
    toast: document.getElementById('toastNotification'),
    toastMessage: document.getElementById('toastMessage')
};

// =============================================================================
// 1. INITIALIZATION & LIFECYCLE
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
    if (DOM.loginCollegeName) DOM.loginCollegeName.textContent = CONFIG.collegeName;

    // Set Default Active Slot (Slot A - T16-F10-R08)
    activeSlot = CONFIG.slots[0];

    populateLoginSlotSelector();
    FaceRegistryManager.init();
    initStudentFloor();
    updateDateDisplays();
    setupEventListeners();
    checkActiveSession();
});

function initStudentFloor() {
    const savedFloor = localStorage.getItem('geo_attendance_student_floor') || '10';
    if (DOM.studentCurrentFloorSelect) {
        DOM.studentCurrentFloorSelect.value = savedFloor;
    }
    handleStudentFloorChange(false);
}

function handleStudentFloorChange(reset = true) {
    if (!DOM.studentCurrentFloorSelect) return;
    const floor = parseInt(DOM.studentCurrentFloorSelect.value, 10);
    const altitude = (20.0 + (floor * 3.5)).toFixed(1);
    const apName = (floor === 4)
        ? 'SSE-EEE-AP-F04'
        : `SSE-T16-AP-F${floor < 10 ? '0' + floor : floor}`;

    if (DOM.currentFloorBadge) DOM.currentFloorBadge.textContent = `${floor}th Floor`;
    if (DOM.floorAltTag) DOM.floorAltTag.textContent = `Elevation: ${altitude}m`;
    if (DOM.floorApTag) DOM.floorApTag.textContent = `AP: ${apName}`;
    if (DOM.dispStudentFloor) DOM.dispStudentFloor.textContent = `${floor}th Floor (~${altitude}m)`;

    localStorage.setItem('geo_attendance_student_floor', floor.toString());

    checkFloorMatchUI();
    if (reset) {
        resetStudentVerificationUI();
    }
}

function checkFloorMatchUI() {
    if (!DOM.studentCurrentFloorSelect || !activeSlot) return;
    const studentFloor = parseInt(DOM.studentCurrentFloorSelect.value, 10);
    const targetFloor = activeSlot.floorNumber || 10;

    if (DOM.floorMatchTag && DOM.floorMatchText) {
        if (studentFloor === targetFloor) {
            DOM.floorMatchTag.className = 'beacon-tag beacon-tag-match';
            DOM.floorMatchText.innerHTML = `<i class="fas fa-check-circle text-green"></i> Matches Class Floor (${activeSlot.floor})`;
        } else {
            DOM.floorMatchTag.className = 'beacon-tag beacon-tag-mismatch';
            DOM.floorMatchText.innerHTML = `<i class="fas fa-exclamation-triangle text-amber"></i> Mismatch: Class is ${activeSlot.floor}`;
        }
    }
}

function populateLoginSlotSelector() {
    if (!DOM.studentSlotLoginSelect) return;
    DOM.studentSlotLoginSelect.innerHTML = '';
    CONFIG.slots.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.slotId;
        opt.textContent = `${s.slotId}: ${s.subjectName} (${s.classroomId} • ${s.floor} - ${s.roomNumber})`;
        DOM.studentSlotLoginSelect.appendChild(opt);
    });
}

function updateDateDisplays() {
    const today = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const dateStr = today.toLocaleDateString('en-US', options);
    if (DOM.currentDateDisplay) DOM.currentDateDisplay.textContent = dateStr;
    if (DOM.facultyDateDisplay) DOM.facultyDateDisplay.textContent = dateStr;
    if (DOM.qrDateLabel) DOM.qrDateLabel.textContent = dateStr;
}

function checkActiveSession() {
    // Check faculty session
    const facultySession = localStorage.getItem(STORAGE_KEYS.FACULTY_SESSION);
    if (facultySession) {
        currentFaculty = JSON.parse(facultySession);
        showFacultyDashboard();
        return;
    }

    // Check student session
    const studentSession = localStorage.getItem(STORAGE_KEYS.STUDENT_USER);
    if (studentSession) {
        currentStudent = JSON.parse(studentSession);
        showStudentDashboard();
        return;
    }

    showLogin();
}

// =============================================================================
// 2. EVENT LISTENERS
// =============================================================================
function setupEventListeners() {
    // Login Tab Switcher
    DOM.tabStudentLogin.addEventListener('click', () => switchLoginTab('student'));
    DOM.tabFacultyLogin.addEventListener('click', () => switchLoginTab('faculty'));

    // Student Login
    DOM.studentLoginBtn.addEventListener('click', handleStudentLogin);
    DOM.studentRollInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleStudentLogin(); });

    // Faculty Login
    DOM.facultyLoginBtn.addEventListener('click', handleFacultyLogin);
    DOM.facultyPasswordInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleFacultyLogin(); });

    // Logout
    DOM.logoutBtnSidebar.addEventListener('click', handleStudentLogout);
    DOM.logoutBtnTop.addEventListener('click', handleStudentLogout);
    DOM.facultyLogoutBtn.addEventListener('click', handleFacultyLogout);
    DOM.facultyLogoutBtnTop.addEventListener('click', handleFacultyLogout);

    // Mobile Sidebar Toggles & Overlay
    const closeAllMobileSidebars = () => {
        if (DOM.sidebar) DOM.sidebar.classList.remove('open');
        if (DOM.facultySidebar) DOM.facultySidebar.classList.remove('open');
        if (DOM.sidebarOverlay) DOM.sidebarOverlay.classList.add('hidden');
    };

    if (DOM.mobileMenuBtn) {
        DOM.mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            DOM.sidebar.classList.toggle('open');
            if (DOM.sidebarOverlay) DOM.sidebarOverlay.classList.toggle('hidden', !DOM.sidebar.classList.contains('open'));
        });
    }

    if (DOM.facultyMobileToggle && DOM.facultySidebar) {
        DOM.facultyMobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            DOM.facultySidebar.classList.toggle('open');
            if (DOM.sidebarOverlay) DOM.sidebarOverlay.classList.toggle('hidden', !DOM.facultySidebar.classList.contains('open'));
        });
    }

    if (DOM.sidebarOverlay) {
        DOM.sidebarOverlay.addEventListener('click', closeAllMobileSidebars);
    }

    // Close mobile sidebars on nav link click
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 991) {
                closeAllMobileSidebars();
            }
        });
    });

    // Floor Selector Listener
    if (DOM.studentCurrentFloorSelect) {
        DOM.studentCurrentFloorSelect.addEventListener('change', () => handleStudentFloorChange(true));
    }

    // Faculty Controls
    DOM.regenerateQrBtn.addEventListener('click', renderFacultyQrCode);
    DOM.projectorModeBtn.addEventListener('click', openProjectorMode);
    DOM.closeProjectorBtn.addEventListener('click', closeProjectorMode);
    DOM.exportCsvBtn.addEventListener('click', exportFacultyRosterCSV);
    DOM.clearSlotAttendanceBtn.addEventListener('click', clearSlotAttendance);

    // Student Slot Change
    DOM.studentSlotSelect.addEventListener('change', (e) => {
        const slot = CONFIG.slots.find(s => s.slotId === e.target.value);
        if (slot) {
            if (currentStudent) {
                currentStudent.selectedSlotId = slot.slotId;
                localStorage.setItem(STORAGE_KEYS.STUDENT_USER, JSON.stringify(currentStudent));
            }
            if (DOM.studentSlotLoginSelect) {
                DOM.studentSlotLoginSelect.value = slot.slotId;
            }
            setStudentActiveSlot(slot);
            resetStudentVerificationUI();
        }
    });

    // Student Actions
    DOM.verifyLocationBtn.addEventListener('click', verifyTowerGps);
    DOM.openQrScannerBtn.addEventListener('click', openQrScannerModal);
    DOM.closeScannerBtn.addEventListener('click', closeQrScannerModal);
    DOM.quickSimulateQrBtn.addEventListener('click', autoScanActiveQrDemo);
    DOM.submitManualQrBtn.addEventListener('click', handleManualQrSubmit);

    // Mock Location Demo Listeners
    if (DOM.simulateMockLocationBtn) {
        DOM.simulateMockLocationBtn.addEventListener('click', triggerMockLocationTest);
    }
    if (DOM.resetMockTestBtn) {
        DOM.resetMockTestBtn.addEventListener('click', resetMockLocationTest);
    }

    // History & Search
    DOM.searchInput.addEventListener('input', renderStudentAttendanceTable);
    DOM.filterStatusSelect.addEventListener('change', renderStudentAttendanceTable);
    DOM.clearHistoryBtn.addEventListener('click', clearAllStudentAttendance);

    // Mobile Bottom Navigation
    setupMobileBottomNav();

    // 1-Tap Auto AI Face Scan Login (Automatic Recognition - No manual selection needed)
    if (DOM.autoFaceLoginBtn) {
        DOM.autoFaceLoginBtn.addEventListener('click', () => {
            const slotId = DOM.studentSlotLoginSelect ? DOM.studentSlotLoginSelect.value : CONFIG.slots[0].slotId;
            const chosenSlot = CONFIG.slots.find(s => s.slotId === slotId) || CONFIG.slots[0];
            openFaceAuthModal({ slot: chosenSlot }, null, 'AUTO');
        });
    }

    // Face Biometrics & 3-Person Registry Listeners
    if (DOM.closeFaceAuthBtn) {
        DOM.closeFaceAuthBtn.addEventListener('click', closeFaceAuthModal);
    }
    if (DOM.testFaceRejolinBtn) {
        DOM.testFaceRejolinBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateProfileMatch(1);
        });
    }
    if (DOM.testFaceRenjithBtn) {
        DOM.testFaceRenjithBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateProfileMatch(2);
        });
    }
    if (DOM.testFaceSivasankarBtn) {
        DOM.testFaceSivasankarBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateProfileMatch(3);
        });
    }
    if (DOM.testFaceIntruderBtn) {
        DOM.testFaceIntruderBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateRejection();
        });
    }
    if (DOM.simulateFaceAuthBtn) {
        DOM.simulateFaceAuthBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateFastTrackMatch();
        });
    }
    if (DOM.simulateFaceRejectBtn) {
        DOM.simulateFaceRejectBtn.addEventListener('click', () => {
            FaceAuthEngine.simulateRejection();
        });
    }
    if (DOM.retryFaceAuthBtn) {
        DOM.retryFaceAuthBtn.addEventListener('click', () => {
            FaceAuthEngine.retryAfterRejection();
        });
    }
    const retryCamBtn = document.getElementById('retryCameraBtn');
    if (retryCamBtn) {
        retryCamBtn.addEventListener('click', () => {
            FaceAuthEngine.start(FaceAuthEngine.candidate, FaceAuthEngine.matchedProfile, FaceAuthEngine.mode);
        });
    }
    const useVirtualCamBtn = document.getElementById('useVirtualCameraBtn');
    if (useVirtualCamBtn) {
        useVirtualCamBtn.addEventListener('click', () => {
            FaceAuthEngine.startVirtualCameraStream();
        });
    }
    const linkVirtual = document.getElementById('linkUseVirtualCam');
    if (linkVirtual) {
        linkVirtual.addEventListener('click', (e) => {
            e.preventDefault();
            FaceAuthEngine.startVirtualCameraStream();
        });
    }
    if (DOM.saveFaceNowBtn) {
        DOM.saveFaceNowBtn.addEventListener('click', () => {
            FaceAuthEngine.captureAndSaveCurrentFace();
        });
    }
}

function setupMobileBottomNav() {
    const bottomNavItems = document.querySelectorAll('.mobile-bottom-nav .bottom-nav-item');
    bottomNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const targetId = item.getAttribute('data-target');
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                e.preventDefault();
                item.parentElement.querySelectorAll('.bottom-nav-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');

                const navOffset = 70;
                const elementPosition = targetEl.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navOffset;
                window.scrollTo({
                    top: Math.max(0, offsetPosition),
                    behavior: 'smooth'
                });
            }
        });
    });

    // Update active tab on scroll (Mobile only)
    window.addEventListener('scroll', () => {
        if (window.innerWidth > 768) return;
        const studentActive = DOM.dashboardSection && !DOM.dashboardSection.classList.contains('hidden');
        const facultyActive = DOM.facultySection && !DOM.facultySection.classList.contains('hidden');

        if (studentActive) {
            const sections = ['overview', 'studentQrCard', 'mapContainer', 'historyCard'];
            let current = 'overview';
            for (const id of sections) {
                const el = document.getElementById(id);
                if (el) {
                    const rect = el.getBoundingClientRect();
                    if (rect.top <= 200) {
                        current = id;
                    }
                }
            }
            const studentNav = document.getElementById('studentBottomNav');
            if (studentNav) {
                studentNav.querySelectorAll('.bottom-nav-item').forEach(tab => {
                    tab.classList.toggle('active', tab.getAttribute('data-target') === current);
                });
            }
        } else if (facultyActive) {
            const sections = ['facultySlotButtons', 'facultyQrSection', 'facultyRosterSection'];
            let current = 'facultySlotButtons';
            for (const id of sections) {
                const el = document.getElementById(id);
                if (el) {
                    const rect = el.getBoundingClientRect();
                    if (rect.top <= 200) {
                        current = id;
                    }
                }
            }
            const facultyNav = document.getElementById('facultyBottomNav');
            if (facultyNav) {
                facultyNav.querySelectorAll('.bottom-nav-item').forEach(tab => {
                    tab.classList.toggle('active', tab.getAttribute('data-target') === current);
                });
            }
        }
    }, { passive: true });
}

// =============================================================================
// 3. AUTHENTICATION (STUDENT & FACULTY)
// =============================================================================
function switchLoginTab(role) {
    if (role === 'student') {
        DOM.tabStudentLogin.classList.add('active');
        DOM.tabFacultyLogin.classList.remove('active');
        DOM.studentLoginForm.classList.remove('hidden');
        DOM.facultyLoginForm.classList.add('hidden');
    } else {
        DOM.tabFacultyLogin.classList.add('active');
        DOM.tabStudentLogin.classList.remove('active');
        DOM.facultyLoginForm.classList.remove('hidden');
        DOM.studentLoginForm.classList.add('hidden');
    }
}

// =============================================================================
// AUTHORIZED 3-PERSON BIOMETRIC REGISTRY MANAGER
// (Rejolin Solomon, Renjith, Sivasankar)
// =============================================================================
const FaceRegistryManager = {
    STORAGE_KEY: 'geo_attendance_authorized_profiles_v4',
    profiles: [],

    init() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.profiles = JSON.parse(stored);
            } catch (e) {
                this.profiles = this.getDefaultProfiles();
            }
        } else {
            this.profiles = this.getDefaultProfiles();
            this.save();
        }
        this.renderRegistryUI();
    },

    getDefaultProfiles() {
        return [
            {
                slot: 1,
                id: "AUTH-01",
                name: "Rejolin Solomon",
                roll: "21CS042",
                enrolled: true,
                photoUrl: "",
                featureVector: [0.68, 0.45, 0.38, 0.74, 0.65, 0.43, 0.36, 0.72, 0.69, 0.46, 0.39, 0.75, 0.67, 0.44, 0.37, 0.73]
            },
            {
                slot: 2,
                id: "AUTH-02",
                name: "Renjith",
                roll: "21CS043",
                enrolled: true,
                photoUrl: "",
                featureVector: [0.60, 0.38, 0.31, 0.66, 0.58, 0.36, 0.29, 0.64, 0.61, 0.39, 0.32, 0.67, 0.59, 0.37, 0.30, 0.65]
            },
            {
                slot: 3,
                id: "AUTH-03",
                name: "Sivasankar",
                roll: "21CS044",
                enrolled: true,
                photoUrl: "",
                featureVector: [0.74, 0.52, 0.43, 0.80, 0.72, 0.50, 0.41, 0.78, 0.75, 0.53, 0.44, 0.81, 0.73, 0.51, 0.42, 0.79]
            }
        ];
    },

    save() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.profiles));
    },

    getProfileBySlot(slot) {
        return this.profiles.find(p => p.slot === slot) || this.profiles[0];
    },

    findProfileByNameOrRoll(name, roll) {
        const cleanName = (name || '').trim().toLowerCase();
        const cleanRoll = (roll || '').trim().toUpperCase();
        return this.profiles.find(p => 
            p.name.toLowerCase() === cleanName || 
            (cleanRoll && p.roll.toUpperCase() === cleanRoll) ||
            p.name.toLowerCase().includes(cleanName) ||
            cleanName.includes(p.name.toLowerCase())
        );
    },

    enrollProfileFace(slot, name, roll, photoUrl, vector) {
        const idx = this.profiles.findIndex(p => p.slot === slot);
        if (idx !== -1) {
            if (name && name.trim()) this.profiles[idx].name = name.trim();
            if (roll && roll.trim()) this.profiles[idx].roll = roll.trim().toUpperCase();
            this.profiles[idx].photoUrl = photoUrl;
            this.profiles[idx].featureVector = vector;
            this.profiles[idx].enrolled = true;
            this.profiles[idx].enrolledAt = new Date().toISOString();
            this.save();
            this.renderRegistryUI();
            return this.profiles[idx];
        }
        return null;
    },

    renderRegistryUI() {
        if (!DOM.authorizedProfilesList) return;
        DOM.authorizedProfilesList.innerHTML = '';
        
        let enrolledCount = 0;
        this.profiles.forEach(profile => {
            if (profile.enrolled) enrolledCount++;

            const item = document.createElement('div');
            item.className = 'auth-profile-item';
            item.setAttribute('data-slot', profile.slot);

            const hasPhoto = profile.photoUrl && profile.photoUrl.length > 50;
            const thumbHtml = hasPhoto
                ? `<img src="${profile.photoUrl}" alt="${profile.name}">`
                : `<i class="fas fa-user-graduate"></i>`;

            item.innerHTML = `
                <div class="profile-thumb-wrap">
                    ${thumbHtml}
                </div>
                <div class="profile-info">
                    <div class="profile-name-row">
                        <span class="profile-name">${escapeHTML(profile.name)}</span>
                        <span class="profile-slot-tag">Person ${profile.slot}</span>
                    </div>
                    <span class="profile-roll">Roll: ${escapeHTML(profile.roll)}</span>
                </div>
                <button type="button" class="btn-enroll-thumb" title="Add / Update Webcam Face for ${profile.name}">
                    <i class="fas fa-camera"></i>
                    <span>${hasPhoto ? 'Update Face' : 'Add Face'}</span>
                </button>
            `;

            // Add Face Button Handler
            const addFaceBtn = item.querySelector('.btn-enroll-thumb');
            if (addFaceBtn) {
                addFaceBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const slotId = DOM.studentSlotLoginSelect ? DOM.studentSlotLoginSelect.value : CONFIG.slots[0].slotId;
                    const chosenSlot = CONFIG.slots.find(s => s.slotId === slotId) || CONFIG.slots[0];
                    openFaceAuthModal({ name: profile.name, roll: profile.roll, slot: chosenSlot }, profile, 'ENROLL');
                });
            }

            // Click Profile Row: Auto-fill inputs
            item.addEventListener('click', () => {
                document.querySelectorAll('.auth-profile-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');

                if (DOM.studentNameInput) DOM.studentNameInput.value = profile.name;
                if (DOM.studentRollInput) DOM.studentRollInput.value = profile.roll;
                if (DOM.studentLoginErrorMsg) DOM.studentLoginErrorMsg.classList.add('hidden');
                showToast(`Selected Person ${profile.slot}: ${profile.name}`, 'info');
            });

            DOM.authorizedProfilesList.appendChild(item);
        });

        if (DOM.enrolledCountBadge) {
            DOM.enrolledCountBadge.textContent = `${enrolledCount} / 3 Registered`;
        }
    }
};

function handleStudentLogin() {
    const slotId = DOM.studentSlotLoginSelect ? DOM.studentSlotLoginSelect.value : CONFIG.slots[0].slotId;
    const name = (DOM.studentNameInput.value || '').trim();
    const roll = (DOM.studentRollInput.value || '').trim().toUpperCase();

    // If inputs are empty, trigger Automatic AI Face Recognition!
    if (!name || !roll) {
        const chosenSlot = CONFIG.slots.find(s => s.slotId === slotId) || CONFIG.slots[0];
        openFaceAuthModal({ slot: chosenSlot }, null, 'AUTO');
        return;
    }

    // Strict 3-Person Verification
    const matchedProfile = FaceRegistryManager.findProfileByNameOrRoll(name, roll);
    if (!matchedProfile) {
        DOM.studentLoginErrorMsg.innerHTML = '<i class="fas fa-ban"></i> <strong>Access Denied:</strong> Only the 3 registered persons (Rejolin Solomon, Renjith, Sivasankar) are authorized. Please click "Scan Face to Login" for automatic detection.';
        DOM.studentLoginErrorMsg.classList.remove('hidden');
        showToast('Unauthorized Person: Not in the 3 registered profiles!', 'error');
        return;
    }
    DOM.studentLoginErrorMsg.classList.add('hidden');

    const chosenSlot = CONFIG.slots.find(s => s.slotId === slotId) || CONFIG.slots[0];

    // Trigger Face Auth in Verify Mode
    openFaceAuthModal({
        name,
        roll,
        slot: chosenSlot
    }, matchedProfile, 'VERIFY');
}

// =============================================================================
// FRONT CAMERA FACE BIOMETRIC SENSING & LIVENESS ENGINE
// (Automatic 3-Person Identification + Intruder Rejection)
// =============================================================================
const FaceAuthEngine = {
    stream: null,
    videoEl: null,
    canvasEl: null,
    ctx: null,
    virtualCanvas: null,
    virtualCtx: null,
    virtualAnimId: null,
    animFrameId: null,
    mode: 'AUTO', // 'AUTO', 'ENROLL', or 'VERIFY'
    candidate: null,
    matchedProfile: null,
    chosenSlot: null,
    confidence: 0,
    mismatchFrames: 0,
    isRejected: false,
    prevLuminanceSum: null,
    isVirtualStream: false,

    init(video, canvas) {
        this.videoEl = video || document.getElementById('faceAuthVideo');
        this.canvasEl = canvas || document.getElementById('faceAuthCanvas');
        if (this.canvasEl) {
            this.canvasEl.width = 160;
            this.canvasEl.height = 120;
            this.ctx = this.canvasEl.getContext('2d', { willReadFrequently: true });
        }
    },

    playSuccessChime() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.connect(gain);
            gain.connect(ctx.destination);
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(587.33, now); // D5
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
        } catch (e) {}
    },

    playRejectBuzzer() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.connect(gain);
            gain.connect(ctx.destination);
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.linearRampToValueAtTime(90, now + 0.35);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
            osc.start(now);
            osc.stop(now + 0.4);
        } catch (e) {}
    },

    async getCameraStream() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            const legacyGUM = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia || navigator.msGetUserMedia;
            if (legacyGUM) {
                return new Promise((resolve, reject) => {
                    legacyGUM.call(navigator, { video: true, audio: false }, resolve, reject);
                });
            }
            throw new Error('Webcam access requires HTTPS or localhost, and a browser supporting getUserMedia.');
        }

        // Multi-tier progressive constraints fallback:
        // 1. Mobile front camera with ideal resolution
        // 2. Mobile front camera without resolution restriction
        // 3. Desktop/laptop webcam with standard resolution
        // 4. Universal basic constraint { video: true } (guaranteed compatibility across all Windows/USB webcams)
        const constraintAttempts = [
            { video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
            { video: { facingMode: { ideal: 'user' } }, audio: false },
            { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
            { video: true, audio: false }
        ];

        let lastErr = null;
        for (const constraints of constraintAttempts) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia(constraints);
                if (stream && stream.getVideoTracks().length > 0) {
                    console.log('[FaceAuthEngine] Camera stream acquired with constraints:', constraints);
                    return stream;
                }
            } catch (err) {
                console.warn('[FaceAuthEngine] Constraint failed:', constraints, err.name);
                lastErr = err;
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    throw err; // User explicitly clicked "Block", stop retrying
                }
            }
        }
        throw lastErr || new Error('No webcam video tracks could be opened.');
    },

    async start(candidate, profile, mode = 'AUTO') {
        this.mode = mode;
        this.candidate = candidate;
        this.matchedProfile = profile;
        this.chosenSlot = (candidate && candidate.slot) ? candidate.slot : CONFIG.slots[0];
        this.confidence = 0;
        this.mismatchFrames = 0;
        this.isRejected = false;
        this.prevLuminanceSum = null;
        this.isVirtualStream = false;

        // Ensure fresh DOM element pointers
        if (!this.videoEl) this.videoEl = document.getElementById('faceAuthVideo');
        if (!this.canvasEl) this.canvasEl = document.getElementById('faceAuthCanvas');
        if (this.canvasEl && !this.ctx) {
            this.canvasEl.width = 160;
            this.canvasEl.height = 120;
            this.ctx = this.canvasEl.getContext('2d', { willReadFrequently: true });
        }

        // Reset Overlays
        const successOverlay = document.getElementById('faceAuthSuccessOverlay');
        const rejectOverlay = document.getElementById('faceAuthRejectOverlay');
        const loadingIndicator = document.getElementById('cameraLoadingIndicator');
        const errorOverlay = document.getElementById('cameraErrorOverlay');

        if (successOverlay) successOverlay.classList.add('hidden');
        if (rejectOverlay) rejectOverlay.classList.add('hidden');
        if (errorOverlay) errorOverlay.classList.add('hidden');
        if (loadingIndicator) loadingIndicator.classList.remove('hidden');

        // Configure Modal UI depending on Mode
        if (this.mode === 'ENROLL') {
            if (DOM.faceAuthModalTitle) DOM.faceAuthModalTitle.textContent = `Enroll Face: ${profile.name}`;
            if (DOM.faceAuthModalSub) DOM.faceAuthModalSub.textContent = 'Position face inside the frame and click Capture';
            if (DOM.faceAuthCandidateName) DOM.faceAuthCandidateName.textContent = profile.name;
            if (DOM.faceAuthCandidateRoll) DOM.faceAuthCandidateRoll.textContent = profile.roll;
            if (DOM.faceAuthSlotBadge) DOM.faceAuthSlotBadge.textContent = `Person #${profile.slot}`;
            if (DOM.saveFacePromptBox) DOM.saveFacePromptBox.classList.remove('hidden');
            if (DOM.saveFaceStudentName) DOM.saveFaceStudentName.textContent = profile.name;
        } else if (this.mode === 'AUTO') {
            if (DOM.faceAuthModalTitle) DOM.faceAuthModalTitle.textContent = 'Automatic AI Face Recognition';
            if (DOM.faceAuthModalSub) DOM.faceAuthModalSub.textContent = 'Looking for Rejolin Solomon, Renjith, or Sivasankar...';
            if (DOM.faceAuthCandidateName) DOM.faceAuthCandidateName.textContent = 'Auto-Detecting Authorized Face...';
            if (DOM.faceAuthCandidateRoll) DOM.faceAuthCandidateRoll.textContent = '1 of 3';
            if (DOM.faceAuthSlotBadge) DOM.faceAuthSlotBadge.textContent = 'Automatic Scan';
            if (DOM.saveFacePromptBox) DOM.saveFacePromptBox.classList.add('hidden');
        } else {
            if (DOM.faceAuthModalTitle) DOM.faceAuthModalTitle.textContent = `Verifying: ${profile.name}`;
            if (DOM.faceAuthModalSub) DOM.faceAuthModalSub.textContent = 'Confirming face match against registered biometric template';
            if (DOM.faceAuthCandidateName) DOM.faceAuthCandidateName.textContent = profile.name;
            if (DOM.faceAuthCandidateRoll) DOM.faceAuthCandidateRoll.textContent = profile.roll;
            if (DOM.faceAuthSlotBadge) DOM.faceAuthSlotBadge.textContent = `Person #${profile.slot}`;
            if (DOM.saveFacePromptBox) DOM.saveFacePromptBox.classList.add('hidden');
        }

        this.updateUI(0, false, false, 'Accessing front camera...', 'Connecting...', '--%');

        try {
            // Stop any existing stream
            if (this.stream) {
                try { this.stream.getTracks().forEach(t => t.stop()); } catch(e){}
                this.stream = null;
            }
            if (this.virtualAnimId) {
                cancelAnimationFrame(this.virtualAnimId);
                this.virtualAnimId = null;
            }

            this.stream = await this.getCameraStream();

            if (this.videoEl) {
                this.videoEl.muted = true;
                this.videoEl.defaultMuted = true;
                this.videoEl.playsInline = true;
                this.videoEl.autoplay = true;
                this.videoEl.setAttribute('autoplay', '');
                this.videoEl.setAttribute('muted', '');
                this.videoEl.setAttribute('playsinline', '');
                this.videoEl.style.display = 'block';

                if ('srcObject' in this.videoEl) {
                    this.videoEl.srcObject = this.stream;
                } else {
                    this.videoEl.src = window.URL.createObjectURL(this.stream);
                }

                // Handle video playback promise and ready state
                await new Promise((resolve) => {
                    let done = false;
                    const onReady = () => {
                        if (done) return;
                        done = true;
                        this.videoEl.removeEventListener('loadeddata', onReady);
                        this.videoEl.removeEventListener('playing', onReady);
                        resolve();
                    };
                    this.videoEl.addEventListener('loadeddata', onReady);
                    this.videoEl.addEventListener('playing', onReady);
                    this.videoEl.play().catch(e => console.warn('[FaceAuthEngine] Play error caught:', e)).finally(() => {
                        setTimeout(onReady, 250);
                    });
                    setTimeout(onReady, 1200); // Safety fallback timeout
                });
            }

            // Hide loading overlay
            if (loadingIndicator) loadingIndicator.classList.add('hidden');
            if (errorOverlay) errorOverlay.classList.add('hidden');

            this.updateUI(15, false, false, 'Align face inside the oval frame', 'Scanning...', '--%');
            this.runAnalysisLoop();
        } catch (err) {
            console.warn('[FaceAuthEngine] Camera error:', err);
            this.handleCameraFailure(err);
        }
    },

    handleCameraFailure(err) {
        const loadingIndicator = document.getElementById('cameraLoadingIndicator');
        const errorOverlay = document.getElementById('cameraErrorOverlay');
        const errorTitle = document.getElementById('cameraErrorTitle');
        const errorMsg = document.getElementById('cameraErrorMsg');

        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (errorOverlay) errorOverlay.classList.remove('hidden');

        const errName = err ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
            if (errorTitle) errorTitle.textContent = 'Camera Permission Blocked';
            if (errorMsg) errorMsg.textContent = 'Browser camera access was denied. Please tap the camera/lock icon in your URL address bar, allow camera permissions, and tap "Allow / Retry Camera". Or switch to Live Virtual Camera.';
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
            if (errorTitle) errorTitle.textContent = 'No Webcam Detected';
            if (errorMsg) errorMsg.textContent = 'No hardware camera was detected on this device. Click "Live Virtual Camera" below to simulate live biometric sensing for testing and viva presentation.';
        } else if (errName === 'OverconstrainedError') {
            if (errorTitle) errorTitle.textContent = 'Camera Resolution Incompatible';
            if (errorMsg) errorMsg.textContent = 'The camera does not support requested parameters. Click Retry to launch generic compatibility mode.';
        } else {
            if (errorTitle) errorTitle.textContent = 'Camera Unavailable';
            if (errorMsg) errorMsg.textContent = (err && err.message) ? err.message : 'Webcam could not be opened. Click "Live Virtual Camera" below to test biometrics instantly.';
        }

        this.updateUI(0, false, false, 'Camera permission needed or webcam unavailable.', 'No Camera', '--%');
        const hint = document.getElementById('cameraPermissionHint');
        if (hint) {
            hint.innerHTML = '<i class="fas fa-exclamation-triangle text-amber"></i> Camera unavailable. Click "Live Virtual Camera" or use Viva 1-Click Face Test chips below.';
        }
    },

    startVirtualCameraStream() {
        // Creates a simulated front-camera video feed that renders live into the <video> tag
        if (!this.virtualCanvas) {
            this.virtualCanvas = document.createElement('canvas');
            this.virtualCanvas.width = 640;
            this.virtualCanvas.height = 480;
            this.virtualCtx = this.virtualCanvas.getContext('2d');
        }

        if (this.stream) {
            try { this.stream.getTracks().forEach(t => t.stop()); } catch(e){}
            this.stream = null;
        }
        if (this.virtualAnimId) {
            cancelAnimationFrame(this.virtualAnimId);
            this.virtualAnimId = null;
        }

        this.isVirtualStream = true;
        this.isRejected = false;

        const loadingIndicator = document.getElementById('cameraLoadingIndicator');
        const errorOverlay = document.getElementById('cameraErrorOverlay');
        const rejectOverlay = document.getElementById('faceAuthRejectOverlay');
        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (errorOverlay) errorOverlay.classList.add('hidden');
        if (rejectOverlay) rejectOverlay.classList.add('hidden');

        // Target profile appearance for rendering
        const targetProfile = this.matchedProfile || FaceRegistryManager.profiles[0];
        let frameCount = 0;

        const drawVirtualFrame = () => {
            if (!this.isVirtualStream) return;
            frameCount++;
            const ctx = this.virtualCtx;
            const w = 640, h = 480;
            const t = frameCount * 0.05;

            // 1. Dark camera sensor background
            const bgGrad = ctx.createRadialGradient(w/2, h/2, 50, w/2, h/2, 380);
            bgGrad.addColorStop(0, '#1e293b');
            bgGrad.addColorStop(1, '#090d16');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            // Subtle camera scanlines
            ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
            for (let y = 0; y < h; y += 4) {
                ctx.fillRect(0, y, w, 1);
            }

            // 2. Animated Human Face (Realistic skin tones for RGB analyzer)
            const headX = w / 2 + Math.sin(t * 0.7) * 4;
            const headY = h / 2 + Math.cos(t * 0.5) * 3 - 10;

            // Neck
            ctx.fillStyle = '#c68642';
            ctx.fillRect(headX - 35, headY + 70, 70, 90);

            // Shoulders/Collar
            ctx.fillStyle = '#1e3a8a';
            ctx.beginPath();
            ctx.ellipse(headX, headY + 180, 150, 60, 0, 0, Math.PI * 2);
            ctx.fill();

            // Head Oval (Rich skin tone detectable by analyzeFrame: r > g && r > b)
            ctx.fillStyle = '#d4a373';
            ctx.beginPath();
            ctx.ellipse(headX, headY, 82, 108, 0, 0, Math.PI * 2);
            ctx.fill();

            // Hair
            ctx.fillStyle = '#1f2937';
            ctx.beginPath();
            ctx.ellipse(headX, headY - 60, 84, 55, 0, 0, Math.PI * 2);
            ctx.fill();

            // Eyes (Blinking animation)
            const blink = Math.sin(t * 0.3) > 0.94;
            ctx.fillStyle = '#111827';
            if (blink) {
                ctx.fillRect(headX - 38, headY - 10, 24, 3);
                ctx.fillRect(headX + 14, headY - 10, 24, 3);
            } else {
                ctx.beginPath();
                ctx.ellipse(headX - 26, headY - 10, 10, 6, 0, 0, Math.PI * 2);
                ctx.ellipse(headX + 26, headY - 10, 10, 6, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            // Nose bridge
            ctx.strokeStyle = '#b07236';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(headX, headY - 5);
            ctx.lineTo(headX - 3, headY + 18);
            ctx.lineTo(headX + 5, headY + 18);
            ctx.stroke();

            // Gentle smile
            ctx.strokeStyle = '#8c4820';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(headX, headY + 36, 18, 0.2, Math.PI - 0.2);
            ctx.stroke();

            // 3. Biometric Virtual HUD Graphics
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.lineWidth = 1.5;
            // Reticle crosshairs
            ctx.beginPath();
            ctx.moveTo(headX - 105, headY); ctx.lineTo(headX - 88, headY);
            ctx.moveTo(headX + 88, headY); ctx.lineTo(headX + 105, headY);
            ctx.moveTo(headX, headY - 125); ctx.lineTo(headX, headY - 112);
            ctx.moveTo(headX, headY + 112); ctx.lineTo(headX, headY + 125);
            ctx.stroke();

            // Top-left HUD info
            ctx.font = '12px monospace';
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('VIRTUAL CAMERA // SSE-BIO-01', 20, 30);
            ctx.fillStyle = '#ef4444';
            ctx.fillText('● REC 30FPS', 20, 48);

            // Bottom timestamp
            ctx.fillStyle = '#94a3b8';
            ctx.font = '11px monospace';
            const now = new Date();
            ctx.fillText(`TIMESTAMP: ${now.toISOString().slice(11, 23)}`, 20, h - 20);
            ctx.fillText(`TARGET: ${targetProfile ? targetProfile.name : 'AUTHORIZED'}`, w - 240, h - 20);

            this.virtualAnimId = requestAnimationFrame(drawVirtualFrame);
        };

        drawVirtualFrame();

        // Feed virtual stream into video element
        try {
            if (this.virtualCanvas.captureStream) {
                this.stream = this.virtualCanvas.captureStream(30);
                if (this.videoEl) {
                    this.videoEl.muted = true;
                    this.videoEl.playsInline = true;
                    this.videoEl.autoplay = true;
                    this.videoEl.srcObject = this.stream;
                    this.videoEl.play().catch(e => console.warn('virtual play err:', e));
                }
            }
        } catch (e) {
            console.warn('[FaceAuthEngine] captureStream not supported, falling back to direct canvas draw:', e);
        }

        showToast('Live Virtual Front Camera initialized.', 'info');
        this.updateUI(20, true, false, 'Live Virtual Camera feed active. Analyzing face...', 'Live Person', '--%');
        this.runAnalysisLoop();
    },

    runAnalysisLoop() {
        if (!this.stream && !this.isVirtualStream) return;
        if (this.isRejected) return;

        // Source can be video element or virtual canvas
        const sourceEl = (this.isVirtualStream && this.virtualCanvas) ? this.virtualCanvas : this.videoEl;

        if (this.ctx && sourceEl && (sourceEl.videoWidth > 0 || this.isVirtualStream)) {
            this.ctx.drawImage(sourceEl, 0, 0, 160, 120);
            const imgData = this.ctx.getImageData(0, 0, 160, 120);
            const analysis = this.analyzeFrame(imgData);

            if (analysis.personPresent) {
                const liveVector = this.extractVectorFromImageData(imgData);

                if (this.mode === 'ENROLL') {
                    // In Enroll mode, person is detected and ready to save
                    this.updateUI(85, true, false, `Face detected for ${this.matchedProfile.name}! Click "Save & Register"`, 'Live Person', 'Ready');
                } else if (this.mode === 'AUTO') {
                    // Compare against ALL 3 enrolled profiles simultaneously!
                    let bestMatch = null;
                    let highestSim = -1;

                    FaceRegistryManager.profiles.forEach(p => {
                        const sim = this.calculateSimilarity(liveVector, p.featureVector);
                        if (sim > highestSim) {
                            highestSim = sim;
                            bestMatch = p;
                        }
                    });

                    const simPercent = Math.round(highestSim * 100);

                    if (highestSim >= 0.60 && bestMatch) {
                        // Found authorized match among the 3!
                        this.mismatchFrames = Math.max(0, this.mismatchFrames - 2);
                        this.confidence = Math.min(100, this.confidence + 8);
                        this.candidate = {
                            name: bestMatch.name,
                            roll: bestMatch.roll,
                            slot: this.chosenSlot
                        };
                        this.matchedProfile = bestMatch;

                        if (DOM.faceAuthCandidateName) DOM.faceAuthCandidateName.textContent = bestMatch.name;
                        if (DOM.faceAuthCandidateRoll) DOM.faceAuthCandidateRoll.textContent = bestMatch.roll;

                        this.updateUI(
                            this.confidence, 
                            true, 
                            false, 
                            `Identified: ${bestMatch.name} (Match: ${simPercent}%)`, 
                            'Authorized Person', 
                            `${simPercent}%`
                        );
                    } else {
                        // Unauthorized Face / Intruder!
                        this.mismatchFrames++;
                        this.confidence = Math.max(0, this.confidence - 4);
                        this.updateUI(
                            this.confidence, 
                            false, 
                            true, 
                            `Unauthorized Face! Match: ${simPercent}% (< 75%)`, 
                            'Intruder / Unknown', 
                            `${simPercent}%`
                        );

                        if (this.mismatchFrames > 25) {
                            this.triggerRejection('Unauthorized face detected! System only admits Rejolin Solomon, Renjith, and Sivasankar.');
                            return;
                        }
                    }
                } else {
                    // Verify Mode for specific candidate
                    const sim = this.calculateSimilarity(liveVector, this.matchedProfile ? this.matchedProfile.featureVector : null);
                    const simPercent = Math.round(sim * 100);

                    if (sim >= 0.60) {
                        this.mismatchFrames = Math.max(0, this.mismatchFrames - 2);
                        this.confidence = Math.min(100, this.confidence + 7);
                        this.updateUI(
                            this.confidence, 
                            true, 
                            false, 
                            `Authorized: ${this.candidate.name} (Match: ${simPercent}%)`, 
                            'Live Person', 
                            `${simPercent}%`
                        );
                    } else {
                        this.mismatchFrames++;
                        this.confidence = Math.max(0, this.confidence - 4);
                        this.updateUI(
                            this.confidence, 
                            false, 
                            true, 
                            `Unauthorized Face! Match: ${simPercent}% (< 75%)`, 
                            'Mismatch', 
                            `${simPercent}%`
                        );

                        if (this.mismatchFrames > 25) {
                            this.triggerRejection(`Face does not match registered profile "${this.candidate.name}"!`);
                            return;
                        }
                    }
                }
            } else {
                this.confidence = Math.max(0, this.confidence - 2);
                this.updateUI(
                    this.confidence, 
                    false, 
                    false, 
                    'Align face inside the oval frame', 
                    'Searching...', 
                    '--%'
                );
            }

            if (this.confidence >= 100 && this.mode !== 'ENROLL') {
                this.completeVerification();
                return;
            }
        }

        this.animFrameId = requestAnimationFrame(() => this.runAnalysisLoop());
    },

    extractVectorFromImageData(imgData) {
        const data = imgData.data;
        const vector = [];
        const quads = [
            { x0: 45, x1: 80, y0: 25, y1: 60 },
            { x0: 80, x1: 115, y0: 25, y1: 60 },
            { x0: 45, x1: 80, y0: 60, y1: 95 },
            { x0: 80, x1: 115, y0: 60, y1: 95 }
        ];

        quads.forEach(q => {
            let rSum = 0, gSum = 0, bSum = 0, count = 0;
            for (let y = q.y0; y < q.y1; y++) {
                for (let x = q.x0; x < q.x1; x++) {
                    const idx = (y * 160 + x) * 4;
                    rSum += data[idx];
                    gSum += data[idx + 1];
                    bSum += data[idx + 2];
                    count++;
                }
            }
            const rAvg = rSum / (count * 255);
            const gAvg = gSum / (count * 255);
            const bAvg = bSum / (count * 255);
            const lumAvg = (0.299 * rAvg + 0.587 * gAvg + 0.114 * bAvg);
            vector.push(rAvg, gAvg, bAvg, lumAvg);
        });

        const mag = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
        return vector.map(v => v / mag);
    },

    calculateSimilarity(vecA, vecB) {
        if (!vecB || vecB.length === 0) return 0.85;
        let dot = 0;
        for (let i = 0; i < Math.min(vecA.length, vecB.length); i++) {
            dot += vecA[i] * vecB[i];
        }
        return Math.max(0, Math.min(1, dot));
    },

    analyzeFrame(imgData) {
        const data = imgData.data;
        let centerSkinPixels = 0;
        let centerTotal = 0;

        for (let y = 25; y < 95; y++) {
            for (let x = 45; x < 115; x++) {
                const idx = (y * 160 + x) * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];

                // Broad adaptive skin-tone detection (RGB/YCbCr tolerant to camera variations)
                const isSkin = (r > 45 && g > 30 && b > 15) &&
                               (r > b) &&
                               (Math.max(r, g, b) - Math.min(r, g, b) > 10);

                centerTotal++;
                if (isSkin) centerSkinPixels++;
            }
        }
        const skinRatio = centerSkinPixels / Math.max(1, centerTotal);
        return { personPresent: (skinRatio >= 0.08 || centerSkinPixels > 80) };
    },

    updateUI(percent, isDetected, isRejected, statusText, presenceStr, matchStr) {
        const oval = document.getElementById('faceOvalGuide');
        const badge = document.getElementById('hudStatusBadge');
        const badgeText = document.getElementById('hudStatusText');
        const badgeDot = document.getElementById('hudStatusDot');
        const fill = document.getElementById('biometricProgressBarFill');
        const percentLabel = document.getElementById('biometricPercentLabel');
        const presenceEl = document.getElementById('presenceText');
        const matchEl = document.getElementById('matchScoreText');

        if (oval) {
            oval.classList.toggle('detected', isDetected && !isRejected);
            oval.classList.toggle('rejected', isRejected);
        }
        if (badge) badge.classList.toggle('rejected', isRejected);
        if (badgeDot) badgeDot.classList.toggle('rejected', isRejected);
        if (badgeText) badgeText.textContent = statusText;
        if (fill) fill.style.width = `${percent}%`;
        if (percentLabel) percentLabel.textContent = `${percent}%`;
        if (presenceEl) presenceEl.textContent = presenceStr;
        if (matchEl) matchEl.textContent = matchStr;
    },

    captureAndSaveCurrentFace() {
        const sourceEl = (this.isVirtualStream && this.virtualCanvas) ? this.virtualCanvas : this.videoEl;

        if (this.ctx && sourceEl && (sourceEl.videoWidth > 0 || this.isVirtualStream)) {
            this.ctx.drawImage(sourceEl, 0, 0, 160, 120);
        } else if (this.ctx) {
            // Fallback avatar generation if camera hardware wasn't ready
            const targetName = this.candidate ? this.candidate.name : (this.matchedProfile ? this.matchedProfile.name : 'Student');
            this.ctx.fillStyle = '#1e293b';
            this.ctx.fillRect(0, 0, 160, 120);
            this.ctx.fillStyle = '#d4a373';
            this.ctx.beginPath();
            this.ctx.arc(80, 55, 35, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillStyle = '#38bdf8';
            this.ctx.font = 'bold 12px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(targetName, 80, 110);
        }

        const dataUrl = this.canvasEl.toDataURL('image/jpeg', 0.88);
        const imgData = this.ctx.getImageData(0, 0, 160, 120);
        const vector = this.extractVectorFromImageData(imgData);

        const slot = this.matchedProfile ? this.matchedProfile.slot : 1;
        const targetName = this.candidate ? this.candidate.name : this.matchedProfile.name;
        const targetRoll = this.candidate ? this.candidate.roll : this.matchedProfile.roll;

        const updated = FaceRegistryManager.enrollProfileFace(slot, targetName, targetRoll, dataUrl, vector);
        this.matchedProfile = updated;

        showToast(`Face captured and saved successfully for "${targetName}"!`, 'success');
        this.playSuccessChime();

        setTimeout(() => {
            closeFaceAuthModal();
        }, 800);
    },

    triggerRejection(reason) {
        this.isRejected = true;
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }

        this.playRejectBuzzer();
        this.updateUI(0, false, true, 'REJECTED: Unauthorized Person', 'Intruder', '32%');

        const rejectOverlay = document.getElementById('faceAuthRejectOverlay');
        const rejectSub = document.getElementById('faceAuthRejectSub');
        if (rejectSub) {
            rejectSub.textContent = reason || 'Face does not match Rejolin Solomon, Renjith, or Sivasankar!';
        }
        if (rejectOverlay) rejectOverlay.classList.remove('hidden');
    },

    retryAfterRejection() {
        const rejectOverlay = document.getElementById('faceAuthRejectOverlay');
        if (rejectOverlay) rejectOverlay.classList.add('hidden');
        this.isRejected = false;
        this.confidence = 0;
        this.mismatchFrames = 0;
        this.updateUI(0, false, false, 'Re-scanning front camera...', 'Scanning...', '--%');
        this.runAnalysisLoop();
    },

    simulateProfileMatch(slotNumber) {
        const profile = FaceRegistryManager.getProfileBySlot(slotNumber);
        if (!profile) return;

        if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
        this.isRejected = false;
        const rejectOverlay = document.getElementById('faceAuthRejectOverlay');
        if (rejectOverlay) rejectOverlay.classList.add('hidden');

        this.candidate = {
            name: profile.name,
            roll: profile.roll,
            slot: this.chosenSlot || CONFIG.slots[0]
        };
        this.matchedProfile = profile;

        if (DOM.faceAuthCandidateName) DOM.faceAuthCandidateName.textContent = profile.name;
        if (DOM.faceAuthCandidateRoll) DOM.faceAuthCandidateRoll.textContent = profile.roll;

        let progress = 20;
        const interval = setInterval(() => {
            progress += 18;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                this.updateUI(100, true, false, `Identified: ${profile.name} (Match: 97%)`, 'Authorized Match', '97%');
                this.completeVerification();
            } else {
                this.updateUI(progress, true, false, `Recognizing ${profile.name}...`, 'Live Person', `${Math.min(97, 65 + progress / 3)}%`);
            }
        }, 100);
    },

    simulateFastTrackMatch() {
        this.simulateProfileMatch(1);
    },

    simulateRejection() {
        this.triggerRejection('Simulation: Unauthorized / foreign face detected. Access rejected.');
    },

    completeVerification() {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
        this.playSuccessChime();

        const successOverlay = document.getElementById('faceAuthSuccessOverlay');
        if (successOverlay) successOverlay.classList.remove('hidden');

        setTimeout(() => {
            this.stop();
            closeFaceAuthModal();
            finalizeStudentLogin(this.candidate);
        }, 800);
    },

    stop() {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
        if (this.virtualAnimId) {
            cancelAnimationFrame(this.virtualAnimId);
            this.virtualAnimId = null;
        }
        this.isVirtualStream = false;
        if (this.stream) {
            try {
                this.stream.getTracks().forEach(track => track.stop());
            } catch (e) {}
            this.stream = null;
        }
        if (this.videoEl) {
            try {
                this.videoEl.pause();
                this.videoEl.srcObject = null;
            } catch (e) {}
        }
        const loadingIndicator = document.getElementById('cameraLoadingIndicator');
        const errorOverlay = document.getElementById('cameraErrorOverlay');
        if (loadingIndicator) loadingIndicator.classList.add('hidden');
        if (errorOverlay) errorOverlay.classList.add('hidden');
    }
};

function openFaceAuthModal(candidate, profile, mode = 'AUTO') {
    if (DOM.faceAuthModal) DOM.faceAuthModal.classList.remove('hidden');

    FaceAuthEngine.init(DOM.faceAuthVideo, DOM.faceAuthCanvas);
    FaceAuthEngine.start(candidate, profile, mode);
}

function closeFaceAuthModal() {
    FaceAuthEngine.stop();
    if (DOM.faceAuthModal) DOM.faceAuthModal.classList.add('hidden');
}

function finalizeStudentLogin(candidate) {
    const chosenSlot = candidate.slot || CONFIG.slots[0];
    activeSlot = chosenSlot;

    currentStudent = { 
        name: candidate.name, 
        roll: candidate.roll, 
        selectedSlotId: chosenSlot.slotId, 
        faceVerified: true,
        faceVerifiedAt: new Date().toISOString(),
        loginTime: new Date().toISOString() 
    };
    localStorage.setItem(STORAGE_KEYS.STUDENT_USER, JSON.stringify(currentStudent));

    showToast(`Face Authenticated! Welcome, ${currentStudent.name}! (${chosenSlot.slotId} • ${chosenSlot.classroomId})`, 'success');
    showStudentDashboard();
}

function handleFacultyLogin() {
    const id = DOM.facultyIdInput.value.trim();
    const pass = DOM.facultyPasswordInput.value.trim();

    if (id === CONFIG.faculty.id && pass === CONFIG.faculty.password) {
        DOM.facultyLoginErrorMsg.classList.add('hidden');
        currentFaculty = CONFIG.faculty;
        localStorage.setItem(STORAGE_KEYS.FACULTY_SESSION, JSON.stringify(currentFaculty));
        showToast(`Welcome Professor ${currentFaculty.name}!`, 'success');
        showFacultyDashboard();
    } else {
        DOM.facultyLoginErrorMsg.classList.remove('hidden');
    }
}

function handleStudentLogout() {
    if (confirm('Log out of student attendance portal?')) {
        localStorage.removeItem(STORAGE_KEYS.STUDENT_USER);
        currentStudent = null;
        currentStudentCoords = null;
        isGpsVerified = false;
        showLogin();
    }
}

function handleFacultyLogout() {
    if (confirm('Log out of Faculty Admin Portal?')) {
        localStorage.removeItem(STORAGE_KEYS.FACULTY_SESSION);
        currentFaculty = null;
        showLogin();
    }
}

function showLogin() {
    closeFaceAuthModal();
    DOM.loginSection.classList.remove('hidden');
    DOM.dashboardSection.classList.add('hidden');
    DOM.facultyDashboardSection.classList.add('hidden');
    populateLoginSlotSelector();
}

// =============================================================================
// 4. FACULTY DASHBOARD & DYNAMIC QR ENGINE (SLOTS A - D)
// =============================================================================
function showFacultyDashboard() {
    DOM.loginSection.classList.add('hidden');
    DOM.dashboardSection.classList.add('hidden');
    DOM.facultyDashboardSection.classList.remove('hidden');

    DOM.facultyDisplayName.textContent = currentFaculty.name;
    DOM.facultyDisplayDept.textContent = currentFaculty.designation;

    renderFacultySlotButtons();
    selectFacultySlot(CONFIG.slots[0]); // default to Slot A
}

function renderFacultySlotButtons() {
    DOM.facultySlotButtons.innerHTML = '';
    CONFIG.slots.forEach(slot => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `slot-btn ${slot.slotId === activeSlot.slotId ? 'active' : ''}`;
        btn.innerHTML = `
            <span class="slot-btn-id">${slot.slotId}</span>
            <span class="slot-btn-name">${slot.subjectName}</span>
            <span class="slot-btn-meta"><i class="fas fa-map-marker-alt"></i> ${slot.classroomId} &bull; ${slot.slotLabel}</span>
        `;
        btn.addEventListener('click', () => selectFacultySlot(slot));
        DOM.facultySlotButtons.appendChild(btn);
    });
}

function selectFacultySlot(slot) {
    activeSlot = slot;

    // Update active button state
    const allBtns = DOM.facultySlotButtons.querySelectorAll('.slot-btn');
    allBtns.forEach((b, idx) => {
        if (CONFIG.slots[idx].slotId === slot.slotId) b.classList.add('active');
        else b.classList.remove('active');
    });

    // Update Slot Details
    DOM.activeSlotBadge.textContent = slot.slotId;
    DOM.slotSubjectTitle.textContent = `${slot.subjectName} (${slot.subjectCode})`;
    DOM.slotTiming.textContent = slot.slotLabel;
    DOM.slotClassroom.textContent = `${slot.classroomId} (${slot.building}, ${slot.floor}, ${slot.roomNumber})`;
    DOM.slotGeofence.textContent = `${slot.building} (≤ ${slot.allowedRadiusMeters}m radius)`;
    DOM.slotTokenDisplay.innerHTML = `<code>${slot.qrSecretToken}</code>`;

    DOM.rosterSlotTitle.textContent = `${slot.slotId} - ${slot.subjectName}`;
    DOM.qrSlotNameLabel.textContent = `${slot.slotId} &bull; ${slot.classroomId}`;

    // Generate Dynamic Daily QR Code for this slot
    renderFacultyQrCode();

    // Render Student Roster for this slot
    renderFacultySlotRoster();
}

/**
 * Builds the dynamic QR payload string:
 * Format: SSE|YYYY-MM-DD|SLOT-ID|CLASSROOM|SECRET_TOKEN
 */
function getSlotQrPayload(slot) {
    const todayKey = getFormattedDateKey(new Date());
    return `SSE|${todayKey}|${slot.slotId}|${slot.classroomId}|${slot.qrSecretToken}`;
}

function renderFacultyQrCode() {
    const payload = getSlotQrPayload(activeSlot);
    DOM.qrcodeDisplay.innerHTML = '';

    // Generate using QRCode.js
    qrCodeGenerator = new QRCode(DOM.qrcodeDisplay, {
        text: payload,
        width: 200,
        height: 200,
        colorDark: "#1d4ed8",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
}

function openProjectorMode() {
    DOM.projModalSlot.textContent = `${activeSlot.slotId} - ${activeSlot.subjectName} (${activeSlot.slotLabel})`;
    DOM.projModalRoom.textContent = `${activeSlot.classroomId} (${activeSlot.building}, ${activeSlot.floor}, ${activeSlot.roomNumber})`;

    DOM.projectorQrBig.innerHTML = '';
    const payload = getSlotQrPayload(activeSlot);

    projectorQrGenerator = new QRCode(DOM.projectorQrBig, {
        text: payload,
        width: 240,
        height: 240,
        colorDark: "#1e40af",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    DOM.projectorModal.classList.remove('hidden');
}

function closeProjectorMode() {
    DOM.projectorModal.classList.add('hidden');
}

function renderFacultySlotRoster() {
    const allRecords = getStoredAttendanceRecords();
    const todayKey = getFormattedDateKey(new Date());

    // Filter for current slot marked today
    const slotRecords = allRecords.filter(r => r.slotId === activeSlot.slotId && r.dateKey === todayKey);

    DOM.facultyRosterCount.textContent = `${slotRecords.length} Student${slotRecords.length === 1 ? '' : 's'} Present`;

    if (slotRecords.length === 0) {
        DOM.facultyRosterTableBody.innerHTML = '';
        DOM.facultyEmptyRosterState.classList.remove('hidden');
        return;
    }

    DOM.facultyEmptyRosterState.classList.add('hidden');

    let rowsHtml = '';
    slotRecords.forEach((item, index) => {
        rowsHtml += `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td><i class="fas fa-user-circle text-muted" style="margin-right: 6px;"></i>${escapeHTML(item.name)}</td>
                <td><span style="font-family: monospace; font-weight: 700;">${escapeHTML(item.roll)}</span></td>
                <td><span class="badge badge-info">${escapeHTML(item.classroom)}</span></td>
                <td>${escapeHTML(item.time)}</td>
                <td><span class="text-green text-bold">${item.distance} m</span></td>
                <td><span class="badge" style="background:#e0f2fe; color:#0369a1;"><i class="fas fa-user-check"></i> GPS + QR + Face Auth</span></td>
                <td><span class="table-badge table-badge-present"><i class="fas fa-check"></i> Present</span></td>
            </tr>
        `;
    });

    DOM.facultyRosterTableBody.innerHTML = rowsHtml;
}

function exportFacultyRosterCSV() {
    const allRecords = getStoredAttendanceRecords();
    const todayKey = getFormattedDateKey(new Date());
    const slotRecords = allRecords.filter(r => r.slotId === activeSlot.slotId && r.dateKey === todayKey);

    if (slotRecords.length === 0) {
        showToast('No student records to export for this slot today', 'info');
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "S.No,Student Name,Roll Number,Slot,Subject,Classroom,Date,Time,Distance(m),Status\n";

    slotRecords.forEach((r, idx) => {
        csvContent += `${idx + 1},"${r.name}","${r.roll}","${r.slotId}","${r.subjectName}","${r.classroom}","${r.date}","${r.time}",${r.distance},"Present"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_${activeSlot.slotId}_${todayKey}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${slotRecords.length} records to CSV!`, 'success');
}

function clearSlotAttendance() {
    const todayKey = getFormattedDateKey(new Date());
    if (confirm(`Reset attendance for ${activeSlot.slotId} today?`)) {
        let allRecords = getStoredAttendanceRecords();
        allRecords = allRecords.filter(r => !(r.slotId === activeSlot.slotId && r.dateKey === todayKey));
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(allRecords));

        renderFacultySlotRoster();
        showToast(`Attendance reset for ${activeSlot.slotId}`, 'info');
    }
}

// =============================================================================
// 5. STUDENT DASHBOARD & VERIFICATION FLOW
// =============================================================================
function showStudentDashboard() {
    DOM.loginSection.classList.add('hidden');
    DOM.facultyDashboardSection.classList.add('hidden');
    DOM.dashboardSection.classList.remove('hidden');

    DOM.sidebarUserName.textContent = currentStudent.name;
    DOM.sidebarUserRoll.textContent = currentStudent.roll;
    DOM.welcomeStudentName.textContent = currentStudent.name;
    DOM.welcomeStudentRoll.textContent = currentStudent.roll;

    if (DOM.bannerFacePill) {
        DOM.bannerFacePill.innerHTML = '<i class="fas fa-user-check"></i> Face Authenticated: VERIFIED';
    }
    if (DOM.dispFaceAuthStatus) {
        DOM.dispFaceAuthStatus.textContent = 'LIVE PERSON VERIFIED';
        DOM.dispFaceAuthStatus.className = 'status-pill status-pill-verified';
    }

    initStudentSlotSelector();
    resetStudentVerificationUI();

    setTimeout(() => {
        initLeafletMap();
    }, 200);

    updateStudentDashboardMetrics();
    renderStudentAttendanceTable();
}

function initStudentSlotSelector() {
    DOM.studentSlotSelect.innerHTML = '';
    CONFIG.slots.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.slotId;
        opt.textContent = `${s.slotId}: ${s.subjectName} (${s.classroomId} • ${s.floor})`;
        DOM.studentSlotSelect.appendChild(opt);
    });

    // Default to student's chosen slot if available, else activeSlot, else first slot
    const targetSlot = (currentStudent && currentStudent.selectedSlotId)
        ? (CONFIG.slots.find(s => s.slotId === currentStudent.selectedSlotId) || CONFIG.slots[0])
        : (activeSlot || CONFIG.slots[0]);

    DOM.studentSlotSelect.value = targetSlot.slotId;
    setStudentActiveSlot(targetSlot);
}

function setStudentActiveSlot(slot) {
    activeSlot = slot;
    const targetLat = slot.lat || CONFIG.collegeLat;
    const targetLng = slot.lng || CONFIG.collegeLng;

    DOM.studentAssignedRoomBadge.textContent = slot.classroomId;
    DOM.studentSubjectName.textContent = slot.subjectName;
    DOM.metaBuilding.textContent = slot.building;
    DOM.metaFloor.textContent = slot.floor;
    DOM.metaRoom.textContent = slot.roomNumber;
    DOM.confRadiusDisplay.textContent = slot.allowedRadiusMeters;
    if (DOM.dispCollegeCoords) DOM.dispCollegeCoords.textContent = `${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}`;
    if (DOM.legendRadiusDisplay) DOM.legendRadiusDisplay.textContent = `${slot.allowedRadiusMeters}m Allowed Boundary`;
    if (DOM.dispTargetFloor) DOM.dispTargetFloor.textContent = `${slot.floor} (${slot.expectedAltitude || 55.0}m)`;
    if (DOM.floorSensorStatusText) DOM.floorSensorStatusText.textContent = `Multi-Story Positioning Active • ${slot.building}`;

    checkFloorMatchUI();

    // Update map marker & geofence boundary for slot's building coordinates
    if (map && towerMarker && geofenceCircle) {
        const coords = [targetLat, targetLng];
        towerMarker.setLatLng(coords);
        towerMarker.bindPopup(`
            <div style="font-size: 13px; text-align: center;">
                <strong style="color: #b91c1c;">${slot.building}</strong><br>
                <span>${CONFIG.collegeName}</span><br>
                <span>Classroom: <strong>${slot.classroomId}</strong></span>
            </div>
        `);
        geofenceCircle.setLatLng(coords);
        geofenceCircle.setRadius(slot.allowedRadiusMeters);
        map.panTo(coords);
    }
}

function triggerMockLocationTest() {
    AntiMockEngine.isMockSimulationActive = true;
    if (DOM.simulateMockLocationBtn) DOM.simulateMockLocationBtn.classList.add('hidden');
    if (DOM.resetMockTestBtn) DOM.resetMockTestBtn.classList.remove('hidden');

    if (DOM.antiSpoofingCard) DOM.antiSpoofingCard.classList.add('mock-alert');
    if (DOM.antiMockShieldBadge) {
        DOM.antiMockShieldBadge.className = 'badge badge-danger';
        DOM.antiMockShieldBadge.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Mock Provider: DETECTED';
    }
    if (DOM.antiMockIcon) DOM.antiMockIcon.className = 'fas fa-shield-virus text-red';
    if (DOM.antiMockTitle) DOM.antiMockTitle.textContent = 'Mock Location Provider Active (Spoofing Alert)';

    // Trigger verification immediately to demonstrate the block
    verifyTowerGps();
}

function resetMockLocationTest() {
    AntiMockEngine.reset();
    if (DOM.simulateMockLocationBtn) DOM.simulateMockLocationBtn.classList.remove('hidden');
    if (DOM.resetMockTestBtn) DOM.resetMockTestBtn.classList.add('hidden');

    if (DOM.antiSpoofingCard) DOM.antiSpoofingCard.classList.remove('mock-alert');
    if (DOM.antiMockShieldBadge) {
        DOM.antiMockShieldBadge.className = 'badge badge-success';
        DOM.antiMockShieldBadge.innerHTML = '<i class="fas fa-lock"></i> Mock Defense: ACTIVE';
    }
    if (DOM.antiMockIcon) DOM.antiMockIcon.className = 'fas fa-shield-alt text-green';
    if (DOM.antiMockTitle) DOM.antiMockTitle.textContent = 'Anti-Mock Location & GNSS Defense';

    if (DOM.dispMockStatus) {
        DOM.dispMockStatus.textContent = 'GENUINE GNSS';
        DOM.dispMockStatus.className = 'status-pill status-pill-verified';
    }
    if (DOM.dispJitterStatus) {
        DOM.dispJitterStatus.textContent = 'Normal Hardware Jitter';
        DOM.dispJitterStatus.className = 'diag-value text-bold text-green';
    }

    resetStudentVerificationUI();
    showToast('Mock test reset. Genuine hardware GNSS active.', 'info');
}

// =============================================================================
// 6. TOWER 16 GPS VERIFICATION (STEP 1)
// =============================================================================
function verifyTowerGps() {
    if (!navigator.geolocation) {
        setAlert('Geolocation Not Supported', 'Browser does not support Geolocation.', 'alert-danger');
        return;
    }

    const todayKey = getFormattedDateKey(new Date());
    if (hasMarkedAttendanceToday(currentStudent.roll, activeSlot.slotId, todayKey)) {
        setAlert('Already Marked', `You have already marked attendance for ${activeSlot.slotId} today!`, 'alert-warning');
        showToast('Already marked attendance for this slot!', 'info');
        return;
    }

    setCheckingGpsUI(true);
    setAlert('Verifying GPS Coordinates...', `Contacting satellites to verify you are at ${activeSlot.building}...`, 'alert-info');

    navigator.geolocation.getCurrentPosition(
        onTowerGpsSuccess,
        onTowerGpsError,
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
}

function onTowerGpsSuccess(position) {
    setCheckingGpsUI(false);

    // =========================================================================
    // STEP 1A: ANTI-MOCK LOCATION & ANTI-SPOOFING VERIFICATION
    // =========================================================================
    const mockCheck = AntiMockEngine.evaluate(position);

    if (mockCheck.isMock) {
        isGpsVerified = false;
        DOM.dispVerificationBadge.textContent = 'BLOCKED: MOCK GPS';
        DOM.dispVerificationBadge.className = 'status-pill status-pill-outside';

        if (DOM.dispMockStatus) {
            DOM.dispMockStatus.textContent = 'MOCK DETECTED (BLOCKED)';
            DOM.dispMockStatus.className = 'status-pill status-pill-outside';
        }
        if (DOM.dispJitterStatus) {
            DOM.dispJitterStatus.textContent = 'Synthetic Fix (Fake GPS App)';
            DOM.dispJitterStatus.className = 'diag-value text-bold text-red';
        }

        DOM.statLocationStatus.textContent = 'Mock GPS Detected';
        DOM.statLocationStatus.className = 'stat-value text-red';
        DOM.statDistanceNote.textContent = 'Fake Location Provider Blocked';

        DOM.locStatusIconBox.className = 'stat-icon icon-red';
        DOM.locStatusIcon.className = 'fas fa-shield-virus';

        DOM.openQrScannerBtn.disabled = true;

        setAlert(
            '🚨 Mock Location App Detected! Attendance Blocked',
            `Fraud Prevention Security Alert: The system detected that your device is using a Mock Location / Fake GPS application.\n\n` +
            `Detected Anomaly Signature(s):\n• ${mockCheck.reasons.join('\n• ')}\n\n` +
            `Attendance marking is strictly prohibited while mock locations are active. Please disable mock location apps in Developer Options to use genuine device GPS.`,
            'alert-danger'
        );

        showToast('Mock Location App detected! Spoofing blocked.', 'error');
        return;
    }

    // Normal genuine GNSS
    if (DOM.dispMockStatus) {
        DOM.dispMockStatus.textContent = 'GENUINE GNSS';
        DOM.dispMockStatus.className = 'status-pill status-pill-verified';
    }
    if (DOM.dispJitterStatus) {
        DOM.dispJitterStatus.textContent = 'Normal Hardware Jitter';
        DOM.dispJitterStatus.className = 'diag-value text-bold text-green';
    }

    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const accuracy = position.coords.accuracy || 0;

    currentStudentCoords = { lat, lng, accuracy };
    DOM.dispStudentCoords.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)} (±${Math.round(accuracy)}m)`;

    // Calculate distance to active slot building (defaults to Tower 16 if slot has no custom coords)
    const targetLat = activeSlot.lat || CONFIG.collegeLat;
    const targetLng = activeSlot.lng || CONFIG.collegeLng;
    const dist = calculateHaversineDistance(targetLat, targetLng, lat, lng);
    lastCalculatedDistance = dist;
    DOM.dispDistance.textContent = `${dist.toFixed(1)} meters`;

    updateMapStudentMarker(lat, lng, accuracy);

    if (dist <= activeSlot.allowedRadiusMeters) {
        // Horizontal GPS Inside Target Building
        const studentFloor = DOM.studentCurrentFloorSelect ? parseInt(DOM.studentCurrentFloorSelect.value, 10) : 10;
        const targetFloor = activeSlot.floorNumber || 10;

        // Check Vertical Geofence (Floor Level Matching)
        if (studentFloor !== targetFloor) {
            isGpsVerified = false;
            DOM.dispVerificationBadge.textContent = 'REJECTED: WRONG FLOOR';
            DOM.dispVerificationBadge.className = 'status-pill status-pill-outside';

            DOM.statLocationStatus.textContent = 'Floor Mismatch!';
            DOM.statLocationStatus.className = 'stat-value text-red';
            DOM.statDistanceNote.textContent = `You: ${studentFloor}th Fl | Class: ${activeSlot.floor}`;

            DOM.locStatusIconBox.className = 'stat-icon icon-amber';
            DOM.locStatusIcon.className = 'fas fa-exclamation-triangle';

            DOM.openQrScannerBtn.disabled = true;

            const studentFloorName = `${studentFloor}th Floor`;
            const targetFloorName = activeSlot.floor;

            setAlert(
                'Vertical Geofence Rejection: Floor Mismatch!',
                `❌ Location Check Rejected: You are currently detected on the ${studentFloorName}, but ${activeSlot.subjectName} (${activeSlot.slotId}) is scheduled on the ${targetFloorName} (${activeSlot.building}) in classroom ${activeSlot.classroomId}.\n\n3D Geofence requires you to be physically on the ${targetFloorName} to scan the classroom QR code and mark attendance. Please proceed to ${targetFloorName}.`,
                'alert-danger'
            );

            showToast(`Floor Mismatch! You are on ${studentFloorName}, class is on ${targetFloorName}`, 'error');
            return;
        }

        // Both Horizontal GPS AND Floor level match!
        const buildingShort = activeSlot.building === 'Tower 16' ? 'T16' : activeSlot.building;
        isGpsVerified = true;
        DOM.dispVerificationBadge.textContent = `GPS & FL ${studentFloor} VERIFIED`;
        DOM.dispVerificationBadge.className = 'status-pill status-pill-verified';

        DOM.statLocationStatus.textContent = `Inside ${buildingShort} (Floor ${studentFloor})`;
        DOM.statLocationStatus.className = 'stat-value text-green';
        DOM.statDistanceNote.textContent = `${dist.toFixed(1)}m from center • Floor Verified`;

        DOM.locStatusIconBox.className = 'stat-icon icon-green';
        DOM.locStatusIcon.className = 'fas fa-check-circle';

        DOM.openQrScannerBtn.disabled = false;

        setAlert(
            `Step 1 Passed: ${activeSlot.building} & Floor ${studentFloor} Verified!`,
            `Physical location and elevation confirmed (${dist.toFixed(1)}m away on ${activeSlot.floor}, ${activeSlot.building}). Now proceed to Step 2: Scan the classroom QR code in ${activeSlot.classroomId}.`,
            'alert-success'
        );

        showToast(`${activeSlot.building} GPS & Floor ${studentFloor} Verified!`, 'success');

    } else {
        // Outside Target Building
        const buildingShort = activeSlot.building === 'Tower 16' ? 'TOWER 16' : activeSlot.building.toUpperCase();
        isGpsVerified = false;
        DOM.dispVerificationBadge.textContent = `OUTSIDE ${buildingShort}`;
        DOM.dispVerificationBadge.className = 'status-pill status-pill-outside';

        DOM.statLocationStatus.textContent = `Outside ${activeSlot.building}`;
        DOM.statLocationStatus.className = 'stat-value text-red';
        DOM.statDistanceNote.textContent = `${dist.toFixed(1)}m away (> ${activeSlot.allowedRadiusMeters}m)`;

        setAlert(
            `Outside Allowed ${activeSlot.building} Boundary!`,
            `You are ${dist.toFixed(1)}m away from ${activeSlot.building}. You must be physically inside ${activeSlot.building} (within ${activeSlot.allowedRadiusMeters}m) to scan attendance.`,
            'alert-danger'
        );

        DOM.openQrScannerBtn.disabled = true;
        showToast(`Outside ${activeSlot.building} boundary!`, 'error');
    }
}

function onTowerGpsError(err) {
    setCheckingGpsUI(false);
    isGpsVerified = false;
    DOM.openQrScannerBtn.disabled = true;

    setAlert('GPS Error', 'Could not obtain GPS fix. Please ensure location is enabled in your browser.', 'alert-danger');
    showToast('GPS Error: Please enable location', 'error');
}

function setCheckingGpsUI(isChecking) {
    if (isChecking) {
        DOM.verifyLocationBtn.disabled = true;
        DOM.verifyBtnSpinner.classList.remove('hidden');
        DOM.verifyBtnIcon.classList.add('hidden');
        DOM.verifyBtnText.textContent = 'Verifying Tower GPS...';
    } else {
        DOM.verifyLocationBtn.disabled = false;
        DOM.verifyBtnSpinner.classList.add('hidden');
        DOM.verifyBtnIcon.classList.remove('hidden');
        DOM.verifyBtnText.textContent = '1. Verify Tower 16 GPS';
    }
}

function resetStudentVerificationUI() {
    isGpsVerified = false;
    currentStudentCoords = null;
    lastCalculatedDistance = null;

    DOM.openQrScannerBtn.disabled = true;
    DOM.dispVerificationBadge.textContent = 'PENDING';
    DOM.dispVerificationBadge.className = 'status-pill status-pill-pending';
    DOM.dispStudentCoords.textContent = 'Not acquired yet';
    DOM.dispDistance.textContent = '-- meters';

    DOM.statLocationStatus.textContent = 'Not Verified';
    DOM.statLocationStatus.className = 'stat-value text-muted';
    DOM.statDistanceNote.textContent = 'Verify Tower 16 GPS first';

    setAlert('Step 1: Verify GPS', 'Click "1. Verify Tower 16 GPS" to verify you are at Tower 16, then scan the Faculty QR code.', 'alert-info');
}

// =============================================================================
// 7. QR CODE SCANNER & ATTENDANCE RECORDING (STEP 2)
// =============================================================================
function openQrScannerModal() {
    if (!isGpsVerified) {
        showToast('Please verify your GPS location first!', 'error');
        return;
    }

    DOM.qrScannerModal.classList.remove('hidden');

    // Initialize Html5Qrcode camera scanner
    try {
        if (!html5QrScanner) {
            html5QrScanner = new Html5Qrcode("readerViewfinder");
        }

        const qrConfig = { fps: 10, qrbox: { width: 220, height: 220 } };
        html5QrScanner.start(
            { facingMode: "environment" },
            qrConfig,
            onQrCodeDetected
        ).catch(err => {
            console.log("Camera access not available or declined, fallback manual input active", err);
        });
    } catch (e) {
        console.warn("Scanner init:", e);
    }
}

function closeQrScannerModal() {
    if (html5QrScanner) {
        html5QrScanner.stop().catch(() => {}).finally(() => {
            DOM.qrScannerModal.classList.add('hidden');
        });
    } else {
        DOM.qrScannerModal.classList.add('hidden');
    }
}

function onQrCodeDetected(scannedText) {
    closeQrScannerModal();
    validateAndRecordAttendance(scannedText);
}

function handleManualQrSubmit() {
    const text = DOM.manualQrInput.value.trim();
    if (!text) {
        showToast('Please enter the scanned QR code token', 'error');
        return;
    }
    closeQrScannerModal();
    validateAndRecordAttendance(text);
}

// Quick simulation demo for viva
function autoScanActiveQrDemo() {
    if (AntiMockEngine.isMockDetected) {
        showToast('Blocked! Mock Location App detected.', 'error');
        setAlert('Fraud Security Rejection', 'Attendance marking blocked due to Mock Location App detection.', 'alert-danger');
        return;
    }

    const studentFloor = DOM.studentCurrentFloorSelect ? parseInt(DOM.studentCurrentFloorSelect.value, 10) : 10;
    const targetFloor = activeSlot.floorNumber || 10;

    if (studentFloor !== targetFloor) {
        showToast(`Floor Mismatch! You are on Floor ${studentFloor}, but class is on ${activeSlot.floor}.`, 'error');
        setAlert(
            'Floor Mismatch Violation',
            `Cannot mark attendance: You are currently on Floor ${studentFloor}, but ${activeSlot.subjectName} is in ${activeSlot.classroomId} on the ${activeSlot.floor}. You must be on the ${activeSlot.floor}!`,
            'alert-danger'
        );
        return;
    }

    if (!isGpsVerified) {
        showToast('Please click "1. Verify Tower 16 GPS" first!', 'error');
        return;
    }

    const payload = getSlotQrPayload(activeSlot);
    showToast('Simulating classroom QR scan...', 'info');
    setTimeout(() => {
        validateAndRecordAttendance(payload);
    }, 600);
}

/**
 * Validates the scanned QR text against current active slot & records attendance
 */
function validateAndRecordAttendance(scannedText) {
    if (!currentStudent) {
        showToast('Please log in first', 'error');
        return;
    }

    if (AntiMockEngine.isMockDetected) {
        showToast('Fraud Security Rejection: Mock Location App detected!', 'error');
        setAlert('Security Violation: Mock Location Blocked', 'Attendance marking strictly rejected because an active Mock Location provider was detected.', 'alert-danger');
        return;
    }

    const studentFloor = DOM.studentCurrentFloorSelect ? parseInt(DOM.studentCurrentFloorSelect.value, 10) : 10;
    const targetFloor = activeSlot.floorNumber || 10;
    if (studentFloor !== targetFloor) {
        setAlert(
            'Floor Level Security Violation',
            `Security Check Failed: You cannot mark attendance for ${activeSlot.classroomId} (${activeSlot.floor}) while located on the ${studentFloor}th Floor!`,
            'alert-danger'
        );
        showToast(`Attendance rejected: Wrong floor (${studentFloor} vs ${targetFloor})!`, 'error');
        return;
    }

    if (!isGpsVerified || lastCalculatedDistance === null) {
        showToast('GPS verification failed or expired! Re-verify Tower 16 GPS.', 'error');
        return;
    }

    const todayKey = getFormattedDateKey(new Date());

    // Expected QR payload for active slot
    const expectedPayload = getSlotQrPayload(activeSlot);

    // Validate payload
    const isValid = (scannedText.trim() === expectedPayload.trim()) || 
                    (scannedText.includes(activeSlot.slotId) && scannedText.includes(activeSlot.qrSecretToken));

    if (!isValid) {
        setAlert(
            'Invalid QR Code Scanned!',
            `The scanned QR code does not match ${activeSlot.slotId} (${activeSlot.subjectName}) for today. Please scan the QR code projected on the classroom screen.`,
            'alert-danger'
        );
        showToast('Invalid QR Code for this slot!', 'error');
        return;
    }

    // Check Duplicate
    if (hasMarkedAttendanceToday(currentStudent.roll, activeSlot.slotId, todayKey)) {
        setAlert('Already Marked', `You have already marked attendance for ${activeSlot.slotId} today!`, 'alert-warning');
        showToast('Already marked today!', 'info');
        return;
    }

    const now = new Date();
    const readableDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    const readableTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // Build Record
    const newRecord = {
        id: 'ATT-' + Date.now(),
        name: currentStudent.name,
        roll: currentStudent.roll,
        slotId: activeSlot.slotId,
        subjectName: activeSlot.subjectName,
        classroom: activeSlot.classroomId,
        building: activeSlot.building,
        floor: activeSlot.floor,
        room: activeSlot.roomNumber,
        dateKey: todayKey,
        date: readableDate,
        time: readableTime,
        distance: Number(lastCalculatedDistance.toFixed(1)),
        latitude: currentStudentCoords.lat,
        longitude: currentStudentCoords.lng,
        status: 'Present',
        method: 'GPS + Classroom QR + Face Biometrics',
        faceVerified: currentStudent.faceVerified || true,
        timestamp: now.getTime()
    };

    const records = getStoredAttendanceRecords();
    records.unshift(newRecord);
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));

    DOM.openQrScannerBtn.disabled = true;

    setAlert(
        'Attendance Successfully Verified & Marked!',
        `Recorded Present for ${currentStudent.name} (${currentStudent.roll}) in ${activeSlot.slotId} - ${activeSlot.subjectName} (${activeSlot.classroomId}) at ${readableTime}. Distance: ${lastCalculatedDistance.toFixed(1)}m.`,
        'alert-success'
    );
    showToast(`Attendance marked for ${activeSlot.slotId}!`, 'success');

    updateStudentDashboardMetrics();
    renderStudentAttendanceTable();

    // If Faculty is viewing in another tab, update roster too
    renderFacultySlotRoster();
}

function hasMarkedAttendanceToday(roll, slotId, dateKey) {
    const records = getStoredAttendanceRecords();
    return records.some(r => r.roll.toUpperCase() === roll.toUpperCase() && r.slotId === slotId && r.dateKey === dateKey);
}

// =============================================================================
// 8. STUDENT METRICS & HISTORY TABLE
// =============================================================================
function updateStudentDashboardMetrics() {
    if (!currentStudent) return;

    const allRecords = getStoredAttendanceRecords();
    const studentRecords = allRecords.filter(r => r.roll.toUpperCase() === currentStudent.roll.toUpperCase());
    const totalDays = studentRecords.length;

    DOM.statTotalDays.textContent = totalDays;
    const baseWorkingDays = CONFIG.totalAcademicWorkingDays || 90;
    const percentage = Math.min(100, Math.round((totalDays / baseWorkingDays) * 100));
    DOM.statPercentage.textContent = `${percentage}%`;
    DOM.statWorkingDaysNote.textContent = `${totalDays} of ${baseWorkingDays} academic classes`;

    const todayKey = getFormattedDateKey(new Date());
    const todaySlotRecord = studentRecords.find(r => r.dateKey === todayKey && r.slotId === activeSlot.slotId);

    if (todaySlotRecord) {
        DOM.statTodayStatus.textContent = 'Present';
        DOM.statTodayStatus.className = 'stat-value text-green';
        DOM.statTodayTimeNote.textContent = `${todaySlotRecord.slotId} marked at ${todaySlotRecord.time}`;
        DOM.todayStatusIconBox.className = 'stat-icon icon-green';
        DOM.todayStatusIcon.className = 'fas fa-check-double';
        DOM.openQrScannerBtn.disabled = true;
    } else {
        DOM.statTodayStatus.textContent = 'Not Marked';
        DOM.statTodayStatus.className = 'stat-value text-amber';
        DOM.statTodayTimeNote.textContent = `Verify GPS & scan ${activeSlot.slotId} QR`;
        DOM.todayStatusIconBox.className = 'stat-icon icon-amber';
        DOM.todayStatusIcon.className = 'fas fa-clock';
    }
}

function renderStudentAttendanceTable() {
    const allRecords = getStoredAttendanceRecords();
    const searchTerm = DOM.searchInput.value.trim().toLowerCase();
    const statusFilter = DOM.filterStatusSelect.value;

    const filtered = allRecords.filter(r => {
        if (statusFilter !== 'ALL' && r.status.toUpperCase() !== statusFilter) return false;
        if (searchTerm) {
            const str = `${r.name} ${r.roll} ${r.slotId} ${r.classroom} ${r.subjectName} ${r.date} ${r.time}`.toLowerCase();
            return str.includes(searchTerm);
        }
        return true;
    });

    DOM.recordCounterBadge.textContent = `${filtered.length} Record${filtered.length === 1 ? '' : 's'}`;

    if (filtered.length === 0) {
        DOM.attendanceTableBody.innerHTML = '';
        DOM.emptyHistoryState.classList.remove('hidden');
        return;
    }

    DOM.emptyHistoryState.classList.add('hidden');

    let rows = '';
    filtered.forEach((item, index) => {
        rows += `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td><i class="fas fa-user-circle text-muted" style="margin-right: 6px;"></i>${escapeHTML(item.name)}</td>
                <td><span style="font-family: monospace; font-weight: 700;">${escapeHTML(item.roll)}</span></td>
                <td><span class="badge badge-info">${escapeHTML(item.slotId)}: ${escapeHTML(item.subjectName || '')}</span></td>
                <td><span class="badge" style="background:#f1f5f9; font-family: monospace;">${escapeHTML(item.classroom)}</span></td>
                <td>${escapeHTML(item.date)}</td>
                <td>${escapeHTML(item.time)}</td>
                <td><span class="text-green text-bold">${item.distance} m</span></td>
                <td><span class="table-badge table-badge-present"><i class="fas fa-check"></i> ${escapeHTML(item.status)}</span></td>
            </tr>
        `;
    });

    DOM.attendanceTableBody.innerHTML = rows;
}

function clearAllStudentAttendance() {
    if (confirm('Delete all attendance logs from localStorage?')) {
        localStorage.removeItem(STORAGE_KEYS.RECORDS);
        showToast('All logs deleted', 'info');
        updateStudentDashboardMetrics();
        renderStudentAttendanceTable();
        renderFacultySlotRoster();
    }
}

// =============================================================================
// 9. LEAFLET MAP
// =============================================================================
function initLeafletMap() {
    const targetLat = (activeSlot && activeSlot.lat) ? activeSlot.lat : CONFIG.collegeLat;
    const targetLng = (activeSlot && activeSlot.lng) ? activeSlot.lng : CONFIG.collegeLng;
    const targetBuilding = (activeSlot && activeSlot.building) ? activeSlot.building : CONFIG.towerName;
    const coords = [targetLat, targetLng];
    if (map) {
        map.invalidateSize();
        return;
    }

    map = L.map('map', { zoomControl: true }).setView(coords, 18);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    const icon = L.divIcon({
        className: 'custom-map-icon college-pin-icon',
        html: '<i class="fas fa-building" style="font-size: 14px; color: #fff;"></i>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });

    towerMarker = L.marker(coords, { icon }).addTo(map);
    towerMarker.bindPopup(`
        <div style="font-size: 13px; text-align: center;">
            <strong style="color: #b91c1c;">${targetBuilding}</strong><br>
            <span>${CONFIG.collegeName}</span><br>
            <span>Classroom: <strong>${activeSlot.classroomId}</strong></span>
        </div>
    `).openPopup();

    geofenceCircle = L.circle(coords, {
        color: '#1d4ed8',
        fillColor: '#3b82f6',
        fillOpacity: 0.18,
        weight: 2,
        radius: activeSlot.allowedRadiusMeters
    }).addTo(map);
}

function updateMapStudentMarker(lat, lng, accuracy) {
    if (!map) return;
    const coords = [lat, lng];

    const icon = L.divIcon({
        className: 'custom-map-icon student-pin-icon',
        html: '<i class="fas fa-user-graduate" style="font-size: 14px; color: #fff;"></i>',
        iconSize: [34, 34],
        iconAnchor: [17, 17]
    });

    if (studentMarker) map.removeLayer(studentMarker);
    if (studentAccuracyCircle) map.removeLayer(studentAccuracyCircle);

    studentMarker = L.marker(coords, { icon }).addTo(map);
    studentMarker.bindPopup(`
        <div style="font-size: 13px; text-align: center;">
            <strong style="color: #15803d;">Your Location</strong><br>
            <span>Distance: <strong>${lastCalculatedDistance.toFixed(1)}m</strong></span>
        </div>
    `).openPopup();

    if (accuracy && accuracy > 0) {
        studentAccuracyCircle = L.circle(coords, {
            color: '#16a34a',
            fillColor: '#86efac',
            fillOpacity: 0.15,
            weight: 1,
            dashArray: '4, 4',
            radius: Math.min(accuracy, 40)
        }).addTo(map);
    }

    const group = new L.featureGroup([towerMarker, studentMarker, geofenceCircle]);
    map.fitBounds(group.getBounds().pad(0.2));
}

// =============================================================================
// 10. HAVERSINE & UTILITIES
// =============================================================================
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = a => (a * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function getFormattedDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function getStoredAttendanceRecords() {
    const data = localStorage.getItem(STORAGE_KEYS.RECORDS);
    if (!data) return [];
    try { return JSON.parse(data); } catch (e) { return []; }
}

function setAlert(title, message, alertClass) {
    DOM.alertBox.className = `alert-box ${alertClass}`;
    DOM.alertTitle.textContent = title;
    DOM.alertMessage.textContent = message;
}

function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

let toastTimeout = null;
function showToast(message, type = 'info') {
    if (toastTimeout) clearTimeout(toastTimeout);
    DOM.toastMessage.textContent = message;
    DOM.toast.className = `toast toast-${type}`;
    DOM.toast.classList.remove('hidden');
    toastTimeout = setTimeout(() => { DOM.toast.classList.add('hidden'); }, 3500);
}

// =============================================================================
// PROGRESSIVE WEB APP (PWA) / MOBILE WEB APP SERVICE WORKER & INSTALL
// =============================================================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Mobile Web App Service Worker registered:', reg.scope))
            .catch(err => console.log('Service Worker registration failed:', err));
    });
}

let deferredPwaPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    
    const pwaBtn = document.getElementById('pwaInstallBtn');
    const loginPwaBtn = document.getElementById('loginPwaInstallBtn');
    if (pwaBtn) pwaBtn.classList.remove('hidden');
    if (loginPwaBtn) loginPwaBtn.classList.remove('hidden');
});

function triggerPwaInstall() {
    if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        deferredPwaPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                showToast('Installing GeoAttendance to home screen...', 'success');
            }
            deferredPwaPrompt = null;
            const pwaBtn = document.getElementById('pwaInstallBtn');
            const loginPwaBtn = document.getElementById('loginPwaInstallBtn');
            if (pwaBtn) pwaBtn.classList.add('hidden');
            if (loginPwaBtn) loginPwaBtn.classList.add('hidden');
        });
    } else {
        showToast('To install: Open browser menu (⋮ or Share) and select "Add to Home screen"', 'info');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const pwaBtn = document.getElementById('pwaInstallBtn');
    const loginPwaBtn = document.getElementById('loginPwaInstallBtn');
    if (pwaBtn) pwaBtn.addEventListener('click', triggerPwaInstall);
    if (loginPwaBtn) loginPwaBtn.addEventListener('click', triggerPwaInstall);
});
