// Данные и localStorage

const materials = [
    { id: 'm1', name: 'Краска акриловая', unit: 'л', consumption: 0.25, price: 450 },
    { id: 'm2', name: 'Обои виниловые', unit: 'рулон', consumption: 0.4, price: 1200 },
    { id: 'm3', name: 'Плитка', unit: 'м²', consumption: 1.1, price: 890 },
    { id: 'm4', name: 'Шпаклёвка', unit: 'кг', consumption: 1.2, price: 320 }
];

let tasks = [];
let receipts = [];

function saveData() {
    localStorage.setItem('repair_tasks', JSON.stringify(tasks));
    localStorage.setItem('repair_receipts', JSON.stringify(receipts));
}

function loadData() {
    const storedTasks = localStorage.getItem('repair_tasks');
    const storedReceipts = localStorage.getItem('repair_receipts');
    
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    } else {
        tasks = [{
            id: Date.now(),
            title: 'Покрасить стену',
            desc: 'Гостиная',
            status: 'в работе',
            deadline: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
            priority: 'Высокий'
        }];
        saveData();
    }
    
    if (storedReceipts) {
        receipts = JSON.parse(storedReceipts);
    } else {
        receipts = [];
        saveData();
    }
}

function getMaterialById(id) {
    return materials.find(m => m.id === id);
}