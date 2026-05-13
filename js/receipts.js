// Управление чеками

function renderReceipts() {
    const search = document.getElementById('receiptSearch')?.value.toLowerCase() || '';
    const filtered = receipts.filter(r => 
        r.name.toLowerCase().includes(search) || 
        r.category.toLowerCase().includes(search)
    );
    
    if (filtered.length === 0) {
        document.getElementById('receiptsList').innerHTML = '<p style="text-align:center;padding:20px">Нет чеков</p>';
        return;
    }
    
    let html = '<table><thead><tr><th>Название</th><th>Сумма</th><th>Категория</th><th>Дата</th><th>Файл</th><th></th></tr></thead><tbody>';
    
    filtered.forEach(r => {
        let fileHtml = '—';
        if (r.fileUrl) {
            if (r.fileType === 'image') {
                fileHtml = `<img src="${r.fileUrl}" class="receipt-preview" onclick="window.viewImage('${r.fileUrl}')">`;
            } else {
                fileHtml = `<a href="${r.fileUrl}" target="_blank">📄 PDF</a>`;
            }
        }
        
        html += `
            <tr>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td>${r.amount.toLocaleString()} ₽</td>
                <td>${escapeHtml(r.category)}</td>
                <td>${r.date}</td>
                <td>${fileHtml}</td>
                <td><button class="small danger" onclick="window.deleteReceipt(${r.id})">🗑️</button></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('receiptsList').innerHTML = html;
}

window.viewImage = function(url) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <img src="${url}" style="width:100%">
            <button onclick="this.closest('.modal').remove()" style="margin-top:16px">Закрыть</button>
        </div>
    `;
    document.body.appendChild(modal);
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
};

window.deleteReceipt = function(id) {
    if (confirm('Удалить чек?')) {
        receipts = receipts.filter(r => r.id !== id);
        saveData();
        renderReceipts();
        if (typeof updateChart === 'function') updateChart();
        showToast('Чек удалён');
    }
};

function setupReceiptsHandlers() {
    const addBtn = document.getElementById('addReceiptBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const name = document.getElementById('receiptName').value;
            const amount = parseFloat(document.getElementById('receiptAmount').value);
            const category = document.getElementById('receiptCategory').value;
            const date = document.getElementById('receiptDate').value;
            const file = document.getElementById('receiptFile').files[0];
            
            if (!name || isNaN(amount) || !category || !date) {
                showToast('Заполните все поля', true);
                return;
            }
            
            const saveReceipt = (url, type) => {
                receipts.push({
                    id: Date.now(),
                    name: name.trim(),
                    amount: amount,
                    category: category.trim(),
                    date: date,
                    fileUrl: url,
                    fileType: type
                });
                saveData();
                renderReceipts();
                if (typeof updateChart === 'function') updateChart();
                showToast('Чек добавлен');
            };
            
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => saveReceipt(e.target.result, file.type.startsWith('image/') ? 'image' : 'pdf');
                reader.readAsDataURL(file);
            } else {
                saveReceipt(null, null);
            }
            
            document.getElementById('receiptName').value = '';
            document.getElementById('receiptAmount').value = '';
            document.getElementById('receiptCategory').value = '';
            document.getElementById('receiptDate').value = '';
            document.getElementById('receiptFile').value = '';
        });
    }
    
    const searchInput = document.getElementById('receiptSearch');
    if (searchInput) {
        searchInput.addEventListener('input', renderReceipts);
    }
}