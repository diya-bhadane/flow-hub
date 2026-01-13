

const AppState = {
    tasks: [],
    currentStep: 1,
    totalSteps: 4,
    selectedTask: null,
    taskToDelete: null,
    editingTaskId: null,
    draggedTask: null,
    isFirstVisit: true,
    theme: 'light'
};

const DOM = {

    onboardingOverlay: document.getElementById('onboarding-overlay'),
    onboardingSlides: document.getElementById('onboarding-slides'),
    onboardingProgressFill: document.getElementById('onboarding-progress-fill'),
    onboardingProgressText: document.getElementById('onboarding-progress-text'),
    onboardingNext: document.getElementById('onboarding-next'),
    onboardingSkip: document.getElementById('onboarding-skip'),
    onboardingDots: document.querySelectorAll('.onboarding-dots .dot'),

    shortcutsModal: document.getElementById('shortcuts-modal'),
    taskModal: document.getElementById('task-modal'),
    deleteModal: document.getElementById('delete-modal'),

    taskForm: document.getElementById('task-form'),
    taskTitle: document.getElementById('task-title'),
    taskDescription: document.getElementById('task-description'),
    taskPriority: document.getElementById('task-priority'),
    taskColumn: document.getElementById('task-column'),
    titleError: document.getElementById('title-error'),

    columns: {
        todo: document.getElementById('todo-tasks'),
        progress: document.getElementById('progress-tasks'),
        review: document.getElementById('review-tasks'),
        done: document.getElementById('done-tasks')
    },

    counts: {
        todo: document.getElementById('count-todo'),
        progress: document.getElementById('count-progress'),
        review: document.getElementById('count-review'),
        done: document.getElementById('count-done')
    },

    stats: {
        todo: document.getElementById('stat-todo'),
        progress: document.getElementById('stat-progress'),
        review: document.getElementById('stat-review'),
        done: document.getElementById('stat-done')
    },

    themeToggle: document.getElementById('theme-toggle'),
    newTaskBtn: document.getElementById('new-task-btn'),
    helpBtn: document.getElementById('help-btn'),
    searchInput: document.getElementById('search-input'),
    toastContainer: document.getElementById('toast-container'),
    avatarBtn: document.getElementById('avatar-btn'),
    userMenu: document.getElementById('user-menu')
};

const Utils = {
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.warn('LocalStorage not available');
        }
    },

    
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.warn('LocalStorage not available');
            return null;
        }
    },

    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

const Toast = {
    
    show(type, title, message, duration = 4000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="toast-icon">
                ${this.getIcon(type)}
            </div>
            <div class="toast-content">
                <div class="toast-title">${Utils.escapeHtml(title)}</div>
                ${message ? `<div class="toast-message">${Utils.escapeHtml(message)}</div>` : ''}
            </div>
            <button class="toast-close" aria-label="Dismiss notification">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
            <div class="toast-progress" style="animation-duration: ${duration}ms;"></div>
        `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.dismiss(toast));

        DOM.toastContainer.appendChild(toast);

        setTimeout(() => this.dismiss(toast), duration);

        this.announceToScreenReader(title, message);
    },

    
    dismiss(toast) {
        if (!toast || toast.classList.contains('toast-out')) return;

        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    },

    
    getIcon(type) {
        const icons = {
            success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>`,
            error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>`,
            warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>`,
            info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>`
        };
        return icons[type] || icons.info;
    },

    
    announceToScreenReader(title, message) {

    }
};

const Modal = {
    openModals: [],
    previouslyFocused: null,

    
    open(modalElement) {
        this.previouslyFocused = document.activeElement;

        modalElement.hidden = false;
        modalElement.classList.add('show');

        const focusable = this.getFocusableElements(modalElement);
        if (focusable.length) {
            setTimeout(() => focusable[0].focus(), 100);
        }

        this.openModals.push(modalElement);
        document.body.style.overflow = 'hidden';
    },

    
    close(modalElement) {
        modalElement.classList.remove('show');

        setTimeout(() => {
            modalElement.hidden = true;
        }, 200);

        this.openModals = this.openModals.filter(m => m !== modalElement);

        if (this.openModals.length === 0) {
            document.body.style.overflow = '';
        }

        if (this.previouslyFocused) {
            this.previouslyFocused.focus();
        }
    },

    
    closeTop() {
        if (this.openModals.length > 0) {
            this.close(this.openModals[this.openModals.length - 1]);
        }
    },

    
    getFocusableElements(container) {
        const focusableSelectors = [
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            'a[href]',
            '[tabindex]:not([tabindex="-1"])'
        ];
        return Array.from(container.querySelectorAll(focusableSelectors.join(',')));
    },

    
    trapFocus(e, modalElement) {
        const focusable = this.getFocusableElements(modalElement);
        const firstFocusable = focusable[0];
        const lastFocusable = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable.focus();
        } else if (!e.shiftKey && document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable.focus();
        }
    }
};

const Onboarding = {
    
    init() {
        const hasVisited = Utils.loadFromStorage('flowhub_visited');

        if (hasVisited) {

            DOM.onboardingOverlay.classList.remove('show');
            DOM.onboardingOverlay.hidden = true;
        } else {

            this.updateProgress();
        }

        this.bindEvents();
    },

    
    show() {
        DOM.onboardingOverlay.hidden = false;
        DOM.onboardingOverlay.classList.add('show');
        this.updateProgress();
    },

    
    hide() {
        DOM.onboardingOverlay.classList.remove('show');
        setTimeout(() => {
            DOM.onboardingOverlay.hidden = true;
        }, 300);
        Utils.saveToStorage('flowhub_visited', true);
        Toast.show('success', 'Welcome to FlowHub!', 'Press N to create your first task');
    },

    
    goToStep(step) {
        const slides = DOM.onboardingSlides.querySelectorAll('.onboarding-slide');
        const currentSlide = slides[AppState.currentStep - 1];
        const nextSlide = slides[step - 1];

        currentSlide.classList.remove('active');
        currentSlide.classList.add('exit');

        setTimeout(() => {
            currentSlide.classList.remove('exit');
            nextSlide.classList.add('active');
        }, 200);

        AppState.currentStep = step;
        this.updateProgress();
        this.updateDots();
        this.updateButton();
    },

    
    next() {
        if (AppState.currentStep < AppState.totalSteps) {
            this.goToStep(AppState.currentStep + 1);
        } else {
            this.hide();
        }
    },

    
    updateProgress() {
        const percentage = (AppState.currentStep / AppState.totalSteps) * 100;
        DOM.onboardingProgressFill.style.width = `${percentage}%`;
        DOM.onboardingProgressText.textContent = `Step ${AppState.currentStep} of ${AppState.totalSteps}`;
    },

    
    updateDots() {
        DOM.onboardingDots.forEach((dot, index) => {
            dot.classList.toggle('active', index + 1 === AppState.currentStep);
            dot.setAttribute('aria-selected', index + 1 === AppState.currentStep);
        });
    },

    
    updateButton() {
        if (AppState.currentStep === AppState.totalSteps) {
            DOM.onboardingNext.innerHTML = `
                Get Started
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
                    <polyline points="9 18 15 12 9 6"/>
                </svg>
            `;
        } else {
            DOM.onboardingNext.innerHTML = `
                Next
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
                    <polyline points="9 18 15 12 9 6"/>
                </svg>
            `;
        }
    },

    
    bindEvents() {
        DOM.onboardingNext.addEventListener('click', () => this.next());
        DOM.onboardingSkip.addEventListener('click', () => this.hide());

        DOM.onboardingDots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToStep(index + 1));
        });
    }
};

const TaskManager = {
    
    init() {

        const savedTasks = Utils.loadFromStorage('flowhub_tasks');
        if (savedTasks && savedTasks.length > 0) {
            AppState.tasks = savedTasks;
            this.renderAllTasks();
        } else {

            this.addSampleTasks();
        }
        this.updateCounts();
    },

    
    addSampleTasks() {
        const sampleTasks = [
            {
                id: Utils.generateId(),
                title: 'Design user onboarding flow',
                description: 'Create wireframes for the new user onboarding experience',
                priority: 'high',
                column: 'todo'
            },
            {
                id: Utils.generateId(),
                title: 'Implement drag and drop',
                description: 'Add drag and drop functionality to the task board',
                priority: 'medium',
                column: 'progress'
            },
            {
                id: Utils.generateId(),
                title: 'Add keyboard shortcuts',
                description: 'Implement keyboard navigation for accessibility',
                priority: 'medium',
                column: 'review'
            },
            {
                id: Utils.generateId(),
                title: 'Setup project structure',
                description: 'Initial project setup with HTML, CSS, and JS',
                priority: 'low',
                column: 'done'
            }
        ];

        sampleTasks.forEach(task => {
            AppState.tasks.push(task);
            this.renderTask(task);
        });

        this.saveTasks();
    },

    
    createTask(title, description, priority, column) {
        const task = {
            id: Utils.generateId(),
            title,
            description,
            priority,
            column,
            createdAt: new Date().toISOString()
        };

        AppState.tasks.push(task);
        this.renderTask(task);
        this.updateCounts();
        this.saveTasks();

        Toast.show('success', 'Task Created', `"${title}" added to ${this.getColumnName(column)}`);

        return task;
    },

    
    updateTask(taskId, title, description, priority, column) {
        const task = AppState.tasks.find(t => t.id === taskId);
        if (!task) return null;

        const oldColumn = task.column;

        task.title = title;
        task.description = description;
        task.priority = priority;
        task.column = column;
        task.updatedAt = new Date().toISOString();

        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {

            taskElement.querySelector('.task-title').textContent = title;

            let descEl = taskElement.querySelector('.task-description');
            if (description) {
                if (descEl) {
                    descEl.textContent = description;
                } else {

                    const descHtml = document.createElement('p');
                    descHtml.className = 'task-description';
                    descHtml.textContent = description;
                    taskElement.querySelector('.task-header').after(descHtml);
                }
            } else if (descEl) {
                descEl.remove();
            }

            const priorityEl = taskElement.querySelector('.task-priority');
            priorityEl.className = `task-priority ${priority}`;
            priorityEl.textContent = priority;

            taskElement.setAttribute('aria-label', `Task: ${title}, Priority: ${priority}`);

            if (oldColumn !== column) {
                DOM.columns[column].appendChild(taskElement);
            }

            taskElement.classList.add('highlight');
            setTimeout(() => taskElement.classList.remove('highlight'), 2000);
        }

        this.updateCounts();
        this.saveTasks();

        Toast.show('success', 'Task Updated', `"${title}" has been updated`);

        return task;
    },

    
    deleteTask(taskId) {
        const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return;

        const task = AppState.tasks[taskIndex];
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);

        if (taskElement) {
            taskElement.style.transform = 'translateX(100%)';
            taskElement.style.opacity = '0';
            setTimeout(() => {
                taskElement.remove();
                AppState.tasks.splice(taskIndex, 1);
                this.updateCounts();
                this.saveTasks();
            }, 200);
        }

        Toast.show('info', 'Task Deleted', `"${task.title}" has been removed`);
    },

    
    moveTask(taskId, newColumn) {
        const task = AppState.tasks.find(t => t.id === taskId);
        if (!task || task.column === newColumn) return;

        const oldColumn = task.column;
        task.column = newColumn;

        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            DOM.columns[newColumn].appendChild(taskElement);
        }

        this.updateCounts();
        this.saveTasks();

        Toast.show('success', 'Task Moved', `Moved to ${this.getColumnName(newColumn)}`);
    },

    
    renderTask(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-card';
        taskElement.setAttribute('data-task-id', task.id);
        taskElement.setAttribute('draggable', 'true');
        taskElement.setAttribute('role', 'listitem');
        taskElement.setAttribute('tabindex', '0');
        taskElement.setAttribute('aria-label', `Task: ${task.title}, Priority: ${task.priority}`);

        taskElement.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${Utils.escapeHtml(task.title)}</h3>
                <button class="task-menu-btn" aria-label="Task options" aria-haspopup="true" aria-expanded="false" tabindex="-1">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="1"/>
                        <circle cx="12" cy="5" r="1"/>
                        <circle cx="12" cy="19" r="1"/>
                    </svg>
                </button>
            </div>
            <div class="task-dropdown" role="menu">
                <button class="task-dropdown-item" data-action="edit" role="menuitem">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit
                </button>
                <div class="task-dropdown-divider"></div>
                <div class="task-dropdown-label">Move to</div>
                <button class="task-dropdown-item" data-action="move" data-column="todo" role="menuitem" ${task.column === 'todo' ? 'disabled style="opacity:0.5;cursor:default;"' : ''}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                    </svg>
                    To Do
                </button>
                <button class="task-dropdown-item" data-action="move" data-column="progress" role="menuitem" ${task.column === 'progress' ? 'disabled style="opacity:0.5;cursor:default;"' : ''}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                    In Progress
                </button>
                <button class="task-dropdown-item" data-action="move" data-column="review" role="menuitem" ${task.column === 'review' ? 'disabled style="opacity:0.5;cursor:default;"' : ''}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                    Review
                </button>
                <button class="task-dropdown-item" data-action="move" data-column="done" role="menuitem" ${task.column === 'done' ? 'disabled style="opacity:0.5;cursor:default;"' : ''}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    Done
                </button>
                <div class="task-dropdown-divider"></div>
                <button class="task-dropdown-item danger" data-action="delete" role="menuitem">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                </button>
            </div>
            ${task.description ? `<p class="task-description">${Utils.escapeHtml(task.description)}</p>` : ''}
            <div class="task-footer">
                <span class="task-priority ${task.priority}">${task.priority}</span>
                <div class="task-actions">
                    <button class="task-action-btn edit" aria-label="Edit task" tabindex="-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="task-action-btn delete" aria-label="Delete task" tabindex="-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        this.attachTaskEvents(taskElement, task);

        DOM.columns[task.column].appendChild(taskElement);
    },

    
    renderAllTasks() {

        Object.values(DOM.columns).forEach(col => col.innerHTML = '');

        AppState.tasks.forEach(task => this.renderTask(task));
    },

    
    attachTaskEvents(taskElement, task) {
        const menuBtn = taskElement.querySelector('.task-menu-btn');
        const dropdown = taskElement.querySelector('.task-dropdown');

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAllDropdowns();
            const isOpen = dropdown.classList.toggle('show');
            menuBtn.setAttribute('aria-expanded', isOpen);
        });

        dropdown.querySelectorAll('.task-dropdown-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = item.dataset.action;

                if (action === 'edit') {
                    this.openEditModal(task);
                } else if (action === 'move') {
                    const newColumn = item.dataset.column;
                    if (newColumn !== task.column) {
                        this.moveTask(task.id, newColumn);

                        this.updateDropdownStates(taskElement, newColumn);
                    }
                } else if (action === 'delete') {
                    AppState.taskToDelete = task.id;
                    Modal.open(DOM.deleteModal);
                }

                dropdown.classList.remove('show');
                menuBtn.setAttribute('aria-expanded', 'false');
            });
        });

        const deleteBtn = taskElement.querySelector('.task-action-btn.delete');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            AppState.taskToDelete = task.id;
            Modal.open(DOM.deleteModal);
        });

        const editBtn = taskElement.querySelector('.task-action-btn.edit');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openEditModal(task);
        });

        taskElement.addEventListener('dragstart', (e) => DragDrop.handleDragStart(e, task));
        taskElement.addEventListener('dragend', DragDrop.handleDragEnd);

        taskElement.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                AppState.taskToDelete = task.id;
                Modal.open(DOM.deleteModal);
            } else if (e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                this.openEditModal(task);
            }
        });
    },

    
    closeAllDropdowns() {
        document.querySelectorAll('.task-dropdown.show').forEach(dropdown => {
            dropdown.classList.remove('show');
            const menuBtn = dropdown.parentElement.querySelector('.task-menu-btn');
            if (menuBtn) {
                menuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    },

    
    updateDropdownStates(taskElement, currentColumn) {
        taskElement.querySelectorAll('.task-dropdown-item[data-action="move"]').forEach(item => {
            const column = item.dataset.column;
            if (column === currentColumn) {
                item.disabled = true;
                item.style.opacity = '0.5';
                item.style.cursor = 'default';
            } else {
                item.disabled = false;
                item.style.opacity = '';
                item.style.cursor = '';
            }
        });
    },

    
    updateCounts() {
        const counts = {
            todo: 0,
            progress: 0,
            review: 0,
            done: 0
        };

        AppState.tasks.forEach(task => {
            if (counts[task.column] !== undefined) {
                counts[task.column]++;
            }
        });

        Object.keys(counts).forEach(column => {
            DOM.counts[column].textContent = counts[column];
            DOM.stats[column].textContent = counts[column];
        });

        Object.values(DOM.stats).forEach(stat => {
            stat.parentElement.parentElement.classList.add('pulse');
            setTimeout(() => {
                stat.parentElement.parentElement.classList.remove('pulse');
            }, 500);
        });
    },

    
    getColumnName(column) {
        const names = {
            todo: 'To Do',
            progress: 'In Progress',
            review: 'Review',
            done: 'Done'
        };
        return names[column] || column;
    },

    
    saveTasks() {
        Utils.saveToStorage('flowhub_tasks', AppState.tasks);
    },

    
    openEditModal(task) {

        AppState.editingTaskId = task.id;

        DOM.taskTitle.value = task.title;
        DOM.taskDescription.value = task.description || '';
        DOM.taskPriority.value = task.priority;
        DOM.taskColumn.value = task.column;

        document.getElementById('task-modal-title').textContent = 'Edit Task';

        const submitBtn = DOM.taskForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon-left">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/>
                <polyline points="7 3 7 8 15 8"/>
            </svg>
            Save Changes
        `;

        DOM.titleError.textContent = '';
        DOM.taskTitle.classList.remove('error');

        Modal.open(DOM.taskModal);
    },

    
    resetTaskModal() {
        AppState.editingTaskId = null;
        DOM.taskForm.reset();

        document.getElementById('task-modal-title').textContent = 'Create New Task';

        const submitBtn = DOM.taskForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon-left">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Task
        `;

        DOM.titleError.textContent = '';
        DOM.taskTitle.classList.remove('error');
    },

    
    searchTasks(query) {
        const lowerQuery = query.toLowerCase().trim();

        document.querySelectorAll('.task-card').forEach(card => {
            const title = card.querySelector('.task-title').textContent.toLowerCase();
            const description = card.querySelector('.task-description')?.textContent.toLowerCase() || '';

            const matches = title.includes(lowerQuery) || description.includes(lowerQuery);

            if (lowerQuery === '') {
                card.style.display = '';
                card.classList.remove('highlight');
            } else if (matches) {
                card.style.display = '';
                card.classList.add('highlight');
            } else {
                card.style.display = 'none';
                card.classList.remove('highlight');
            }
        });

        if (lowerQuery && document.querySelectorAll('.task-card[style="display: none;"]').length === AppState.tasks.length) {
            Toast.show('info', 'No Results', `No tasks found matching "${query}"`);
        }
    }
};

const DragDrop = {
    
    init() {

        Object.values(DOM.columns).forEach(column => {
            column.addEventListener('dragover', this.handleDragOver);
            column.addEventListener('dragleave', this.handleDragLeave);
            column.addEventListener('drop', this.handleDrop);
        });
    },

    
    handleDragStart(e, task) {
        AppState.draggedTask = task;
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.id);

        setTimeout(() => {
            e.target.style.opacity = '0.5';
        }, 0);
    },

    
    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        e.target.style.opacity = '';
        AppState.draggedTask = null;

        document.querySelectorAll('.kanban-column').forEach(col => {
            col.classList.remove('drag-over');
        });
    },

    
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const column = e.target.closest('.kanban-column');
        if (column) {
            column.classList.add('drag-over');
        }
    },

    
    handleDragLeave(e) {
        const column = e.target.closest('.kanban-column');
        if (column && !column.contains(e.relatedTarget)) {
            column.classList.remove('drag-over');
        }
    },

    
    handleDrop(e) {
        e.preventDefault();

        const column = e.target.closest('.kanban-column');
        if (!column || !AppState.draggedTask) return;

        column.classList.remove('drag-over');

        const newColumn = column.dataset.column;
        const taskId = e.dataTransfer.getData('text/plain');

        TaskManager.moveTask(taskId, newColumn);
    }
};

const ThemeManager = {
    
    init() {

        const savedTheme = Utils.loadFromStorage('flowhub_theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        AppState.theme = savedTheme || (prefersDark ? 'dark' : 'light');
        this.applyTheme(AppState.theme);

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!Utils.loadFromStorage('flowhub_theme')) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    },

    
    toggle() {
        AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(AppState.theme);
        Utils.saveToStorage('flowhub_theme', AppState.theme);

        Toast.show('info', 'Theme Changed', `Switched to ${AppState.theme} mode`);
    },

    
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        AppState.theme = theme;
    }
};

const KeyboardShortcuts = {
    
    init() {
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
    },

    
    handleKeydown(e) {

        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

        if (e.key === 'Escape') {
            Modal.closeTop();
            this.closeDropdowns();
            return;
        }

        if (e.key === 'Tab' && Modal.openModals.length > 0) {
            Modal.trapFocus(e, Modal.openModals[Modal.openModals.length - 1]);
            return;
        }

        if (isTyping) return;

        if (e.key === '?' || (e.shiftKey && e.key === '/')) {
            e.preventDefault();
            Modal.open(DOM.shortcutsModal);
            return;
        }

        if (e.key === 'n' || e.key === 'N') {
            e.preventDefault();
            this.openNewTaskModal();
            return;
        }

        if (e.key === 't' || e.key === 'T') {
            e.preventDefault();
            ThemeManager.toggle();
            return;
        }

        if (e.key === '/') {
            e.preventDefault();
            DOM.searchInput.focus();
            return;
        }
    },

    
    openNewTaskModal(column = 'todo') {
        TaskManager.resetTaskModal();
        DOM.taskColumn.value = column;
        Modal.open(DOM.taskModal);
    },

    
    closeDropdowns() {
        DOM.userMenu.classList.remove('show');
        DOM.avatarBtn.setAttribute('aria-expanded', 'false');
    }
};

const FormValidator = {
    
    validateTaskForm() {
        let isValid = true;
        const title = DOM.taskTitle.value.trim();

        DOM.titleError.textContent = '';
        DOM.taskTitle.classList.remove('error');

        if (!title) {
            DOM.titleError.textContent = 'Task title is required';
            DOM.taskTitle.classList.add('error');
            DOM.taskTitle.focus();
            this.shakeElement(DOM.taskTitle);
            isValid = false;
        } else if (title.length < 3) {
            DOM.titleError.textContent = 'Title must be at least 3 characters';
            DOM.taskTitle.classList.add('error');
            DOM.taskTitle.focus();
            this.shakeElement(DOM.taskTitle);
            isValid = false;
        } else if (title.length > 100) {
            DOM.titleError.textContent = 'Title must be less than 100 characters';
            DOM.taskTitle.classList.add('error');
            DOM.taskTitle.focus();
            this.shakeElement(DOM.taskTitle);
            isValid = false;
        }

        return isValid;
    },

    
    shakeElement(element) {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }
};

function bindEvents() {

    DOM.themeToggle.addEventListener('click', () => ThemeManager.toggle());

    DOM.helpBtn.addEventListener('click', () => Modal.open(DOM.shortcutsModal));

    DOM.newTaskBtn.addEventListener('click', () => KeyboardShortcuts.openNewTaskModal());

    document.querySelectorAll('.column-add').forEach(btn => {
        btn.addEventListener('click', () => {
            KeyboardShortcuts.openNewTaskModal(btn.dataset.column);
        });
    });

    document.getElementById('close-shortcuts').addEventListener('click', () => {
        Modal.close(DOM.shortcutsModal);
    });

    document.getElementById('close-task-modal').addEventListener('click', () => {
        Modal.close(DOM.taskModal);

        setTimeout(() => TaskManager.resetTaskModal(), 250);
    });
    document.getElementById('cancel-task').addEventListener('click', () => {
        Modal.close(DOM.taskModal);

        setTimeout(() => TaskManager.resetTaskModal(), 250);
    });

    DOM.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (FormValidator.validateTaskForm()) {
            if (AppState.editingTaskId) {

                TaskManager.updateTask(
                    AppState.editingTaskId,
                    DOM.taskTitle.value.trim(),
                    DOM.taskDescription.value.trim(),
                    DOM.taskPriority.value,
                    DOM.taskColumn.value
                );
            } else {

                TaskManager.createTask(
                    DOM.taskTitle.value.trim(),
                    DOM.taskDescription.value.trim(),
                    DOM.taskPriority.value,
                    DOM.taskColumn.value
                );
            }
            Modal.close(DOM.taskModal);

            setTimeout(() => TaskManager.resetTaskModal(), 250);
        }
    });

    document.getElementById('cancel-delete').addEventListener('click', () => {
        Modal.close(DOM.deleteModal);
        AppState.taskToDelete = null;
    });
    document.getElementById('confirm-delete').addEventListener('click', () => {
        if (AppState.taskToDelete) {
            TaskManager.deleteTask(AppState.taskToDelete);
            AppState.taskToDelete = null;
        }
        Modal.close(DOM.deleteModal);
    });

    [DOM.shortcutsModal, DOM.taskModal, DOM.deleteModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                Modal.close(modal);

                if (modal === DOM.taskModal) {
                    setTimeout(() => TaskManager.resetTaskModal(), 250);
                }
            }
        });
    });

    DOM.avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = DOM.userMenu.classList.toggle('show');
        DOM.avatarBtn.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', (e) => {

        if (!DOM.avatarBtn.contains(e.target) && !DOM.userMenu.contains(e.target)) {
            DOM.userMenu.classList.remove('show');
            DOM.avatarBtn.setAttribute('aria-expanded', 'false');
        }

        if (!e.target.closest('.task-menu-btn') && !e.target.closest('.task-dropdown')) {
            TaskManager.closeAllDropdowns();
        }
    });

    const debouncedSearch = Utils.debounce((query) => {
        TaskManager.searchTasks(query);
    }, 300);

    DOM.searchInput.addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });

    DOM.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            DOM.searchInput.value = '';
            TaskManager.searchTasks('');
            DOM.searchInput.blur();
        }
    });

    DOM.taskTitle.addEventListener('input', () => {
        if (DOM.taskTitle.value.trim()) {
            DOM.titleError.textContent = '';
            DOM.taskTitle.classList.remove('error');
        }
    });

    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', () => {
            Toast.show('info', 'Coming Soon', 'This feature is under development');
            DOM.userMenu.classList.remove('show');
        });
    });
}

function init() {

    ThemeManager.init();
    Onboarding.init();
    TaskManager.init();
    DragDrop.init();
    KeyboardShortcuts.init();
    bindEvents();

    console.log('%c FlowHub Initialized ', 'background: #6366f1; color: white; padding: 4px 8px; border-radius: 4px;');
    console.log('Press ? for keyboard shortcuts');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
