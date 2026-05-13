// Управление задачами

function renderTasks() {
    const search = document.getElementById('taskSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('filterStatus')?.value || 'all';
    const sortBy = document.getElementById('sortBy')?.value || 'date';
    
    let filtered = tasks.filter(task => 
        (statusFilter === 'all' || task.status === statusFilter) &&
        (task.title.toLowerCase().includes(search) || (task.desc || '').toLowerCase().includes(search))
    );
    
    if (sortBy === 'date') {
        filtered.sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''));
    } else if (sortBy === 'priority') {
        const pr = { 'Высокий': 3, 'Средний': 2, 'Низкий': 1 };
        filtered.sort((a, b) => pr[b.priority] - pr[a.priority]);
    }
    
    const tbody = document.getElementById('tasksTbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Нет задач</td</tr>';
        return;
    }
    
    filtered.forEach(task => {
        const row = tbody.insertRow();
        
        row.insertCell(0).innerHTML = `<strong>${escapeHtml(task.title)}</strong><br><small>${escapeHtml(task.desc || '')}</small>`;
        
        let statusClass = 'status-work', statusText = '🔄 В работе';
        if (task.status === 'завершено') {
            statusClass = 'status-done';
            statusText = '✅ Завершено';
        } else if (task.status === 'отложено') {
            statusClass = 'status-delayed';
            statusText = '⏸ Отложено';
        }
        row.insertCell(1).innerHTML = `<span class="badge ${statusClass}">${statusText}</span>`;
        
        row.insertCell(2).innerHTML = task.deadline || '—';
        
        const priorityIcon = task.priority === 'Высокий' ? '🔴 ' : (task.priority === 'Средний' ? '🟡 ' : '🟢 ');
        row.insertCell(3).innerHTML = priorityIcon + task.priority;
        
        row.insertCell(4).innerHTML = `
            <button class="small" onclick="window.editTask(${task.id})">✏️</button>
            <button class="small danger" onclick="window.deleteTask(${task.id})">🗑️</button>
        `;
    });
}

window.editTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const newStatus = prompt('Статус (в работе/завершено/отложено)', task.status);
    if (newStatus && ['в работе', 'завершено', 'отложено'].includes(newStatus)) {
        task.status = newStatus;
        saveData();
        renderTasks();
        if (typeof renderCalendar === 'function') renderCalendar();
        showToast('Задача обновлена');
    }
};

window.deleteTask = function(id) {
    // Преобразуем id в число (на случай если пришла строка)
    const numericId = typeof id === 'string' ? parseInt(id) : id;
    
    if (confirm('Удалить задачу?')) {
        const beforeCount = tasks.length;
        tasks = tasks.filter(t => t.id !== numericId);
        const afterCount = tasks.length;
        
        if (beforeCount === afterCount) {
            showToast('Задача не найдена', true);
            return;
        }
        
        saveData();
        renderTasks();
        if (typeof renderCalendar === 'function') renderCalendar();
        showToast('Задача удалена');
    }
};

function setupTasksHandlers() {
    const addBtn = document.getElementById('addTaskBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const title = document.getElementById('taskTitle').value;
            if (!title.trim()) {
                showToast('Введите название задачи', true);
                return;
            }
            
            tasks.push({
                id: Date.now(),
                title: title.trim(),
                desc: document.getElementById('taskDesc').value,
                deadline: document.getElementById('taskDeadline').value,
                priority: document.getElementById('taskPriority').value,
                status: document.getElementById('taskStatus').value
            });
            
            saveData();
            renderTasks();
            if (typeof renderCalendar === 'function') renderCalendar();
            showToast('Задача добавлена');
            
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDesc').value = '';
            document.getElementById('taskDeadline').value = '';
        });
    }
    
    const applyBtn = document.getElementById('applyFilters');
    const searchInput = document.getElementById('taskSearch');
    const filterStatus = document.getElementById('filterStatus');
    const sortBy = document.getElementById('sortBy');
    
    if (applyBtn) applyBtn.addEventListener('click', renderTasks);
    if (searchInput) searchInput.addEventListener('input', renderTasks);
    if (filterStatus) filterStatus.addEventListener('change', renderTasks);
    if (sortBy) sortBy.addEventListener('change', renderTasks);
}