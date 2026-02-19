// =======================
// Modules / State
// =======================
const transactionList = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const descInput = document.getElementById('desc');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const searchInput = document.getElementById('search');
const totalRecordsEl = document.getElementById('total-records');
const totalAmountEl = document.getElementById('total-amount');
const topCategoryEl = document.getElementById('top-category');
const capInput = document.getElementById('spending-cap');
const capStatus = document.getElementById('cap-status');
const trendChart = document.getElementById('trend-chart');
const themeToggle = document.getElementById('theme-toggle');
const importFile = document.getElementById('import-file');
const exportBtn = document.getElementById('export-btn');
const importStatus = document.getElementById('import-status');
const datalist = document.getElementById('categories');

let transactions = [];
let spendingCap = 0;

// =======================
// Load Seed or localStorage
// =======================
const KEY = 'finance:transactions';
const CAP_KEY = 'finance:cap';
const THEME_KEY = 'finance:theme';

// Load theme
if (localStorage.getItem(THEME_KEY) === 'dark') document.body.classList.add('dark');

// Load cap
spendingCap = parseFloat(localStorage.getItem(CAP_KEY)) || 0;
capInput.value = spendingCap;

// Load transactions
async function loadSeed() {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) {
        transactions = saved;
    } else {
        // Load seed.json
        try {
            const res = await fetch('../seed.json');
            const data = await res.json();
            transactions = data;
            saveTransactions();
        } catch (e) {
            console.error("Error loading seed.json", e);
        }
    }
}
loadSeed().then(() => {
    renderTransactions();
    updateDashboard();
});

// =======================
// Save transactions
// =======================
function saveTransactions() {
    localStorage.setItem(KEY, JSON.stringify(transactions));
}

// =======================
// Highlight matches
// =======================
function highlight(text, re) {
    if (!re) return text;
    return text.replace(re, m => `<mark>${m}</mark>`);
}

// =======================
// Render transactions
// =======================
function renderTransactions(filterRegex = null) {
    transactionList.innerHTML = '';
    transactions.forEach(tx => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${highlight(tx.description, filterRegex)}</td>
            <td>${highlight(tx.amount.toFixed(2) + '€', filterRegex)}</td>
            <td>${highlight(tx.category, filterRegex)}</td>
            <td>${highlight(tx.date, filterRegex)}</td>
            <td>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;
        transactionList.appendChild(tr);

        // Edit
        tr.querySelector('.edit-btn').addEventListener('click', () => {
            descInput.value = tx.description;
            amountInput.value = tx.amount;
            categoryInput.value = tx.category;
            dateInput.value = tx.date;
            form.dataset.editId = tx.id;
        });

        // Delete
        tr.querySelector('.delete-btn').addEventListener('click', () => {
            if (confirm('Are you sure?')) {
                transactions = transactions.filter(t => t.id !== tx.id);
                saveTransactions();
                renderTransactions(searchInput.value ? new RegExp(searchInput.value, 'i') : null);
                updateDashboard();
            }
        });
    });
}

// =======================
// Update Dashboard
// =======================
function updateDashboard() {
    totalRecordsEl.textContent = transactions.length;
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    totalAmountEl.textContent = totalAmount.toFixed(2) + '€';

    // Top category
    const counts = {};
    transactions.forEach(t => counts[t.category] = (counts[t.category] || 0) + 1);
    const topCat = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
    topCategoryEl.textContent = topCat ? topCat[0] : '-';

    // Cap message
    if (spendingCap > 0) {
        if (totalAmount > spendingCap) {
            capStatus.textContent = `⚠ Over cap! You spent ${totalAmount.toFixed(2)}€`;
            capStatus.setAttribute('aria-live','assertive');
        } else {
            capStatus.textContent = `✅ Within cap. Remaining: ${(spendingCap - totalAmount).toFixed(2)}€`;
            capStatus.setAttribute('aria-live','polite');
        }
    } else {
        capStatus.textContent = '';
    }

    // Simple trend chart (bar heights)
    trendChart.innerHTML = '';
    const last7 = Array(7).fill(0);
    const today = new Date();
    transactions.forEach(t => {
        const d = new Date(t.date);
        const diff = Math.floor((today - d)/(1000*60*60*24));
        if (diff < 7 && diff >= 0) last7[6-diff] += t.amount;
    });
    last7.forEach(val => {
        const bar = document.createElement('div');
        bar.style.height = (val*2)+'px';
        bar.className = 'trend-bar';
        trendChart.appendChild(bar);
    });
}

// =======================
// Form submit
// =======================
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const description = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value.trim();
    const date = dateInput.value;

    // Regex validation
    const descRegex = /^\S(?:.*\S)?$/;
    const amountRegex = /^(0|[1-9]\d*)(\.\d{1,2})?$/;
    const dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    const catRegex = /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/;

    if (!descRegex.test(description)) { alert('Invalid description'); return; }
    if (!amountRegex.test(amount)) { alert('Invalid amount'); return; }
    if (!dateRegex.test(date)) { alert('Invalid date'); return; }
    if (!catRegex.test(category)) { alert('Invalid category'); return; }

    // Add category to datalist if new
    if (![...datalist.options].some(o => o.value === category)) {
        const opt = document.createElement('option');
        opt.value = category;
        datalist.appendChild(opt);
    }

    const id = form.dataset.editId || 'txn_'+Date.now();
    const now = new Date().toISOString();

    if (form.dataset.editId) {
        // Edit
        const tx = transactions.find(t => t.id === form.dataset.editId);
        tx.description = description;
        tx.amount = amount;
        tx.category = category;
        tx.date = date;
        tx.updatedAt = now;
        delete form.dataset.editId;
    } else {
        // Add
        transactions.push({
            id, description, amount, category, date,
            createdAt: now, updatedAt: now
        });
    }

    saveTransactions();
    renderTransactions(searchInput.value ? new RegExp(searchInput.value,'i') : null);
    updateDashboard();
    form.reset();
});

// =======================
// Search input
// =======================
searchInput.addEventListener('input', () => {
    const pattern = searchInput.value.trim();
    let regex = null;
    try { if(pattern) regex = new RegExp(pattern,'i'); } catch { regex = null; }
    renderTransactions(regex);
});

// =======================
// Spending cap input
// =======================
capInput.addEventListener('input', () => {
    spendingCap = parseFloat(capInput.value) || 0;
    localStorage.setItem(CAP_KEY, spendingCap);
    updateDashboard();
});

// =======================
// Theme toggle
// =======================
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
});

// =======================
// Import / Export JSON
// =======================
exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(transactions,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.json';
    a.click();
    URL.revokeObjectURL(url);
});

importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const imported = JSON.parse(ev.target.result);
            if (!Array.isArray(imported)) throw new Error('Invalid JSON');
            transactions = imported;
            saveTransactions();
            renderTransactions();
            updateDashboard();
            importStatus.textContent = '✅ Imported successfully';
        } catch(err) {
            importStatus.textContent = '❌ Invalid JSON';
        }
    };
    reader.readAsText(file);
});
