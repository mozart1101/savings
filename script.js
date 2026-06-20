let savings = JSON.parse(localStorage.getItem('mySavings')) || [];
const ctx = document.getElementById('savingsChart').getContext('2d');
let myChart = new Chart(ctx, { 
    type: 'line', 
    data: { labels: [], datasets: [{ label: 'Savings', data: [], borderColor: '#d81b60' }] }, 
    options: { responsive: true } 
});

window.onload = () => {
    loadMetaData();
    render();
};

function render() {
    let total = 0;
    savings.forEach(s => total += parseFloat(s.amount));
    let goal = parseInt(localStorage.getItem('goalAmount') || 0);
    let progress = goal > 0 ? Math.min((total / goal) * 100, 100) : 0;
    
    document.getElementById('progressMask').style.setProperty('--progress', progress + '%');
    
    const container = document.getElementById('savings-table');
    let html = `<table><tr><th>Date</th><th>Amount</th><th>Action</th></tr>`;
    savings.forEach((item, index) => {
        html += `<tr>
            <td>${item.date}</td>
            <td>₱${parseFloat(item.amount).toLocaleString()}</td>
            <td>
                <button onclick="editEntry(${index})">✏️</button>
                <button onclick="deleteEntry(${index})">🗑</button>
            </td>
        </tr>`;
    });
    html += `</table>`;
    container.innerHTML = html;
    document.getElementById('total').innerText = `₱${total.toLocaleString()}`;
    
    myChart.data.labels = savings.map(s => s.date);
    myChart.data.datasets[0].data = savings.map(s => s.amount);
    myChart.update();

    const addBtn = document.querySelector('.add-btn');
    if (goal > 0 && total >= goal) {
        triggerConfetti(true);
        addBtn.innerText = "Reset Tracker";
        addBtn.style.backgroundColor = "#d81b60";
        addBtn.onclick = resetTracker;
    } else {
        addBtn.innerText = "+ Add New Entry";
        addBtn.style.backgroundColor = "#27ae60";
        addBtn.onclick = addEntry;
    }
}

function saveMetaData() {
    localStorage.setItem('goalName', document.getElementById('goal-name').value);
    localStorage.setItem('targetDate', document.getElementById('target-date').value);
}

function loadMetaData() {
    document.getElementById('goal-name').value = localStorage.getItem('goalName') || '';
    document.getElementById('target-date').value = localStorage.getItem('targetDate') || '';
    document.getElementById('goal-amount').value = localStorage.getItem('goalAmountDisplay') || '';
}

function addEntry() {
    const date = document.getElementById('date-input').value;
    const amount = document.getElementById('amount-input').value;
    if (date && amount) { 
        savings.push({ date, amount }); 
        save(); 
    }
}

function editEntry(index) {
    const entry = savings[index];
    const newAmount = prompt("Edit amount:", entry.amount);
    const newDate = prompt("Edit date (YYYY-MM-DD):", entry.date);
    if (newAmount !== null && newDate !== null) {
        savings[index] = { date: newDate, amount: newAmount };
        save();
    }
}

function deleteEntry(index) { 
    savings.splice(index, 1); 
    save(); 
}

function resetTracker() {
    if(confirm("Are you sure you want to wipe all your data?")) {
        localStorage.clear();
        location.reload();
    }
}

function save() {
    localStorage.setItem('mySavings', JSON.stringify(savings));
    render();
}

function formatGoalInput(input) {
    let val = input.value.replace(/[^0-9]/g, '');
    input.value = val ? parseInt(val).toLocaleString() : '';
    localStorage.setItem('goalAmount', val);
    localStorage.setItem('goalAmountDisplay', input.value);
    render();
}

function triggerConfetti(shouldPlay) {
    if (!shouldPlay || document.getElementById('goalReachedPopup')) return;
    const overlay = document.createElement('div');
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 10000; overflow: hidden;`;
    document.body.appendChild(overlay);

    for (let i = 0; i < 80; i++) {
        const particle = document.createElement('div');
        const colors = ['#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#F3FF33', '#33FFF5', '#FF8C33', '#8C33FF'];
        particle.style.cssText = `position: absolute; top: 50%; left: 50%; width: ${Math.random() * 10 + 10}px; height: ${Math.random() * 10 + 10}px; background-color: ${colors[Math.floor(Math.random() * colors.length)]}; border-radius: ${Math.random() > 0.5 ? '50%' : '2px'}; animation: burst 2.5s ease-out forwards;`;
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 500 + 200;
        particle.style.setProperty('--x', `${Math.cos(angle) * velocity}px`);
        particle.style.setProperty('--y', `${Math.sin(angle) * velocity}px`);
        particle.style.setProperty('--rot', `${Math.random() * 720}deg`);
        overlay.appendChild(particle);
    }

    const popup = document.createElement('div');
    popup.id = 'goalReachedPopup';
    popup.innerText = "You've Reached Your Goal!";
    popup.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #27ae60; font-family: 'Bangers', cursive; font-size: 144px; z-index: 10001; text-align: center; pointer-events: none; opacity: 0; transition: opacity 0.5s ease-in-out; width: 100%;`;
    document.body.appendChild(popup);
    setTimeout(() => popup.style.opacity = '1', 500);

    const styleSheet = document.createElement("style");
    styleSheet.innerText = `@keyframes burst { 0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(1.5) rotate(var(--rot)); opacity: 0; } }`;
    document.head.appendChild(styleSheet);
    
    setTimeout(() => { overlay.remove(); popup.remove(); styleSheet.remove(); }, 3000);
}