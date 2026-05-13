// Расчёт материалов

function renderMaterials() {
    const select = document.getElementById('materialSelect');
    if (select) {
        select.innerHTML = materials.map(m => 
            `<option value="${m.id}">${m.name} (${m.unit}) - ${m.price}₽</option>`
        ).join('');
    }
    
    const table = document.getElementById('materialsTable');
    if (table) {
        table.innerHTML = materials.map(m => `
            <tr>
                <td>${escapeHtml(m.name)}</td>
                <td>${m.consumption} ${m.unit}/м²</td>
                <td>${m.price.toLocaleString()} ₽</td>
            </tr>
        `).join('');
    }
}

function setupMaterialsHandlers() {
    const calcBtn = document.getElementById('calcBtn');
    if (calcBtn) {
        calcBtn.addEventListener('click', () => {
            const materialId = document.getElementById('materialSelect').value;
            const area = parseFloat(document.getElementById('areaInput').value);
            const material = getMaterialById(materialId);
            
            if (!material) {
                showToast('Выберите материал', true);
                return;
            }
            if (isNaN(area) || area <= 0) {
                showToast('Введите корректную площадь', true);
                return;
            }
            
            const totalUnits = material.consumption * area;
            const totalCost = totalUnits * material.price;
            
            const resultDiv = document.getElementById('calcResult');
            resultDiv.innerHTML = `
                <strong>${escapeHtml(material.name)}</strong><br>
                📐 Площадь: ${area} м²<br>
                📦 Необходимо: ${totalUnits.toFixed(2)} ${material.unit}<br>
                💰 Стоимость: ${totalCost.toFixed(2).toLocaleString()} ₽
            `;
        });
    }
}