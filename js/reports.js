// Отчёты, диаграммы, экспорт

let chartInstance = null;

function updateChart() {
    const ctx = document.getElementById('expensesChart')?.getContext('2d');
    if (!ctx) return;
    
    const categories = {};
    receipts.forEach(r => {
        categories[r.category] = (categories[r.category] || 0) + r.amount;
    });
    
    const labels = Object.keys(categories);
    const data = Object.values(categories);
    
    if (chartInstance) chartInstance.destroy();
    
    if (labels.length === 0) {
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Нет данных'],
                datasets: [{ label: 'Расходы (₽)', data: [0], backgroundColor: '#667eea', borderRadius: 8 }]
            }
        });
        return;
    }
    
    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{ label: 'Расходы по категориям (₽)', data: data, backgroundColor: '#667eea', borderRadius: 8 }]
        },
        options: { responsive: true, maintainAspectRatio: true }
    });
}

function setupReportsHandlers() {
    const summaryBtn = document.getElementById('summaryBtn');
    const pdfBtn = document.getElementById('pdfBtn');
    const csvBtn = document.getElementById('csvBtn');
    
    if (summaryBtn) {
        summaryBtn.addEventListener('click', () => {
            const start = document.getElementById('reportStart').value;
            const end = document.getElementById('reportEnd').value;
            
            if (!start || !end) {
                showToast('Выберите даты', true);
                return;
            }
            
            const doneTasks = tasks.filter(t => 
                t.status === 'завершено' && 
                t.deadline && 
                t.deadline >= start && 
                t.deadline <= end
            );
            
            // Фильтруем чеки по дате
            const filteredReceipts = receipts.filter(r => 
                r.date >= start && 
                r.date <= end
            );
            
            const totalExpenses = filteredReceipts.reduce((sum, r) => sum + r.amount, 0);
            
            document.getElementById('summaryResult').innerHTML = `
                <p>📅 Период: ${start} — ${end}</p>
                <p>✅ Выполнено задач: <strong>${doneTasks.length}</strong></p>
                <p>💰 Расходы за период: <strong>${totalExpenses.toLocaleString()} ₽</strong></p>
                <p>📊 Всего задач: ${tasks.length} | Чеков за период: ${filteredReceipts.length}</p>
            `;
        });
    }
    
    if (pdfBtn) {
        pdfBtn.addEventListener('click', async () => {
            const activeTab = document.querySelector('.tab-content.active');
            if (!activeTab) return;
            
            showToast('Генерация PDF...');
            
            try {
                const canvas = await html2canvas(activeTab, { scale: 2, backgroundColor: '#ffffff' });
                const imgData = canvas.toDataURL('image/png');
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF('p', 'mm', 'a4');
                const imgWidth = 190;
                const imgHeight = canvas.height * imgWidth / canvas.width;
                pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
                pdf.save('repair_report.pdf');
                showToast('PDF готов');
            } catch (error) {
                showToast('Ошибка при создании PDF', true);
            }
        });
    }
    
    if (csvBtn) {
        csvBtn.addEventListener('click', () => {
            if (tasks.length === 0) {
                showToast('Нет задач для экспорта', true);
                return;
            }
            
            const headers = ['ID', 'Название', 'Описание', 'Статус', 'Дедлайн', 'Приоритет'];
            const rows = tasks.map(t => [
                t.id,
                `"${t.title.replace(/"/g, '""')}"`,
                `"${(t.desc || '').replace(/"/g, '""')}"`,
                t.status,
                t.deadline || '',
                t.priority
            ]);
            
            const csvContent = '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.download = 'tasks_report.csv';
            link.click();
            URL.revokeObjectURL(url);
            showToast('CSV экспортирован');
        });
    }
    
    const firstDay = new Date();
    firstDay.setDate(1);
    const startInput = document.getElementById('reportStart');
    const endInput = document.getElementById('reportEnd');
    
    if (startInput) startInput.value = firstDay.toISOString().slice(0, 10);
    if (endInput) endInput.value = new Date().toISOString().slice(0, 10);
}