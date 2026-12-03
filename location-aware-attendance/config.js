// =============================================================================
// COLLEGE, FACULTY & CLASSROOM SLOTS CONFIGURATION
// Saveetha School of Engineering - Department of Computer Science & Engineering
// =============================================================================

const COLLEGE_CONFIG = {
    // Institution Details
    collegeName: "Saveetha School of Engineering",
    campusDepartment: "Department of Computer Science & Engineering",

    // Tower 16 (Academic & Tech Block) GPS Coordinates
    collegeLat: 13.02650,
    collegeLng: 80.01702,
    towerName: "Tower 16 (T16)",

    // Base Ground Elevation (Sea level approx at campus = 20m, 3.5m per floor)
    baseGroundAltitudeMeters: 20.0,
    floorHeightMeters: 3.5,

    // Faculty & Admin Portal Credentials
    faculty: {
        id: "FACULTY01",
        password: "admin",
        name: "Dr. K. Ramesh, M.E., Ph.D.",
        designation: "Associate Professor / CSE"
    },

    // Daily Lecture & Lab Slots with Multi-Floor Classrooms in Tower 16
    slots: [
        {
            slotId: "SLOT-A",
            slotLabel: "Slot A (08:30 AM - 09:30 AM)",
            subjectCode: "CS8601",
            subjectName: "Mobile Computing",
            classroomId: "T16-F10-R08",
            building: "Tower 16",
            floor: "10th Floor",
            floorNumber: 10,
            expectedAltitude: 55.0,
            wifiBssid: "SSE-T16-AP-F10",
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
            floorNumber: 10,
            expectedAltitude: 55.0,
            wifiBssid: "SSE-T16-AP-F10",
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
            floorNumber: 9,
            expectedAltitude: 51.5,
            wifiBssid: "SSE-T16-AP-F09",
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
            floorNumber: 8,
            expectedAltitude: 48.0,
            wifiBssid: "SSE-T16-AP-F08",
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
            floorNumber: 7,
            expectedAltitude: 44.5,
            wifiBssid: "SSE-T16-AP-F07",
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
            floorNumber: 6,
            expectedAltitude: 41.0,
            wifiBssid: "SSE-T16-AP-F06",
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
            floorNumber: 11,
            expectedAltitude: 58.5,
            wifiBssid: "SSE-T16-AP-F11",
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
            floorNumber: 5,
            expectedAltitude: 37.5,
            wifiBssid: "SSE-T16-AP-F05",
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

    // Default Academic Days
    totalAcademicWorkingDays: 90,

    // 3 Authorized Registered Students for Front Camera Biometric Recognition
    // Only these 3 persons are granted access; any other face is strictly rejected.
    authorizedProfiles: [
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
    ]
};
