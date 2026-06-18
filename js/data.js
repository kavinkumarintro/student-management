// =============================================
//  DATA STORE — Student Management System
//  Persistent via localStorage
// =============================================

const DB_KEY = 'sms_students';

const SAMPLE_STUDENTS = [
  { id: 1, name: 'Pavithra M',    roll: 'BCA2024001', email: 'pavimapavi625@gmail.com', phone: '9789280978', dept: 'BCA',                   year: '2nd Year', grade: 8.5,  address: 'Erode, Tamil Nadu' },
  { id: 2, name: 'Ananya R',      roll: 'BCA2024002', email: 'ananya@example.com',       phone: '9876543210', dept: 'BCA',                   year: '1st Year', grade: 9.1,  address: 'Dharmapuri, Tamil Nadu' },
  { id: 3, name: 'Karthik S',     roll: 'BSC2024001', email: 'karthik@example.com',      phone: '9123456780', dept: 'BSc Computer Science',  year: '3rd Year', grade: 7.4,  address: 'Salem, Tamil Nadu' },
  { id: 4, name: 'Divya P',       roll: 'BSC2024002', email: 'divya@example.com',        phone: '9234567890', dept: 'BSc Computer Science',  year: '2nd Year', grade: 8.8,  address: 'Coimbatore, Tamil Nadu' },
  { id: 5, name: 'Ramesh K',      roll: 'BSIT2024001',email: 'ramesh@example.com',       phone: '9345678901', dept: 'BSc IT',                year: '1st Year', grade: 6.5,  address: 'Chennai, Tamil Nadu' },
  { id: 6, name: 'Meena L',       roll: 'BCA2024003',  email: 'meena@example.com',       phone: '9456789012', dept: 'BCA',                   year: '3rd Year', grade: 9.4,  address: 'Tirupur, Tamil Nadu' },
  { id: 7, name: 'Siva G',        roll: 'BCOM2024001', email: 'siva@example.com',        phone: '9567890123', dept: 'BCom',                  year: '2nd Year', grade: 7.0,  address: 'Madurai, Tamil Nadu' },
];

function loadStudents() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(SAMPLE_STUDENTS));
    return SAMPLE_STUDENTS;
  }
  return JSON.parse(raw);
}

function saveStudents(students) {
  localStorage.setItem(DB_KEY, JSON.stringify(students));
}

function getNextId(students) {
  return students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
}

function gradeLabel(g) {
  if (!g && g !== 0) return '—';
  if (g >= 9) return 'O';
  if (g >= 8) return 'A+';
  if (g >= 7) return 'A';
  if (g >= 6) return 'B+';
  if (g >= 5) return 'B';
  return 'C';
}

function gradeClass(g) {
  if (!g && g !== 0) return '';
  if (g >= 8) return 'grade-A';
  if (g >= 6.5) return 'grade-B';
  if (g >= 5) return 'grade-C';
  return 'grade-D';
}
