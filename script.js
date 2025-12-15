// script.js

// Semantic type to visual token mapping
const SEMANTIC_MAPPING = {
    growth: {
        icon: '🌱',
        color: '#4ade80',
        shape: 'circle'
    },
    connection: {
        icon: '🔗',
        color: '#60a5fa',
        shape: 'circle'
    },
    creation: {
        icon: '✨',
        color: '#a78bfa',
        shape: 'circle'
    },
    reflection: {
        icon: '🪞',
        color: '#fb923c',
        shape: 'circle'
    },
    movement: {
        icon: '⚡',
        color: '#f43f5e',
        shape: 'circle'
    },
    nourishment: {
        icon: '🍃',
        color: '#34d399',
        shape: 'circle'
    },
    exploration: {
        icon: '🧭',
        color: '#38bdf8',
        shape: 'circle'
    },
    restoration: {
        icon: '🌙',
        color: '#818cf8',
        shape: 'circle'
    }
};

// State
let tasks = [];

// DOM Elements
const tasksGrid = document.getElementById('tasksGrid');
const addTaskModal = document.getElementById('addTaskModal');
const openAddTaskBtn = document.getElementById('openAddTask');
const closeModalBtn = document.getElementById('closeModal');
const cancelTaskBtn = document.getElementById('cancelTask');
const addTaskBtn = document.getElementById('addTask');
const taskTitleInput = document.getElementById('taskTitle');
const semanticTypeSelect = document.getElementById('semanticType');
const taskPreview = document.getElementById('taskPreview');

// Initialize
function init() {
    loadTasks();
    renderTasks();
    attachEventListeners();
}

// Load tasks from localStorage
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render all tasks
function renderTasks() {
    tasksGrid.innerHTML = '';
    
    if (tasks.length === 0) {
        tasksGrid.innerHTML = '<div class="empty-state"><p>No tasks yet. Add one to begin.</p></div>';
        return;
    }
    
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksGrid.appendChild(taskCard);
    });
}

// Create a task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.state}`;
    card.dataset.id = task.id;
    
    const visualToken = SEMANTIC_MAPPING[task.semanticType];
    
    card.innerHTML = `
        <div class="visual-token" style="background-color: ${visualToken.color}">
            <div class="icon">${visualToken.icon}</div>
        </div>
        <div class="task-title">${escapeHtml(task.title)}</div>
    `;
    
    card.addEventListener('click', () => toggleTaskState(task.id));
    
    return card;
}

// Toggle task state between pending and done
function toggleTaskState(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.state = task.state === 'pending' ? 'done' : 'pending';
        saveTasks();
        renderTasks();
    }
}

// Update preview as user types/selects
function updatePreview() {
    const title = taskTitleInput.value.trim() || 'Your task title';
    const semanticType = semanticTypeSelect.value;
    
    const titleElement = taskPreview.querySelector('.task-title');
    const visualTokenElement = taskPreview.querySelector('.visual-token');
    const iconElement = taskPreview.querySelector('.icon');
    
    titleElement.textContent = title;
    
    if (semanticType && SEMANTIC_MAPPING[semanticType]) {
        const visualToken = SEMANTIC_MAPPING[semanticType];
        visualTokenElement.style.backgroundColor = visualToken.color;
        iconElement.textContent = visualToken.icon;
    } else {
        visualTokenElement.style.backgroundColor = '#ddd';
        iconElement.textContent = '?';
    }
    
    // Enable/disable add button
    const isValid = taskTitleInput.value.trim() && semanticTypeSelect.value;
    addTaskBtn.disabled = !isValid;
}

// Add new task
function addNewTask() {
    const title = taskTitleInput.value.trim();
    const semanticType = semanticTypeSelect.value;
    
    if (!title || !semanticType) return;
    
    const task = {
        id: generateId(),
        title: title,
        semanticType: semanticType,
        visualToken: SEMANTIC_MAPPING[semanticType],
        state: 'pending'
    };
    
    tasks.push(task);
    saveTasks();
    renderTasks();
    closeModal();
}

// Open modal
function openModal() {
    addTaskModal.classList.remove('hidden');
    taskTitleInput.value = '';
    semanticTypeSelect.value = '';
    updatePreview();
    taskTitleInput.focus();
}

// Close modal
function closeModal() {
    addTaskModal.classList.add('hidden');
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Attach event listeners
function attachEventListeners() {
    openAddTaskBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelTaskBtn.addEventListener('click', closeModal);
    addTaskBtn.addEventListener('click', addNewTask);
    
    taskTitleInput.addEventListener('input', updatePreview);
    semanticTypeSelect.addEventListener('change', updatePreview);
    
    // Close modal on outside click
    addTaskModal.addEventListener('click', (e) => {
        if (e.target === addTaskModal) {
            closeModal();
        }
    });
    
    // Enter key to add task
    taskTitleInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !addTaskBtn.disabled) {
            addNewTask();
        }
    });
}

// Start the app
init();