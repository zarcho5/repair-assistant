// Точка входа

function setupTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            tabs.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.getElementById(tabId).classList.add('active');
            
            if (tabId === 'reports' && typeof updateChart === 'function') {
                setTimeout(() => updateChart(), 50);
            }
            if (tabId === 'calendar' && typeof renderCalendar === 'function') {
                renderCalendar();
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    renderTasks();
    renderMaterials();
    renderReceipts();
    renderCalendar();
    updateChart();
    
    setupTasksHandlers();
    setupMaterialsHandlers();
    setupReceiptsHandlers();
    setupCalendarHandlers();
    setupReportsHandlers();
    setupTabs();
    
    console.log('Приложение загружено!');
});