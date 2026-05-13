/**
 * calendar.js - Календарь и напоминания
 */

function renderCalendar() {
    const container = document.getElementById('calendarView');
    if (!container) return;
    
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    
    const firstDay = new Date(year, month, 1);
    let startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let html = `<div style="text-align:center; margin-bottom:16px"><strong>${year} ${months[month]}</strong></div>`;
    html += '<div class="calendar-grid">';
    
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach(day => {
        html += `<div style="font-weight:bold; text-align:center">${day}</div>`;
    });
    
    for (let i = 0; i < startOffset; i++) {
        html += `<div class="cal-day"></div>`;
    }
    
    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const hasDeadline = tasks.some(t => t.deadline === dateStr && t.status !== 'завершено');
        html += `<div class="cal-day">${d}${hasDeadline ? '<span class="deadline-mark">📅</span>' : ''}</div>`;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

// ИСПРАВЛЕННАЯ ФУНКЦИЯ - показывает при КАЖДОЙ проверке
function checkReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let tasksToRemind = [];
    
    tasks.forEach(task => {
        if (!task.deadline || task.status === 'завершено') return;
        
        const deadlineDate = new Date(task.deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.ceil((deadlineDate - today) / (1000 * 3600 * 24));
        
        // Показываем для ВСЕХ задач, даже если уже показывали
        if (diffDays <= 2 && diffDays >= 0) {
            tasksToRemind.push({ task, diffDays });
        }
    });
    
    if (tasksToRemind.length > 0) {
        let message = `🔔 НАПОМИНАНИЕ! (${tasksToRemind.length} задач)\n━━━━━━━━━━━━━━━━━━━━━━\n`;
        
        tasksToRemind.forEach((item, index) => {
            message += `\n📋 ${item.task.title}\n📅 Дедлайн: ${item.task.deadline}\n⏰ Осталось: ${item.diffDays} дн.`;
            if (index < tasksToRemind.length - 1) {
                message += `\n${'─'.repeat(28)}\n`;
            }
        });
        
        message += `\n━━━━━━━━━━━━━━━━━━━━━━`;
        
        if (Notification.permission === 'granted') {
            new Notification('🧰 Помощник по ремонту', {
                body: `${tasksToRemind.length} задач с ближайшим дедлайном:\n${tasksToRemind.map(t => `• ${t.task.title} (до ${t.task.deadline})`).join('\n')}`
            });
        } else {
            showToast(message);
        }
        
    } else {
        showToast('🔍 Нет задач с дедлайном в ближайшие 2 дня');
    }
}

function setupCalendarHandlers() {
    const reminderBtn = document.getElementById('reminderBtn');
    if (reminderBtn) {
        reminderBtn.addEventListener('click', () => {
            checkReminders();
        });
    }
    
    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }
    
    // Автоматическая проверка каждый час
    setInterval(checkReminders, 3600000);
    
    // Первая проверка через 5 секунд после загрузки
    setTimeout(checkReminders, 5000);
}