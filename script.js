// DOM Elements - Dashboard
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const dashboardList = document.getElementById('dashboard-recent-list');

// DOM Elements - Navigation
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');

// DOM Elements - Income View
const incomeForm = document.getElementById('income-form');
const incomeText = document.getElementById('income-text');
const incomeAmount = document.getElementById('income-amount');
const incomeList = document.getElementById('income-list');

// DOM Elements - Expenses View
const expenseForm = document.getElementById('expense-form');
const expenseText = document.getElementById('expense-text');
const expenseAmount = document.getElementById('expense-amount');
const expenseList = document.getElementById('expense-list');

// DOM Elements - Theming
const themeBoyBtn = document.getElementById('theme-boy');
const themeGirlBtn = document.getElementById('theme-girl');
const avatarImg = document.getElementById('avatar-img');

// State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentTheme = localStorage.getItem('theme') || 'boy';

// --- Navigation Logic ---
navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all buttons and views
        navBtns.forEach(b => b.classList.remove('active'));
        views.forEach(v => v.classList.remove('active'));
        
        // Add active class to clicked button and corresponding view
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
    });
});

// --- Theming & Avatar Logic ---

function applyTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('theme', theme);
    document.body.setAttribute('data-theme', theme);
    
    // Update active button
    if (theme === 'boy') {
        themeBoyBtn.classList.add('active');
        themeGirlBtn.classList.remove('active');
    } else {
        themeGirlBtn.classList.add('active');
        themeBoyBtn.classList.remove('active');
    }
    
    updateAvatar();
}

function updateAvatar() {
    // Calculate total balance to determine mood
    const amounts = transactions.map(t => t.amount);
    const total = amounts.reduce((acc, item) => (acc += item), 0);
    
    // Mood is happy if balance >= 0, sad if < 0
    const mood = total >= 0 ? 'happy' : 'sad';
    
    avatarImg.src = `${mood}_${currentTheme}.png`;
}

themeBoyBtn.addEventListener('click', () => applyTheme('boy'));
themeGirlBtn.addEventListener('click', () => applyTheme('girl'));

// Initialize theme on load
applyTheme(currentTheme);

// --- Core Logic ---

function generateID() {
    return Math.floor(Math.random() * 100000000);
}

function formatMoney(number) {
    return '$' + (Math.abs(number)).toFixed(2);
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    renderAll();
}

// --- Forms Logic ---

function addIncome(e) {
    e.preventDefault();
    if (incomeText.value.trim() === '' || incomeAmount.value.trim() === '') return;

    const transaction = {
        id: generateID(),
        text: incomeText.value,
        amount: Math.abs(parseFloat(incomeAmount.value)), // ensure positive
        type: 'income'
    };

    transactions.push(transaction);
    updateLocalStorage();
    renderAll();

    incomeText.value = '';
    incomeAmount.value = '';
}

function addExpense(e) {
    e.preventDefault();
    if (expenseText.value.trim() === '' || expenseAmount.value.trim() === '') return;

    const transaction = {
        id: generateID(),
        text: expenseText.value,
        amount: -Math.abs(parseFloat(expenseAmount.value)), // ensure negative
        type: 'expense'
    };

    transactions.push(transaction);
    updateLocalStorage();
    renderAll();

    expenseText.value = '';
    expenseAmount.value = '';
}

incomeForm.addEventListener('submit', addIncome);
expenseForm.addEventListener('submit', addExpense);

// --- Rendering Logic ---

function createTransactionElement(transaction) {
    const isIncome = transaction.type === 'income' || transaction.amount > 0;
    const sign = isIncome ? '+' : '-';
    const itemClass = isIncome ? 'income' : 'expense';

    const li = document.createElement('li');
    li.classList.add('transaction-item', itemClass);
    li.innerHTML = `
        <div class="transaction-info">
            <span class="transaction-desc">${transaction.text}</span>
        </div>
        <span class="transaction-amount">${sign}${formatMoney(transaction.amount)}</span>
        <button class="delete-btn" onclick="removeTransaction(${transaction.id})"><i class="fas fa-trash"></i></button>
    `;
    return li;
}

function renderDashboardValues() {
    const amounts = transactions.map(t => t.amount);
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    const expense = (
        amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1
    ).toFixed(2);

    balanceEl.innerText = `${total < 0 ? '-' : ''}${formatMoney(total)}`;
    incomeEl.innerText = `+${formatMoney(income)}`;
    expenseEl.innerText = `-${formatMoney(expense)}`;
    
    updateAvatar(); // Update avatar mood when balances change
}

function renderDashboardList() {
    dashboardList.innerHTML = '';
    // Reverse array to show newest first, limit to latest 5 for dashboard
    const sorted = [...transactions].reverse();
    const latest = sorted.slice(0, 5); 
    
    latest.forEach(t => {
        dashboardList.appendChild(createTransactionElement(t));
    });
}

function renderSpecificList(listElement, typeCheckLogic) {
    listElement.innerHTML = '';
    // Reverse to show newest first
    const filtered = [...transactions].reverse().filter(typeCheckLogic);
    
    filtered.forEach(t => {
        listElement.appendChild(createTransactionElement(t));
    });
}

function renderAll() {
    renderDashboardValues();
    renderDashboardList();
    
    // Render filtered list for Income page
    renderSpecificList(incomeList, (t) => t.type === 'income' || t.amount > 0);
    
    // Render filtered list for Expenses page
    renderSpecificList(expenseList, (t) => t.type === 'expense' || t.amount < 0);
}

// Initial render
renderAll();
