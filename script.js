/**
 * ATTENDANCE PRO - CORE LOGIC
 */

// --- 1. STATE MANAGEMENT ---
let state = {
    students: JSON.parse(localStorage.getItem('ap_students')) || [],
    attendance: JSON.parse(localStorage.getItem('ap_attendance')) || {},
    settings: JSON.parse(localStorage.getItem('ap_settings')) || {
        schoolName: 'Attendance Pro Institute',
        darkMode: false
    },
    activities: JSON.parse(localStorage.getItem('ap_activities')) || [],
    currentView: 'dashboard',
    currentDate: new Date().toISOString().split('T')[0]
};

// --- 2. CONSTANTS & DOM ---
const VIEWS = ['dashboard', 'students', 'attendance', 'reports', 'settings'];
const NAV_ITEMS = document.querySelectorAll('.nav-item[data-view]');
const VIEW_SECTIONS = document.querySelectorAll('.view-section');
const VIEW_TITLE = document.getElementById('view-title');
const TOAST_CONTAINER = document.getElementById('toast-container');

// Charts
let dashChart = null;
let reportClassChart = null;
let reportTrendChart = null;

// --- 3. INITIALIZATION ---
window.onload = () => {
    initApp();
};

function initApp() {
    // Set initial date
    document.getElementById('attendance-date').value = state.currentDate;
    updateDateDisplay();

    // Event Listeners: Navigation
    NAV_ITEMS.forEach(item => {
        item.addEventListener('click', () => switchView(item.dataset.view));
    });

    // Event Listeners: Theme
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    if (state.settings.darkMode) document.body.classList.add('dark-theme');

    // Event Listeners: Student Search
    document.getElementById('student-search').addEventListener('input', renderStudentsTable);

    // Event Listeners: Attendance
    document.getElementById('attendance-date').addEventListener('change', (e) => {
        state.currentDate = e.target.value;
        updateDateDisplay();
        renderAttendanceTable();
    });
    document.getElementById('mark-all-present').addEventListener('click', markAllPresent);
    document.getElementById('save-attendance-btn').addEventListener('click', saveAttendance);

    // Event Listeners: Modals
    document.getElementById('add-student-btn').onclick = () => openStudentModal();
    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('student-form').onsubmit = handleStudentSubmit;

    // Event Listeners: Reports
    document.getElementById('report-class').addEventListener('change', renderReports);
    document.getElementById('report-month').addEventListener('change', renderReports);

    // Event Listeners: Settings
    document.getElementById('save-settings-btn').onclick = saveSettings;
    document.getElementById('backup-data-btn').onclick = backupData;
    document.getElementById('restore-data-btn').onclick = () => document.getElementById('restore-file').click();
    document.getElementById('restore-file').onchange = restoreData;
    document.getElementById('clear-data-btn').onclick = clearAllData;

    // CSV Import Logic (New Buttons or reuse existing if added to index.html)
    // Adding a generic CSV import handler for the students view
    const importBtn = document.createElement('button');
    importBtn.className = 'btn btn-secondary';
    importBtn.innerHTML = '<i data-lucide="upload"></i> Import CSV';
    importBtn.onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.csv';
        input.onchange = importCSV;
        input.click();
    };
    document.querySelector('#view-students .actions-group').prepend(importBtn);

    // Initial Render
    switchView('dashboard');
    updateClassFilters();
    lucide.createIcons();
}

// --- 4. VIEW SWITCHING ---
function switchView(viewId) {
    if (!VIEWS.includes(viewId)) return;
    
    state.currentView = viewId;

    // Update Nav UI
    NAV_ITEMS.forEach(item => {
        item.classList.toggle('active', item.dataset.view === viewId);
    });

    // Update Sections UI
    VIEW_SECTIONS.forEach(section => {
        section.classList.toggle('active', section.id === `view-${viewId}`);
    });

    // Update Title
    VIEW_TITLE.innerText = viewId.charAt(0).toUpperCase() + viewId.slice(1);

    // Specific View Logic
    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'students') renderStudentsTable();
    if (viewId === 'attendance') renderAttendanceTable();
    if (viewId === 'reports') renderReports();
    if (viewId === 'settings') renderSettings();

    lucide.createIcons();
}

function updateDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateObj = new Date(state.currentDate);
    document.getElementById('current-date-display').innerText = dateObj.toLocaleDateString(undefined, options);
}

// --- 5. STUDENT MANAGEMENT ---
function renderStudentsTable() {
    const tbody = document.getElementById('students-list-body');
    const searchTerm = document.getElementById('student-search').value.toLowerCase();
    const classFilter = document.getElementById('class-filter-students').value;

    tbody.innerHTML = '';

    const filtered = state.students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchTerm) || 
                              s.id.toLowerCase().includes(searchTerm) || 
                              s.class.toLowerCase().includes(searchTerm);
        const matchesClass = !classFilter || s.class === classFilter;
        return matchesSearch && matchesClass;
    });

    filtered.forEach((s, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span style="font-weight: 700; color: var(--accent);">${s.id}</span></td>
            <td>${s.name}</td>
            <td><span class="btn btn-icon" style="font-size: 0.75rem; padding: 0.2rem 0.5rem;">${s.class}</span></td>
            <td>${s.rollNumber}</td>
            <td><span style="color: var(--text-light);">${s.contact || '-'}</span></td>
            <td>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-icon" onclick="openStudentModal(${index})" title="Edit"><i data-lucide="edit-3" style="width: 16px;"></i></button>
                    <button class="btn btn-icon btn-danger" onclick="deleteStudent(${index})" title="Delete"><i data-lucide="trash-2" style="width: 16px;"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

function openStudentModal(index = null) {
    const modal = document.getElementById('student-modal');
    const form = document.getElementById('student-form');
    const title = document.getElementById('modal-title');
    const editIndexInput = document.getElementById('edit-index');

    form.reset();
    if (index !== null) {
        const s = state.students[index];
        title.innerText = 'Edit Student';
        editIndexInput.value = index;
        document.getElementById('student-id').value = s.id;
        document.getElementById('student-name').value = s.name;
        document.getElementById('student-class').value = s.class;
        document.getElementById('student-roll').value = s.rollNumber;
        document.getElementById('student-contact').value = s.contact || '';
    } else {
        title.innerText = 'Add New Student';
        editIndexInput.value = '';
        // Auto-generate ID
        const nextId = state.students.length + 1;
        document.getElementById('student-id').value = `STD-${nextId.toString().padStart(3, '0')}`;
    }

    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('student-modal').classList.remove('active');
}

function handleStudentSubmit(e) {
    e.preventDefault();
    const editIndex = document.getElementById('edit-index').value;
    const studentData = {
        id: document.getElementById('student-id').value.trim(),
        name: document.getElementById('student-name').value.trim(),
        class: document.getElementById('student-class').value.trim(),
        rollNumber: document.getElementById('student-roll').value.trim(),
        contact: document.getElementById('student-contact').value.trim()
    };

    if (editIndex !== '') {
        state.students[editIndex] = studentData;
        addActivity(`Updated student: ${studentData.name}`);
        showToast('Student updated successfully');
    } else {
        if (state.students.find(s => s.id === studentData.id)) {
            showToast('Student ID already exists!', 'danger');
            return;
        }
        state.students.push(studentData);
        addActivity(`Added new student: ${studentData.name}`);
        showToast('Student added successfully');
    }

    saveState();
    closeModal();
    renderStudentsTable();
    updateClassFilters();
}

function deleteStudent(index) {
    if (confirm('Are you sure you want to delete this student?')) {
        const name = state.students[index].name;
        state.students.splice(index, 1);
        addActivity(`Deleted student: ${name}`);
        saveState();
        renderStudentsTable();
        updateClassFilters();
        showToast('Student removed');
    }
}

// --- 6. ATTENDANCE LOGIC ---
function renderAttendanceTable() {
    const tbody = document.getElementById('attendance-list-body');
    const classFilter = document.getElementById('class-filter-attendance').value;
    const date = state.currentDate;

    tbody.innerHTML = '';
    
    const filtered = state.students.filter(s => !classFilter || s.class === classFilter);

    filtered.forEach(s => {
        const status = (state.attendance[date] && state.attendance[date][s.id]) || 'Absent';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.id}</td>
            <td><strong>${s.name}</strong></td>
            <td>${s.class}</td>
            <td>
                <select class="status-select ${status.toLowerCase()}" onchange="updateLocalStatus('${s.id}', this.value)">
                    <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
                    <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
                    <option value="Late" ${status === 'Late' ? 'selected' : ''}>Late</option>
                </select>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function updateLocalStatus(studentId, status) {
    const date = state.currentDate;
    if (!state.attendance[date]) state.attendance[date] = {};
    state.attendance[date][studentId] = status;
    
    // Update select class for color feedback
    const select = event.target;
    select.className = `status-select ${status.toLowerCase()}`;
}

function markAllPresent() {
    const classFilter = document.getElementById('class-filter-attendance').value;
    const date = state.currentDate;
    if (!state.attendance[date]) state.attendance[date] = {};

    state.students.forEach(s => {
        if (!classFilter || s.class === classFilter) {
            state.attendance[date][s.id] = 'Present';
        }
    });
    renderAttendanceTable();
    showToast('All marked as Present');
}

function saveAttendance() {
    saveState();
    addActivity(`Attendance saved for ${state.currentDate}`);
    showToast('Attendance saved to storage');
}

// --- 7. DASHBOARD & REPORTS ---
function renderDashboard() {
    const date = state.currentDate;
    const records = state.attendance[date] || {};
    
    let stats = { total: state.students.length, present: 0, late: 0, absent: 0 };
    
    state.students.forEach(s => {
        const status = records[s.id] || 'Absent';
        if (status === 'Present') stats.present++;
        else if (status === 'Late') stats.late++;
        else stats.absent++;
    });

    document.getElementById('dash-total-students').innerText = stats.total;
    document.getElementById('dash-present-today').innerText = stats.present;
    document.getElementById('dash-late-today').innerText = stats.late;
    document.getElementById('dash-absent-today').innerText = stats.absent;

    renderDashChart(stats);
    renderRecentActivity();
}

function renderDashChart(stats) {
    const ctx = document.getElementById('dashAttendanceChart').getContext('2d');
    if (dashChart) dashChart.destroy();

    dashChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Present', 'Late', 'Absent'],
            datasets: [{
                data: [stats.present, stats.late, stats.absent],
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            },
            cutout: '70%'
        }
    });
}

function renderRecentActivity() {
    const list = document.getElementById('recent-activity-list');
    list.innerHTML = '';
    state.activities.slice(-5).reverse().forEach(act => {
        const li = document.createElement('li');
        li.className = 'activity-item';
        li.innerHTML = `
            <div class="activity-icon"><i data-lucide="info"></i></div>
            <div class="activity-content">
                <p>${act.msg}</p>
                <span>${act.time}</span>
            </div>
        `;
        list.appendChild(li);
    });
    lucide.createIcons();
}

// --- 8. REPORTS & CHARTS ---
function renderReports() {
    const tbody = document.getElementById('reports-list-body');
    const classFilter = document.getElementById('report-class').value;
    tbody.innerHTML = '';

    const filteredStudents = state.students.filter(s => !classFilter || s.class === classFilter);

    filteredStudents.forEach(s => {
        let totalDays = Object.keys(state.attendance).length;
        let presentDays = 0;
        
        Object.values(state.attendance).forEach(day => {
            if (day[s.id] === 'Present' || day[s.id] === 'Late') presentDays++;
        });

        const percent = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : '0.0';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.id}</td>
            <td><strong>${s.name}</strong></td>
            <td>${s.class}</td>
            <td>${totalDays}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="flex: 1; height: 8px; background: var(--bg-app); border-radius: 4px; overflow: hidden;">
                        <div style="width: ${percent}%; height: 100%; background: var(--accent);"></div>
                    </div>
                    <span style="font-weight: 700;">${percent}%</span>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    renderReportCharts();
}

function renderReportCharts() {
    // Class-wise Attendance Chart
    const ctxClass = document.getElementById('reportClassChart').getContext('2d');
    if (reportClassChart) reportClassChart.destroy();

    const classes = [...new Set(state.students.map(s => s.class))];
    const classData = classes.map(c => {
        const studentsInClass = state.students.filter(s => s.class === c);
        let totalPresent = 0;
        let totalPossible = studentsInClass.length * Object.keys(state.attendance).length;
        
        studentsInClass.forEach(s => {
            Object.values(state.attendance).forEach(day => {
                if (day[s.id] === 'Present' || day[s.id] === 'Late') totalPresent++;
            });
        });

        return totalPossible > 0 ? ((totalPresent / totalPossible) * 100).toFixed(1) : 0;
    });

    reportClassChart = new Chart(ctxClass, {
        type: 'bar',
        data: {
            labels: classes,
            datasets: [{
                label: 'Avg Attendance %',
                data: classData,
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: 'var(--accent)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

// --- 9. EXCEL (CSV) FEATURES ---
function importCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        const text = event.target.result;
        const rows = text.split('\n').slice(1);
        let importedCount = 0;
        
        rows.forEach(row => {
            const cols = row.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
            if (cols.length >= 4) {
                const [id, name, className, roll, contact] = cols;
                if (id && name && !state.students.find(s => s.id === id)) {
                    state.students.push({
                        id, name, class: className, rollNumber: roll, contact: contact || ''
                    });
                    importedCount++;
                }
            }
        });
        
        if (importedCount > 0) {
            saveState();
            updateClassFilters();
            renderStudentsTable();
            showToast(`Imported ${importedCount} students`);
            addActivity(`Imported ${importedCount} students via CSV`);
        } else {
            showToast('No new students imported', 'info');
        }
    };
    reader.readAsText(file);
}

// Add to initApp
// document.getElementById('import-btn').onclick = () => document.getElementById('csv-import').click();
// document.getElementById('csv-import').onchange = importCSV;

document.getElementById('export-report-btn').onclick = () => {
    let csv = 'Student ID,Name,Class,Roll Number,Attendance %\n';
    state.students.forEach(s => {
        let totalDays = Object.keys(state.attendance).length;
        let presentDays = 0;
        Object.values(state.attendance).forEach(day => {
            if (day[s.id] === 'Present' || day[s.id] === 'Late') presentDays++;
        });
        const percent = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : '0';
        csv += `"${s.id}","${s.name}","${s.class}","${s.rollNumber}","${percent}%"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Report exported to CSV');
};

// --- 10. SETTINGS & DATA ---
function saveSettings() {
    state.settings.schoolName = document.getElementById('setting-school-name').value;
    saveState();
    showToast('Settings saved');
}

function renderSettings() {
    document.getElementById('setting-school-name').value = state.settings.schoolName;
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    state.settings.darkMode = isDark;
    saveState();
    const icon = document.querySelector('#theme-toggle i');
    icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    lucide.createIcons();
}

function backupData() {
    const data = JSON.stringify(state);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Backup generated');
}

function restoreData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedState = JSON.parse(event.target.result);
            state = { ...state, ...importedState };
            saveState();
            location.reload();
        } catch (err) {
            showToast('Invalid backup file!', 'danger');
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (confirm('CRITICAL: This will delete ALL students and attendance records. Continue?')) {
        localStorage.clear();
        location.reload();
    }
}

// --- 9. HELPERS ---
function saveState() {
    localStorage.setItem('ap_students', JSON.stringify(state.students));
    localStorage.setItem('ap_attendance', JSON.stringify(state.attendance));
    localStorage.setItem('ap_settings', JSON.stringify(state.settings));
    localStorage.setItem('ap_activities', JSON.stringify(state.activities));
}

function addActivity(msg) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.activities.push({ msg, time });
    if (state.activities.length > 50) state.activities.shift();
    saveState();
}

function showToast(msg, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i data-lucide="info"></i> <span>${msg}</span>`;
    TOAST_CONTAINER.appendChild(toast);
    lucide.createIcons();
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function updateClassFilters() {
    const classes = [...new Set(state.students.map(s => s.class))].sort();
    const filters = ['class-filter-students', 'class-filter-attendance', 'report-class'];
    
    filters.forEach(id => {
        const select = document.getElementById(id);
        const currentVal = select.value;
        select.innerHTML = '<option value="">All Classes</option>';
        classes.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.innerText = c;
            select.appendChild(opt);
        });
        select.value = currentVal;
    });
}
