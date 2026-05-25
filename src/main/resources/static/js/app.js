/* ==========================================================================
   INFINITYTASK CORE JAVASCRIPT - SPA STATE MANAGEMENT & REST INTEGRATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. STATE VARIABLES
    let tasks = [];
    let activeFilter = 'all';
    let searchQuery = '';
    const API_BASE_URL = '/api/todos';

    // Focus Timer Variables
    let timerInterval = null;
    let timerDuration = 1500; // 25 minutes default (seconds)
    let timerTimeRemaining = 1500;
    let timerIsRunning = false;

    // 2. DOM ELEMENT REFERENCES
    const taskList = document.getElementById('task-list');
    const noTasksState = document.getElementById('no-tasks-state');
    const searchInput = document.getElementById('task-search-input');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const openAddModalBtn = document.getElementById('open-add-modal-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelModalBtn = document.getElementById('cancel-modal-btn');
    const taskModal = document.getElementById('task-modal');
    const taskForm = document.getElementById('task-form');
    
    // Modal fields
    const modalTitle = document.getElementById('modal-title');
    const taskIdField = document.getElementById('task-id-field');
    const taskTitleField = document.getElementById('task-title-field');
    const taskDescField = document.getElementById('task-desc-field');
    const taskDueField = document.getElementById('task-due-field');
    const titleError = document.getElementById('title-error');
    
    // Stats elements
    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statCompleted = document.getElementById('stat-completed');
    const completionPercentage = document.getElementById('completion-percentage');
    const dashboardProgressBar = document.getElementById('dashboard-progress-bar');
    const toastContainer = document.getElementById('toast-container');

    // Focus Timer Elements
    const timerMinutes = document.getElementById('timer-minutes');
    const timerSeconds = document.getElementById('timer-seconds');
    const timerStartBtn = document.getElementById('timer-start-btn');
    const timerResetBtn = document.getElementById('timer-reset-btn');
    const presetBtns = document.querySelectorAll('.preset-btn');

    // 3. CORE API INTEGRATIONS
    
    // Fetch all tasks from server
    async function fetchTasks() {
        showLoadingState();
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Failed to retrieve task data');
            tasks = await response.json();
            renderTasks();
            updateStats();
        } catch (error) {
            console.error('Error fetching tasks:', error);
            showToast('Unable to synchronize with the server', 'error');
            taskList.innerHTML = `<div class="loading-spinner-container"><p class="validation-error" style="display:block;">Sync Error: Could not connect to API backend.</p></div>`;
        }
    }

    // Update real-time statistics
    async function updateStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`);
            if (!response.ok) throw new Error('Failed to retrieve statistics');
            const stats = await response.json();
            
            // Animate number updates
            animateCounter(statTotal, stats.total);
            animateCounter(statPending, stats.pending);
            animateCounter(statCompleted, stats.completed);
            
            // Update percentage pill
            completionPercentage.innerText = `${stats.completionRate}%`;
            
            // Update progress bar width
            dashboardProgressBar.style.width = `${stats.completionRate}%`;
        } catch (error) {
            console.error('Error fetching statistics:', error);
        }
    }

    // Toggle Task Completed Status
    async function toggleTaskStatus(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}/toggle`, {
                method: 'PATCH'
            });
            if (!response.ok) throw new Error('Toggle failed');
            const updatedTask = await response.json();
            
            // Update local state
            tasks = tasks.map(t => t.id === id ? updatedTask : t);
            renderTasks();
            updateStats();
            
            const message = updatedTask.completed ? 'Task marked as completed!' : 'Task marked as active';
            showToast(message, 'success');
        } catch (error) {
            console.error('Error toggling status:', error);
            showToast('Failed to update task status', 'error');
            fetchTasks(); // Revert UI
        }
    }

    // Save Task (Create or Update)
    async function saveTask(event) {
        event.preventDefault();
        
        const title = taskTitleField.value.trim();
        const description = taskDescField.value.trim();
        const dueDate = taskDueField.value ? taskDueField.value : null;
        const id = taskIdField.value;

        if (!title) {
            showValidationError(taskTitleField, 'Title is required');
            return;
        }
        hideValidationError(taskTitleField);

        const payload = { title, description, dueDate };
        const isEdit = !!id;
        
        const url = isEdit ? `${API_BASE_URL}/${id}` : API_BASE_URL;
        const method = isEdit ? 'PUT' : 'POST';

        // Add completed property when editing
        if (isEdit) {
            const originalTask = tasks.find(t => t.id == id);
            payload.completed = originalTask ? originalTask.completed : false;
        }

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.validationErrors && errorData.validationErrors.title) {
                    showValidationError(taskTitleField, errorData.validationErrors.title);
                    return;
                }
                throw new Error('Database insertion failed');
            }

            const savedTask = await response.json();
            
            if (isEdit) {
                tasks = tasks.map(t => t.id == id ? savedTask : t);
                showToast('Task updated successfully', 'success');
            } else {
                tasks.unshift(savedTask); // Add to the top
                showToast('Task created successfully', 'success');
            }
            
            closeModal();
            renderTasks();
            updateStats();
        } catch (error) {
            console.error('Error saving task:', error);
            showToast('Could not save task details', 'error');
        }
    }

    // Delete Task
    async function deleteTask(id) {
        if (!confirm('Are you sure you want to permanently delete this task?')) return;
        
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Deletion failed');

            // Remove from state
            tasks = tasks.filter(t => t.id !== id);
            renderTasks();
            updateStats();
            showToast('Task deleted successfully', 'success');
        } catch (error) {
            console.error('Error deleting task:', error);
            showToast('Failed to delete task from system', 'error');
        }
    }

    // 4. RENDERING & UI GENERATION

    function renderTasks() {
        taskList.innerHTML = '';
        
        // Filter tasks
        const filteredTasks = tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchQuery) || 
                                 (task.description && task.description.toLowerCase().includes(searchQuery));
            
            if (!matchesSearch) return false;
            if (activeFilter === 'all') return true;
            if (activeFilter === 'active') return !task.completed;
            if (activeFilter === 'completed') return task.completed;
            return true;
        });

        // Toggle empty state card
        if (filteredTasks.length === 0) {
            noTasksState.classList.remove('hidden');
            taskList.classList.add('hidden');
            return;
        }
        noTasksState.classList.add('hidden');
        taskList.classList.remove('hidden');

        // Dynamically build and append cards
        filteredTasks.forEach(task => {
            const card = document.createElement('div');
            card.className = `task-item card ${task.completed ? 'completed' : ''}`;
            card.dataset.id = task.id;

            // Compute due date relative COUNTDOWN metadata
            let datePillHTML = '';
            if (task.dueDate) {
                const dateObj = new Date(task.dueDate + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                // Date arithmetic to get exact day difference for task countdown
                const diffTime = dateObj.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                let dateClass = 'date-future';
                let iconName = 'calendar';
                let labelText = '';

                if (task.completed) {
                    // Standard display if completed
                    const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    dateClass = 'date-future';
                    iconName = 'calendar';
                    labelText = `Completed (Due ${formattedDate})`;
                } else {
                    // Active countdown calculations
                    if (diffDays < 0) {
                        dateClass = 'date-overdue';
                        iconName = 'alert-triangle';
                        const daysAgo = Math.abs(diffDays);
                        labelText = `Overdue by ${daysAgo} ${daysAgo === 1 ? 'day' : 'days'}`;
                    } else if (diffDays === 0) {
                        dateClass = 'date-today';
                        iconName = 'bell';
                        labelText = 'Due Today';
                    } else if (diffDays === 1) {
                        dateClass = 'date-future';
                        iconName = 'clock';
                        labelText = '1 day remaining';
                    } else {
                        dateClass = 'date-future';
                        iconName = 'clock';
                        labelText = `${diffDays} days remaining`;
                    }
                }

                datePillHTML = `<span class="meta-pill ${dateClass}"><i data-lucide="${iconName}"></i> ${labelText}</span>`;
            }

            card.innerHTML = `
                <div class="task-item-left">
                    <label class="custom-checkbox">
                        <input type="checkbox" class="task-complete-toggle" ${task.completed ? 'checked' : ''}>
                        <div class="checkbox-box">
                            <i data-lucide="check"></i>
                        </div>
                    </label>
                    <div class="task-content-area">
                        <h4 class="task-title">${escapeHTML(task.title)}</h4>
                        ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ''}
                        <div class="task-meta">
                            ${datePillHTML}
                        </div>
                    </div>
                </div>
                <div class="task-item-right">
                    <button class="action-btn btn-edit" title="Edit Task">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="action-btn btn-delete" title="Delete Task">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;

            // Bind individual card listeners
            const toggle = card.querySelector('.task-complete-toggle');
            toggle.addEventListener('change', () => toggleTaskStatus(task.id));

            const editBtn = card.querySelector('.btn-edit');
            editBtn.addEventListener('click', () => openEditModal(task));

            const deleteBtn = card.querySelector('.btn-delete');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(card);
        });

        // Initialize Lucide Icons for dynamically generated elements
        lucide.createIcons();
    }

    // 5. FOCUS COUNTDOWN TIMER (POMODORO) OPERATION

    function updateTimerDisplay() {
        const mins = Math.floor(timerTimeRemaining / 60);
        const secs = timerTimeRemaining % 60;
        timerMinutes.innerText = mins.toString().padStart(2, '0');
        timerSeconds.innerText = secs.toString().padStart(2, '0');
    }

    function startTimer() {
        if (timerIsRunning) {
            // Pause action
            clearInterval(timerInterval);
            timerIsRunning = false;
            timerStartBtn.innerHTML = '<i data-lucide="play"></i> Start';
            showToast('Focus timer paused', 'success');
        } else {
            // Start action
            timerIsRunning = true;
            timerStartBtn.innerHTML = '<i data-lucide="pause"></i> Pause';
            showToast('Focus countdown started! Stay focused.', 'success');
            
            timerInterval = setInterval(() => {
                if (timerTimeRemaining > 0) {
                    timerTimeRemaining--;
                    updateTimerDisplay();
                } else {
                    clearInterval(timerInterval);
                    timerIsRunning = false;
                    timerStartBtn.innerHTML = '<i data-lucide="play"></i> Start';
                    playTimerAlarm();
                    showToast('Focus countdown complete! Good job.', 'success');
                    timerTimeRemaining = timerDuration;
                    updateTimerDisplay();
                }
            }, 1000);
        }
        lucide.createIcons();
    }

    function resetTimer() {
        clearInterval(timerInterval);
        timerIsRunning = false;
        timerTimeRemaining = timerDuration;
        timerStartBtn.innerHTML = '<i data-lucide="play"></i> Start';
        updateTimerDisplay();
        lucide.createIcons();
        showToast('Focus countdown reset', 'success');
    }

    // Synthesizes a soft browser alert notification tone (A5 pitch) using Web Audio API
    function playTimerAlarm() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime); // Pitch A5
            gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            // Stop alarm tone after 0.6 seconds
            setTimeout(() => osc.stop(), 600);
        } catch (e) {
            console.warn('Audio alert blocked or unsupported:', e);
        }
    }

    // Bind preset buttons
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const secs = parseInt(btn.dataset.seconds);
            timerDuration = secs;
            timerTimeRemaining = secs;
            
            if (timerIsRunning) {
                clearInterval(timerInterval);
                timerIsRunning = false;
                timerStartBtn.innerHTML = '<i data-lucide="play"></i> Start';
            }
            updateTimerDisplay();
            lucide.createIcons();
        });
    });

    // 6. HELPER ACTIONS AND UTILITIES

    function openAddModal() {
        modalTitle.innerText = 'Create New Task';
        taskIdField.value = '';
        taskForm.reset();
        hideValidationError(taskTitleField);
        
        taskDueField.value = '';

        taskModal.classList.remove('hidden');
        taskTitleField.focus();
    }

    function openEditModal(task) {
        modalTitle.innerText = 'Edit Task Details';
        taskIdField.value = task.id;
        taskTitleField.value = task.title;
        taskDescField.value = task.description || '';
        taskDueField.value = task.dueDate || '';
        hideValidationError(taskTitleField);

        taskModal.classList.remove('hidden');
        taskTitleField.focus();
    }

    function closeModal() {
        taskModal.classList.add('hidden');
        taskForm.reset();
    }

    function showLoadingState() {
        taskList.innerHTML = `
            <div class="loading-spinner-container">
                <div class="spinner"></div>
                <p>Syncing task ledger...</p>
            </div>
        `;
    }

    function showValidationError(inputElement, message) {
        inputElement.style.borderColor = 'var(--rose)';
        titleError.innerText = message;
        titleError.style.display = 'block';
    }

    function hideValidationError(inputElement) {
        inputElement.style.borderColor = '';
        titleError.innerText = '';
        titleError.style.display = 'none';
    }

    // Animate stats numbers nicely on change
    function animateCounter(element, targetValue) {
        const startValue = parseInt(element.innerText) || 0;
        if (startValue === targetValue) {
            element.innerText = targetValue;
            return;
        }
        
        const duration = 400; // ms
        const startTime = performance.now();
        
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = progress * (2 - progress);
            const currentValue = Math.floor(startValue + (targetValue - startValue) * easeProgress);
            
            element.innerText = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.innerText = targetValue;
            }
        }
        requestAnimationFrame(update);
    }

    // Dynamic Toast alerts popup
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const iconName = type === 'success' ? 'check-circle' : 'alert-circle';
        
        toast.innerHTML = `
            <i data-lucide="${iconName}"></i>
            <span class="toast-message">${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        lucide.createIcons();
        
        // Slide out and remove after 3.5 seconds
        setTimeout(() => {
            toast.style.animation = 'toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    // Safe inputs mapping (anti-XSS)
    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // 7. GLOBAL EVENT LISTENERS

    // Search input typing
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderTasks();
    });

    // Filter selectors
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeFilter = tab.dataset.filter;
            renderTasks();
        });
    });

    // Focus Timer Event Bindings
    timerStartBtn.addEventListener('click', startTimer);
    timerResetBtn.addEventListener('click', resetTimer);

    // Modal Control Bindings
    openAddModalBtn.addEventListener('click', openAddModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);
    
    // Close modal on background click
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) closeModal();
    });

    // Form submit bind
    taskForm.addEventListener('submit', saveTask);

    // 8. DASHBOARD STARTUP
    fetchTasks();
    updateTimerDisplay(); // Initial load display of focus timer
});
