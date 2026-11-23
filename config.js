// =============================================================================
// COLLEGE, FACULTY & CLASSROOM SLOTS CONFIGURATION
// Saveetha Engineering College - Department of Computer Science & Engineering
// =============================================================================

const COLLEGE_CONFIG = {
    // Institution Details
    collegeName: "Saveetha Engineering College",
    campusDepartment: "Department of Computer Science & Engineering",

    // Tower 16 (Academic & Tech Block) GPS Coordinates
    collegeLat: 13.02650,
    collegeLng: 80.01702,
    towerName: "Tower 16 (T16)",

    // Faculty & Admin Portal Credentials
    faculty: {
        id: "FACULTY01",
        password: "admin",
        name: "Dr. K. Ramesh, M.E., Ph.D.",
        designation: "Associate Professor / CSE"
    },

    // Daily Lecture Slots (Slot A - Slot D)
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
            classroomId: "T16-F10-R08",
            building: "Tower 16",
            floor: "10th Floor",
            roomNumber: "Room 08",
            allowedRadiusMeters: 45,
            qrSecretToken: "SLOTB-CC-1008"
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
        }
    ],

    // Default Academic Days
    totalAcademicWorkingDays: 90
};
