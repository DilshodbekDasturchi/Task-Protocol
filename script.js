let tasks = JSON.parse(localStorage.getItem('veltrix_tasks')) || [];
let xp = parseInt(localStorage.getItem('veltrix_xp')) || 0;
let level = Math.floor(xp / 100) + 1;

const taskList = document.getElementById('taskList');
const xpFill = document.getElementById('xp-fill');
const lvlCount = document.getElementById('lvl-count');

// --- Core Logic ---

function saveAndRender() {
    localStorage.setItem('veltrix_tasks', JSON.stringify(tasks));
    localStorage.setItem('veltrix_xp', xp);
    renderTasks();
    updateXPBar();
}

function updateXPBar() {
    level = Math.floor(xp / 100) + 1;
    let currentLevelXP = xp % 100;
    xpFill.style.width = `${currentLevelXP}%`;
    lvlCount.innerText = level;
    document.getElementById('current-xp').innerText = currentLevelXP;
}

function addTask() {
    const text = document.getElementById('taskInput').value;
    const category = document.getElementById('categorySelect').value;
    const date = document.getElementById('dateInput').value;

    if (!text) return;

    const newTask = {
        id: Date.now(),
        text: text,
        category: category,
        dueDate: date,
        completed: false
    };

    tasks.push(newTask);
    document.getElementById('taskInput').value = '';
    saveAndRender();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            xp += 25; // Reward for completion
            if (xp % 100 < 25 && xp > 0) alert("PROTOCOL UPGRADED: LEVEL UP!"); 
        }
        saveAndRender();
    }
}

// --- Drag and Drop Logic ---

taskList.addEventListener('dragstart', e => {
    if (e.target.tagName === 'LI') e.target.classList.add('dragging');
});

taskList.addEventListener('dragend', e => {
    if (e.target.tagName === 'LI') {
        e.target.classList.remove('dragging');
        reorderTasks();
    }
});

taskList.addEventListener('dragover', e => {
    e.preventDefault();
    const afterElement = getDragAfterElement(taskList, e.clientY);
    const dragging = document.querySelector('.dragging');
    if (afterElement == null) {
        taskList.appendChild(dragging);
    } else {
        taskList.insertBefore(dragging, afterElement);
    }
});

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function reorderTasks() {
    const reorderedIds = [...taskList.querySelectorAll('li')].map(li => parseInt(li.dataset.id));
    tasks = reorderedIds.map(id => tasks.find(t => t.id === id));
    localStorage.setItem('veltrix_tasks', JSON.stringify(tasks));
}

// --- Initialization ---

document.getElementById('addBtn').addEventListener('click', addTask);
window.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
});

function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.id = task.id;
        li.className = task.completed ? 'completed' : '';
        
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
            <span class="task-text" ondblclick="editTask(${task.id})">${task.text}</span>
            <span class="tag tag-${task.category.toLowerCase()}">${task.category}</span>
            <span class="date ${isOverdue ? 'overdue' : ''}">${task.dueDate || ''}</span>
            <button onclick="deleteTask(${task.id})" style="background:none; border:none; color:red; cursor:pointer;">[X]</button>
        `;
        taskList.appendChild(li);
    });
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

// Initial Run
saveAndRender();

// Function to show today's date in the header
function displayCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').innerText = now.toLocaleDateString('en-US', options);
}

function getDaysRemaining(targetDate) {
    if (!targetDate) return "";
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "DUE TODAY";
    if (diffDays < 0) return `OVERDUE (${Math.abs(diffDays)}d)`;
    return `${diffDays} DAYS LEFT`;
}

function renderTasks() {
    taskList.innerHTML = '';
    displayCurrentDate(); // Update header date

    tasks.forEach(task => {
        const daysText = getDaysRemaining(task.dueDate);
        const isOverdue = daysText.includes("OVERDUE");
        
        const li = document.createElement('li');
        li.dataset.id = task.id;
        li.className = task.completed ? 'completed' : '';
        
        li.innerHTML = `
            <div style="display:flex; align-items:center; gap:15px;">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
                <div>
                    <div class="task-text">${task.text}</div>
                    <span class="days-left ${isOverdue ? 'overdue' : ''}">${daysText}</span>
                </div>
            </div>
            <div style="text-align: right;">
                <span class="tag tag-${task.category.toLowerCase()}">${task.category}</span>
                <button onclick="deleteTask(${task.id})" style="background:none; border:none; color:var(--neon-red); cursor:pointer; margin-left:10px;">[X]</button>
            </div>
        `;
        taskList.appendChild(li);
    });
}