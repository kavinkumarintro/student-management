// =============================================
//  APP — Student Management System
// =============================================

let students = loadStudents();
let editingId = null;
let deleteTargetId = null;

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  setDate();
  navigate('dashboard');
  bindNav();
  bindSearch();
  bindHamburger();
});

function setDate() {
  const d = new Date();
  document.getElementById('today-date').textContent =
    d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
}

// ---- Navigation ----
function bindNav() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(el.dataset.page);
      closeSidebar();
    });
  });
}

function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById('page-' + page)?.classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');

  const titles = { dashboard:'Dashboard', students:'Students', 'add-student':'Add Student', grades:'Grades' };
  document.getElementById('page-title').textContent = titles[page] || page;

  if (page === 'dashboard')   renderDashboard();
  if (page === 'students')    renderStudentsTable();
  if (page === 'add-student') prepareForm();
  if (page === 'grades')      renderGrades();
}

// ---- Hamburger ----
function bindHamburger() {
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('show');
  });
  document.getElementById('overlay').addEventListener('click', closeSidebar);
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

// ---- DASHBOARD ----
function renderDashboard() {
  students = loadStudents();

  document.getElementById('total-students').textContent = students.length;

  const grades = students.filter(s => s.grade).map(s => s.grade);
  const avg = grades.length ? (grades.reduce((a,b) => a+b, 0)/grades.length).toFixed(1) : '—';
  document.getElementById('avg-grade').textContent = avg;

  const top = students.filter(s => s.grade).sort((a,b) => b.grade - a.grade)[0];
  document.getElementById('top-student').textContent = top ? top.name.split(' ')[0] : '—';

  // Recent 5
  const tbody = document.getElementById('recent-tbody');
  const recent = [...students].slice(-5).reverse();
  tbody.innerHTML = recent.map(s => `
    <tr>
      <td>${s.name}</td>
      <td><code style="font-size:11px;background:var(--bg);padding:2px 6px;border-radius:4px">${s.roll}</code></td>
      <td>${s.dept}</td>
      <td><span class="grade-pill ${gradeClass(s.grade)}">${gradeLabel(s.grade)}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="4" class="empty-state">No students yet.</td></tr>';

  // Dept chart
  renderDeptChart();
}

function renderDeptChart() {
  const depts = {};
  students.forEach(s => { depts[s.dept] = (depts[s.dept] || 0) + 1; });
  const max = Math.max(...Object.values(depts), 1);
  const colors = ['var(--blue)','var(--green)','var(--purple)','var(--orange)','#f72585'];

  document.getElementById('dept-chart').innerHTML = Object.entries(depts).map(([d,c], i) => `
    <div class="dept-row">
      <div class="dept-label">
        <span>${d}</span><span>${c}</span>
      </div>
      <div class="dept-bar-bg">
        <div class="dept-bar-fill" style="width:${(c/max)*100}%;background:${colors[i % colors.length]}"></div>
      </div>
    </div>
  `).join('') || '<p style="color:var(--muted);font-size:13px">No data yet.</p>';
}

// ---- STUDENTS TABLE ----
function renderStudentsTable(filter = '') {
  students = loadStudents();
  const list = filter
    ? students.filter(s =>
        s.name.toLowerCase().includes(filter.toLowerCase()) ||
        s.roll.toLowerCase().includes(filter.toLowerCase()))
    : students;

  const tbody = document.getElementById('students-tbody');
  document.getElementById('no-students').style.display = list.length ? 'none' : 'block';

  tbody.innerHTML = list.map(s => `
    <tr>
      <td><code style="font-size:11px;background:var(--bg);padding:2px 6px;border-radius:4px">${s.roll}</code></td>
      <td><strong>${s.name}</strong></td>
      <td>${s.dept}</td>
      <td style="color:var(--muted)">${s.email}</td>
      <td><span class="grade-pill ${gradeClass(s.grade)}">${gradeLabel(s.grade)} ${s.grade ? `(${s.grade})` : ''}</span></td>
      <td>
        <button class="action-btn edit-btn" onclick="editStudent(${s.id})">Edit</button>
        <button class="action-btn delete-btn" onclick="promptDelete(${s.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function bindSearch() {
  document.getElementById('search-input').addEventListener('input', e => {
    renderStudentsTable(e.target.value);
  });
}

// ---- ADD / EDIT FORM ----
function prepareForm() {
  if (!editingId) clearForm();
}

function saveStudent() {
  const name  = document.getElementById('f-name').value.trim();
  const roll  = document.getElementById('f-roll').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  const dept  = document.getElementById('f-dept').value;
  const year  = document.getElementById('f-year').value;
  const grade = parseFloat(document.getElementById('f-grade').value);
  const addr  = document.getElementById('f-address').value.trim();

  const msg = document.getElementById('form-message');

  if (!name || !roll || !email || !dept) {
    msg.textContent = '⚠ Please fill all required fields.';
    msg.className = 'form-message error';
    return;
  }

  students = loadStudents();

  if (editingId) {
    const idx = students.findIndex(s => s.id === editingId);
    if (idx > -1) {
      students[idx] = { ...students[idx], name, roll, email, phone, dept, year, grade: isNaN(grade)?null:grade, address: addr };
    }
    msg.textContent = '✅ Student updated successfully!';
    editingId = null;
    document.getElementById('form-title').textContent = 'Add New Student';
    document.getElementById('save-btn').textContent = 'Save Student';
  } else {
    const duplicate = students.find(s => s.roll === roll);
    if (duplicate) {
      msg.textContent = '⚠ Roll number already exists.';
      msg.className = 'form-message error';
      return;
    }
    students.push({ id: getNextId(students), name, roll, email, phone, dept, year, grade: isNaN(grade)?null:grade, address: addr });
    msg.textContent = '✅ Student added successfully!';
  }

  msg.className = 'form-message success';
  saveStudents(students);
  clearForm();
  setTimeout(() => { msg.textContent = ''; }, 3000);
}

function editStudent(id) {
  students = loadStudents();
  const s = students.find(st => st.id === id);
  if (!s) return;

  editingId = id;
  navigate('add-student');
  document.getElementById('form-title').textContent = 'Edit Student';
  document.getElementById('save-btn').textContent = 'Update Student';

  document.getElementById('f-name').value  = s.name;
  document.getElementById('f-roll').value  = s.roll;
  document.getElementById('f-email').value = s.email;
  document.getElementById('f-phone').value = s.phone || '';
  document.getElementById('f-dept').value  = s.dept;
  document.getElementById('f-year').value  = s.year;
  document.getElementById('f-grade').value = s.grade || '';
  document.getElementById('f-address').value = s.address || '';
}

function clearForm() {
  ['f-name','f-roll','f-email','f-phone','f-dept','f-year','f-grade','f-address']
    .forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('form-message').textContent = '';
  if (!editingId) {
    document.getElementById('form-title').textContent = 'Add New Student';
    document.getElementById('save-btn').textContent = 'Save Student';
  }
}

// ---- DELETE ----
function promptDelete(id) {
  deleteTargetId = id;
  document.getElementById('modal-overlay').classList.add('show');
  document.getElementById('confirm-delete').onclick = confirmDelete;
}

function confirmDelete() {
  students = loadStudents();
  students = students.filter(s => s.id !== deleteTargetId);
  saveStudents(students);
  closeModal();
  renderStudentsTable(document.getElementById('search-input').value);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('show');
  deleteTargetId = null;
}

// ---- GRADES ----
function renderGrades() {
  students = loadStudents();
  const filter = document.getElementById('grade-filter').value;
  const list = filter ? students.filter(s => s.dept === filter) : students;
  const ranked = [...list].filter(s => s.grade).sort((a,b) => b.grade - a.grade);

  // Summary bars
  const bands = { 'O (9–10)':0, 'A+ (8–9)':0, 'A (7–8)':0, 'B+ (6–7)':0, 'B (5–6)':0, 'C (<5)':0 };
  students.forEach(s => {
    if (!s.grade) return;
    if (s.grade >= 9) bands['O (9–10)']++;
    else if (s.grade >= 8) bands['A+ (8–9)']++;
    else if (s.grade >= 7) bands['A (7–8)']++;
    else if (s.grade >= 6) bands['B+ (6–7)']++;
    else if (s.grade >= 5) bands['B (5–6)']++;
    else bands['C (<5)']++;
  });

  document.getElementById('grade-bars').innerHTML = Object.entries(bands).map(([label, count]) => `
    <div class="grade-bar-item">
      <span class="grade-bar-num">${count}</span>
      <span class="grade-bar-label">${label}</span>
    </div>
  `).join('');

  // Ranked table
  document.getElementById('grade-tbody').innerHTML = ranked.map((s, i) => `
    <tr>
      <td><strong>${s.name}</strong></td>
      <td><code style="font-size:11px;background:var(--bg);padding:2px 6px;border-radius:4px">${s.roll}</code></td>
      <td>${s.dept}</td>
      <td><span class="grade-pill ${gradeClass(s.grade)}">${s.grade} — ${gradeLabel(s.grade)}</span></td>
      <td>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</td>
    </tr>
  `).join('') || '<tr><td colspan="5" class="empty-state">No grade data available.</td></tr>';
}
