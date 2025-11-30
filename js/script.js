// JavaScript code remains exactly the same as in the original
// Data struktur untuk menyimpan tugas
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentEditingTaskId = null;

// Elemen DOM untuk Modal
const taskModal = document.getElementById('task-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const openModalMobile = document.getElementById('open-modal-mobile');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const modalTitle = document.getElementById('modal-title');
const submitTaskBtn = document.getElementById('submit-task-btn');

// Elemen DOM Navigasi dan Konten
const navDashboard = document.getElementById('nav-dashboard');
const navHistory = document.getElementById('nav-history');
const navDashboardMobile = document.getElementById('nav-dashboard-mobile');
const navHistoryMobile = document.getElementById('nav-history-mobile');
const dashboardContent = document.getElementById('dashboard-content');
const historyContent = document.getElementById('history-content');
const sidebarSearch = document.getElementById('sidebar-search');
const mobileSearch = document.getElementById('mobile-search');

// Elemen DOM History
const historyTasksList = document.getElementById('history-tasks-list');
const emptyHistory = document.getElementById('empty-history');

// Elemen DOM Form dan Notifikasi
const taskForm = document.getElementById('task-form');
const notification = document.getElementById('notification');

// Elemen count
const pendingCount = document.getElementById('pending-count');
const inProgressCount = document.getElementById('in-progress-count');
const completedCount = document.getElementById('completed-count');
const totalTasks = document.getElementById('total-tasks');
const pendingCountBadge = document.getElementById('pending-count-badge');
const inProgressCountBadge = document.getElementById('in-progress-count-badge');
const completedCountBadge = document.getElementById('completed-count-badge');

// Elemen kolom tugas
const pendingTasksList = document.getElementById('pending-tasks-list');
const inProgressTasksList = document.getElementById('in-progress-tasks-list');
const completedTasksList = document.getElementById('completed-tasks-list');

// Elemen empty state
const emptyPending = document.getElementById('empty-pending');
const emptyInProgress = document.getElementById('empty-in-progress');
const emptyCompleted = document.getElementById('empty-completed');

// Fungsi Helper

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = 'notification';

    if (type === 'error') {
        notification.classList.add('error');
    } else {
        notification.classList.add('success');
    }

    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Fungsi untuk menghasilkan ID unik
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Fungsi untuk menyimpan tugas ke localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Fungsi untuk mengonversi deadline menjadi format yang lebih rapi
function formatDeadline(dueDate, dueTime) {
    if (!dueDate) return 'Tidak ada Deadline';

    const date = new Date(dueDate);
    let dateString = date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    if (dueTime) {
        dateString += ` Pukul ${dueTime}`;
    }

    return dateString;
}

// Fungsi untuk membuka modal dengan data tugas (untuk edit)
function openEditModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    currentEditingTaskId = taskId;
    modalTitle.textContent = 'Edit Tugas';
    submitTaskBtn.textContent = 'Simpan Perubahan';

    // Isi form dengan data tugas
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description;
    document.getElementById('task-category').value = task.category;
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-status').value = task.status;
    document.getElementById('task-due-date').value = task.dueDate || '';
    document.getElementById('task-due-time').value = task.dueTime || '';

    taskModal.classList.add('show');
}

// Fungsi untuk reset modal ke mode tambah
function resetModal() {
    currentEditingTaskId = null;
    modalTitle.textContent = 'Tambah Tugas Baru';
    submitTaskBtn.textContent = 'Tambah Tugas';
    taskForm.reset();
    document.getElementById('task-status').value = 'pending';
}

// Fungsi CRUD Tasks

// Fungsi untuk menambahkan atau mengedit tugas
function saveTask(taskData) {
    if (currentEditingTaskId) {
        // Edit tugas yang sudah ada
        const taskIndex = tasks.findIndex(task => task.id === currentEditingTaskId);
        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title: taskData.title,
                description: taskData.description || '',
                category: taskData.category,
                priority: taskData.priority,
                status: taskData.status,
                dueDate: taskData.dueDate || null,
                dueTime: taskData.dueTime || null,
                updatedAt: new Date().toISOString()
            };

            // Jika status berubah menjadi completed, tambahkan completedAt
            if (taskData.status === 'completed' && !tasks[taskIndex].completedAt) {
                tasks[taskIndex].completedAt = new Date().toISOString();
            }

            saveTasks();
            renderAllContent();
            showNotification('Tugas berhasil diperbarui');
            taskModal.classList.remove('show');
            resetModal();
        }
    } else {
        // Tambah tugas baru
        const newTask = {
            id: generateId(),
            title: taskData.title,
            description: taskData.description || '',
            category: taskData.category,
            priority: taskData.priority,
            status: taskData.status,
            dueDate: taskData.dueDate || null,
            dueTime: taskData.dueTime || null,
            createdAt: new Date().toISOString()
        };

        // Jika status langsung completed, tambahkan completedAt
        if (taskData.status === 'completed') {
            newTask.completedAt = new Date().toISOString();
        }

        tasks.push(newTask);
        saveTasks();
        renderAllContent();
        showNotification('Tugas berhasil ditambahkan');
        taskModal.classList.remove('show');
        resetModal();
    }
}

// Fungsi untuk menghapus tugas
function deleteTask(taskId) {
    if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderAllContent();
        showNotification('Tugas berhasil dihapus');
    }
}

// Fungsi untuk mengubah status tugas
function updateTaskStatus(taskId, newStatus) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        const now = new Date().toISOString();
        tasks[taskIndex].status = newStatus;

        // Tambahkan waktu selesai jika status menjadi 'completed'
        if (newStatus === 'completed') {
            tasks[taskIndex].completedAt = now;
            showNotification('Tugas telah diselesaikan dan dipindahkan ke riwayat');
        } else {
            delete tasks[taskIndex].completedAt; // Hapus jika diubah dari completed
            showNotification('Status tugas diperbarui');
        }

        saveTasks();
        renderAllContent();
    }
}

// Fungsi untuk memindahkan tugas ke arsip/history
function archiveTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].status = 'completed';
        tasks[taskIndex].completedAt = new Date().toISOString();
        tasks[taskIndex].archived = true; // Flag untuk menandai tugas yang diarsip

        saveTasks();
        renderAllContent();
        showNotification('Tugas telah diarsipkan ke riwayat');
    }
}

// Fungsi Render dan Update Konten

// Fungsi untuk merender daftar tugas di Dashboard (Kanban)
function renderDashboardTasks(filterQuery = '') {
    // Kosongkan daftar tugas
    pendingTasksList.innerHTML = '';
    inProgressTasksList.innerHTML = '';
    completedTasksList.innerHTML = '';

    // Filter tugas yang TIDAK completed (untuk dashboard)
    const filteredTasks = tasks.filter(task =>
        task.status !== 'completed' && (
            task.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(filterQuery.toLowerCase())
        )
    );

    // Filter tugas yang completed TAPI masih ingin ditampilkan di dashboard
    const completedTasksForDashboard = tasks.filter(task =>
        task.status === 'completed' &&
        !task.archived && ( // Hanya tampilkan yang belum diarsip
            task.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(filterQuery.toLowerCase())
        )
    );

    // Hitung tugas per status
    const pendingTasks = filteredTasks.filter(task => task.status === 'pending');
    const inProgressTasks = filteredTasks.filter(task => task.status === 'in-progress');
    const completedTasks = completedTasksForDashboard; // Hanya completed yang belum diarsip

    // Update count
    pendingCount.textContent = pendingTasks.length;
    inProgressCount.textContent = inProgressTasks.length;
    completedCount.textContent = completedTasks.length;
    totalTasks.textContent = filteredTasks.length + completedTasks.length;

    pendingCountBadge.textContent = pendingTasks.length;
    inProgressCountBadge.textContent = inProgressTasks.length;
    completedCountBadge.textContent = completedTasks.length;

    // Tampilkan empty state jika tidak ada tugas
    emptyPending.classList.toggle('show', pendingTasks.length === 0);
    emptyInProgress.classList.toggle('show', inProgressTasks.length === 0);
    emptyCompleted.classList.toggle('show', completedTasks.length === 0);

    // Render tugas berdasarkan status
    renderTaskList(pendingTasks, pendingTasksList, 'pending');
    renderTaskList(inProgressTasks, inProgressTasksList, 'in-progress');
    renderTaskList(completedTasks, completedTasksList, 'completed');
}

// Fungsi untuk merender daftar tugas ke dalam kolom (digunakan oleh renderDashboardTasks)
function renderTaskList(taskArray, container, currentStatus) {
    taskArray.forEach(task => {
                const taskItem = document.createElement('div');
                taskItem.className = 'task-card';

                // Format tanggal dan waktu deadline
                const deadlineText = formatDeadline(task.dueDate, task.dueTime);

                // Tentukan kelas prioritas
                let priorityClass = '';
                let priorityIcon = '';

                if (task.priority === 'Tinggi') {
                    priorityClass = 'priority-high';
                    priorityIcon = 'fas fa-exclamation-circle';
                } else if (task.priority === 'Sedang') {
                    priorityClass = 'priority-medium';
                    priorityIcon = 'fas fa-minus-circle';
                } else {
                    priorityClass = 'priority-low';
                    priorityIcon = 'fas fa-check-circle';
                }

                taskItem.innerHTML = `
            <div class="task-header">
                <h4 class="task-title">${task.title}</h4>
                <div class="task-priority">
                    <span class="priority-badge ${priorityClass}">
                        <i class="${priorityIcon}"></i>${task.priority}
                    </span>
                </div>
            </div>
            
            ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
            
            <div class="task-meta">
                <span class="task-category">${task.category}</span>
                <span>${deadlineText}</span>
            </div>
            
            <div class="task-actions">
                <div class="status-buttons">
                    ${currentStatus !== 'pending' ? `<button onclick="updateTaskStatus('${task.id}', 'pending')" class="btn-status btn-pending" title="Tandai Belum Dikerjakan">
                        <i class="fas fa-undo"></i>
                    </button>` : ''}
                    ${currentStatus !== 'in-progress' ? `<button onclick="updateTaskStatus('${task.id}', 'in-progress')" class="btn-status btn-progress" title="Tandai Sedang Dikerjakan">
                        <i class="fas fa-play"></i>
                    </button>` : ''}
                    ${currentStatus !== 'completed' ? `<button onclick="updateTaskStatus('${task.id}', 'completed')" class="btn-status btn-complete" title="Tandai Selesai">
                        <i class="fas fa-check"></i>
                    </button>` : ''}
                </div>
                <div class="task-actions-right">
                    ${currentStatus === 'completed' ? `
                        <button onclick="archiveTask('${task.id}')" class="btn-archive" title="Pindah ke Riwayat">
                            <i class="fas fa-archive"></i>
                        </button>
                    ` : ''}
                    <button onclick="openEditModal('${task.id}')" class="btn-edit" title="Edit Tugas">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteTask('${task.id}')" class="btn-delete" title="Hapus Tugas">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;

        container.appendChild(taskItem);
    });
}

// Fungsi untuk merender History
function renderHistoryTasks(filterQuery = '') {
    historyTasksList.innerHTML = '';

    // Filter hanya tugas yang completed DAN diarsip
    const completedTasks = tasks.filter(task =>
        task.status === 'completed' && task.archived && (
            task.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(filterQuery.toLowerCase())
        )
    ).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    emptyHistory.classList.toggle('show', completedTasks.length === 0);

    if (completedTasks.length === 0) return;

    // Kelompokkan tugas berdasarkan tanggal selesai
    const groupedTasks = completedTasks.reduce((acc, task) => {
        // Ambil tanggal saja (YYYY-MM-DD)
        const completedDate = task.completedAt.split('T')[0];
        if (!acc[completedDate]) {
            acc[completedDate] = [];
        }
        acc[completedDate].push(task);
        return acc;
    }, {});

    for (const date in groupedTasks) {
        const dateGroup = document.createElement('div');
        dateGroup.className = 'history-date-group';

        // Format header tanggal
        const dateObj = new Date(date);
        const headerDate = dateObj.toLocaleDateString('id-ID', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });

        dateGroup.innerHTML = `
            <div class="history-date-header">
                <h3 class="history-date-title">Selesai pada: ${headerDate}</h3>
            </div>
        `;

        const taskList = document.createElement('ul');
        taskList.className = 'history-list';

        groupedTasks[date].forEach(task => {
            const listItem = document.createElement('li');
            listItem.className = 'history-item';

            const timeCompleted = new Date(task.completedAt).toLocaleTimeString('id-ID', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            // Tambahkan tombol restore untuk mengembalikan ke dashboard
            listItem.innerHTML = `
                <div class="history-item-content">
                    <h4>${task.title}</h4>
                    <div class="history-item-meta">
                        <span class="history-category">${task.category}</span>
                        <span>Prioritas ${task.priority}</span>
                        ${task.description ? `<p class="history-description">${task.description}</p>` : ''}
                    </div>
                </div>
                <div class="history-actions">
                    <span class="history-time">${timeCompleted}</span>
                    <button onclick="restoreTask('${task.id}')" class="btn-restore" title="Kembalikan ke Dashboard">
                        <i class="fas fa-undo"></i>
                    </button>
                    <button onclick="deleteTask('${task.id}')" class="btn-delete" title="Hapus Permanen">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(listItem);
        });

        dateGroup.appendChild(taskList);
        historyTasksList.appendChild(dateGroup);
    }
}

// Fungsi untuk mengembalikan task dari history ke dashboard
function restoreTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].archived = false; // Hapus flag archived
        tasks[taskIndex].status = 'completed'; // Kembalikan ke status aslinya
        delete tasks[taskIndex].completedAt; // Hapus completedAt
        
        saveTasks();
        renderAllContent();
        showNotification('Tugas berhasil dikembalikan ke dashboard');
    }
}

// Fungsi utama untuk merender semua konten berdasarkan mode yang aktif
function renderAllContent(filterQuery = '') {
    const isDashboardActive = navDashboard.classList.contains('active');

    if (isDashboardActive) {
        renderDashboardTasks(filterQuery);
    } else {
        renderHistoryTasks(filterQuery);
    }
}

// Event Listeners

// Event listener untuk tombol buka modal
openModalBtn.addEventListener('click', () => {
    resetModal();
    taskModal.classList.add('show');
});

// Event listener untuk tombol buka modal di mobile
openModalMobile.addEventListener('click', (e) => {
    e.preventDefault();
    resetModal();
    taskModal.classList.add('show');
});

// Event listener untuk tombol tutup modal
closeModalBtn.addEventListener('click', () => {
    taskModal.classList.remove('show');
    resetModal();
});

// Event listener untuk tombol batal modal
cancelModalBtn.addEventListener('click', () => {
    taskModal.classList.remove('show');
    resetModal();
});

// Event listener untuk menutup modal ketika mengklik di luar area modal
window.addEventListener('click', (event) => {
    if (event.target === taskModal) {
        taskModal.classList.remove('show');
        resetModal();
    }
});

// Event listener untuk submit form
taskForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const category = document.getElementById('task-category').value;
    const priority = document.getElementById('task-priority').value;
    const status = document.getElementById('task-status').value;
    const dueDate = document.getElementById('task-due-date').value;
    const dueTime = document.getElementById('task-due-time').value;

    if (!title || !category || !priority || !status) {
        showNotification('Harap isi semua field yang wajib', 'error');
        return;
    }

    saveTask({
        title,
        description,
        category,
        priority,
        status,
        dueDate,
        dueTime
    });
});

// Event listener untuk navigasi sidebar
function setActiveNav(targetNav) {
    // Reset semua nav
    navDashboard.classList.remove('active');
    navHistory.classList.remove('active');
    navDashboardMobile.classList.remove('active');
    navHistoryMobile.classList.remove('active');

    // Set active nav
    if (targetNav === 'dashboard') {
        navDashboard.classList.add('active');
        navDashboardMobile.classList.add('active');

        dashboardContent.classList.remove('hidden');
        historyContent.classList.add('hidden');
    } else {
        navHistory.classList.add('active');
        navHistoryMobile.classList.add('active');

        historyContent.classList.remove('hidden');
        dashboardContent.classList.add('hidden');
    }
}

navDashboard.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveNav('dashboard');
    renderAllContent(sidebarSearch.value.trim());
});

navHistory.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveNav('history');
    renderAllContent(sidebarSearch.value.trim());
});

navDashboardMobile.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveNav('dashboard');
    renderAllContent(sidebarSearch.value.trim());
});

navHistoryMobile.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveNav('history');
    renderAllContent(sidebarSearch.value.trim());
});

// Event listener untuk Search
sidebarSearch.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    renderAllContent(query);
    mobileSearch.value = query; 
});

mobileSearch.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    renderAllContent(query);
    sidebarSearch.value = query; // Sync ke desktop
});


// Inisialisasi aplikasi
function initApp() {
    // Render Dashboard saat pertama kali dimuat
    renderAllContent();
}

// Jalankan aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', initApp);