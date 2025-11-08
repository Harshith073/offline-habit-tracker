/**
 * Main Application Controller
 * Handles UI interactions and coordinates between modules
 */

const App = {
    currentView: 'dashboard',
    editingHabitId: null,
    deleteHabitId: null,
    reminderCheckInterval: null,

    /**
     * Initialize the application
     */
    init() {
        console.log('Initializing Habit Tracker...');

        // Set up event listeners
        this.attachEventListeners();

        // Initialize calendar
        Calendar.init();

        // Render initial view
        this.renderDashboard();

        // Update today's date display
        this.updateTodayDate();

        // Request notification permission
        this.requestNotificationPermission();

        // Start reminder checker
        this.startReminderChecker();

        // Register service worker for offline support
        this.registerServiceWorker();

        console.log('Habit Tracker initialized successfully!');
    },

    /**
     * Attach event listeners to UI elements
     */
    attachEventListeners() {
        // Add Habit Button
        const addHabitBtn = document.getElementById('addHabitBtn');
        if (addHabitBtn) {
            addHabitBtn.addEventListener('click', () => this.showAddHabitModal());
        }

        // View Toggle Button
        const viewToggle = document.getElementById('viewToggle');
        if (viewToggle) {
            viewToggle.addEventListener('click', () => this.toggleView());
        }

        // Habit Form
        const habitForm = document.getElementById('habitForm');
        if (habitForm) {
            habitForm.addEventListener('submit', (e) => this.handleHabitFormSubmit(e));
        }

        // Modal Close Buttons
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideHabitModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideHabitModal());
        }

        // Delete Modal
        const closeDeleteModal = document.getElementById('closeDeleteModal');
        const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

        if (closeDeleteModal) {
            closeDeleteModal.addEventListener('click', () => this.hideDeleteModal());
        }
        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', () => this.hideDeleteModal());
        }
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => this.confirmDeleteHabit());
        }

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            const habitModal = document.getElementById('habitModal');
            const deleteModal = document.getElementById('deleteModal');

            if (e.target === habitModal) {
                this.hideHabitModal();
            }
            if (e.target === deleteModal) {
                this.hideDeleteModal();
            }
        });
    },

    /**
     * Update today's date display
     */
    updateTodayDate() {
        const todayDateEl = document.getElementById('todayDate');
        if (!todayDateEl) return;

        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        todayDateEl.textContent = today.toLocaleDateString('en-US', options);
    },

    /**
     * Toggle between dashboard and calendar view
     */
    toggleView() {
        const dashboardView = document.getElementById('dashboardView');
        const calendarView = document.getElementById('calendarView');
        const viewToggle = document.getElementById('viewToggle');

        if (this.currentView === 'dashboard') {
            // Switch to calendar
            dashboardView.classList.remove('active');
            calendarView.classList.add('active');
            viewToggle.textContent = '📊 Dashboard';
            this.currentView = 'calendar';
            Calendar.render();
        } else {
            // Switch to dashboard
            calendarView.classList.remove('active');
            dashboardView.classList.add('active');
            viewToggle.textContent = '📅 Calendar';
            this.currentView = 'dashboard';
            this.renderDashboard();
        }
    },

    /**
     * Render the dashboard view
     */
    renderDashboard() {
        this.updateStats();
        this.renderHabitsList();
    },

    /**
     * Update statistics cards
     */
    updateStats() {
        const stats = Statistics.getOverallStats();

        // Update stat cards
        document.getElementById('totalHabits').textContent = stats.totalHabits;
        document.getElementById('todayCompleted').textContent = stats.completedToday;
        document.getElementById('completionRate').textContent = `${stats.completionRate}%`;
        document.getElementById('activeStreaks').textContent = stats.activeStreaks;
    },

    /**
     * Render the habits list
     */
    renderHabitsList() {
        const habitsList = document.getElementById('habitsList');
        const emptyState = document.getElementById('emptyState');
        const habits = Storage.getHabits();

        if (habits.length === 0) {
            habitsList.style.display = 'none';
            emptyState.classList.add('show');
            return;
        }

        habitsList.style.display = 'grid';
        emptyState.classList.remove('show');
        habitsList.innerHTML = '';

        habits.forEach(habit => {
            const card = this.createHabitCard(habit);
            habitsList.appendChild(card);
        });
    },

    /**
     * Create a habit card element
     * @param {Object} habit - Habit object
     * @returns {HTMLElement} Habit card element
     */
    createHabitCard(habit) {
        const stats = Statistics.getHabitStats(habit.id);
        const today = Statistics.getTodayDate();
        const isCompleted = Storage.isHabitCompleted(habit.id, today);

        const card = document.createElement('div');
        card.className = 'habit-card';
        card.style.borderLeftColor = habit.color;

        if (isCompleted) {
            card.classList.add('completed');
        }

        // Category icons
        const categoryIcons = {
            health: '🏃',
            productivity: '💼',
            learning: '📚',
            mindfulness: '🧘',
            social: '👥',
            creative: '🎨',
            other: '📌'
        };

        const categoryIcon = categoryIcons[habit.category] || '📌';

        card.innerHTML = `
            <div class="habit-header">
                <h3 class="habit-title">${this.escapeHtml(habit.name)}</h3>
                <div class="habit-actions">
                    <button class="habit-action-btn" onclick="App.showEditHabitModal('${habit.id}')" title="Edit">
                        ✏️
                    </button>
                    <button class="habit-action-btn" onclick="App.showDeleteModal('${habit.id}')" title="Delete">
                        🗑️
                    </button>
                </div>
            </div>

            ${habit.description ? `<p class="habit-description">${this.escapeHtml(habit.description)}</p>` : ''}

            <div class="habit-category">
                ${categoryIcon} ${this.capitalize(habit.category)}
            </div>

            <div class="habit-stats">
                <div class="habit-stat">
                    <div class="habit-stat-label">Streak</div>
                    <div class="habit-stat-value">${stats.currentStreak} 🔥</div>
                </div>
                <div class="habit-stat">
                    <div class="habit-stat-label">Best</div>
                    <div class="habit-stat-value">${stats.longestStreak}</div>
                </div>
                <div class="habit-stat">
                    <div class="habit-stat-label">Success</div>
                    <div class="habit-stat-value">${stats.successRate}%</div>
                </div>
            </div>
        `;

        // Make card clickable to toggle completion
        card.addEventListener('click', (e) => {
            // Don't toggle if clicking on action buttons
            if (e.target.closest('.habit-action-btn')) {
                return;
            }

            Storage.toggleCompletion(habit.id, today);
            this.renderDashboard();
            this.showToast(
                isCompleted ? 'Habit marked as incomplete' : 'Great job! Habit completed! 🎉',
                isCompleted ? 'error' : 'success'
            );
        });

        return card;
    },

    /**
     * Show add habit modal
     */
    showAddHabitModal() {
        this.editingHabitId = null;
        document.getElementById('modalTitle').textContent = 'Add New Habit';
        document.getElementById('habitForm').reset();
        document.getElementById('habitId').value = '';
        this.showHabitModal();
    },

    /**
     * Show edit habit modal
     * @param {string} habitId - The habit ID
     */
    showEditHabitModal(habitId) {
        this.editingHabitId = habitId;
        const habit = Storage.getHabit(habitId);

        if (!habit) {
            this.showToast('Habit not found', 'error');
            return;
        }

        document.getElementById('modalTitle').textContent = 'Edit Habit';
        document.getElementById('habitName').value = habit.name;
        document.getElementById('habitDescription').value = habit.description || '';
        document.getElementById('habitCategory').value = habit.category;
        document.getElementById('habitReminder').value = habit.reminder || '';
        document.getElementById('habitId').value = habit.id;

        // Set color
        const colorInputs = document.querySelectorAll('input[name="color"]');
        colorInputs.forEach(input => {
            if (input.value === habit.color) {
                input.checked = true;
            }
        });

        this.showHabitModal();
    },

    /**
     * Show habit modal
     */
    showHabitModal() {
        const modal = document.getElementById('habitModal');
        modal.classList.add('show');
    },

    /**
     * Hide habit modal
     */
    hideHabitModal() {
        const modal = document.getElementById('habitModal');
        modal.classList.remove('show');
        this.editingHabitId = null;
    },

    /**
     * Handle habit form submission
     * @param {Event} e - Form submit event
     */
    handleHabitFormSubmit(e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('habitName').value.trim(),
            description: document.getElementById('habitDescription').value.trim(),
            category: document.getElementById('habitCategory').value,
            color: document.querySelector('input[name="color"]:checked').value,
            reminder: document.getElementById('habitReminder').value || null
        };

        if (!formData.name) {
            this.showToast('Please enter a habit name', 'error');
            return;
        }

        if (this.editingHabitId) {
            // Update existing habit
            Storage.updateHabit(this.editingHabitId, formData);
            this.showToast('Habit updated successfully!', 'success');
        } else {
            // Create new habit
            Storage.createHabit(formData);
            this.showToast('Habit created successfully!', 'success');
        }

        this.hideHabitModal();
        this.renderDashboard();
        Calendar.render();
    },

    /**
     * Show delete confirmation modal
     * @param {string} habitId - The habit ID
     */
    showDeleteModal(habitId) {
        this.deleteHabitId = habitId;
        const modal = document.getElementById('deleteModal');
        modal.classList.add('show');
    },

    /**
     * Hide delete confirmation modal
     */
    hideDeleteModal() {
        const modal = document.getElementById('deleteModal');
        modal.classList.remove('show');
        this.deleteHabitId = null;
    },

    /**
     * Confirm habit deletion
     */
    confirmDeleteHabit() {
        if (!this.deleteHabitId) return;

        const success = Storage.deleteHabit(this.deleteHabitId);

        if (success) {
            this.showToast('Habit deleted successfully', 'success');
            this.renderDashboard();
            Calendar.render();
        } else {
            this.showToast('Failed to delete habit', 'error');
        }

        this.hideDeleteModal();
    },

    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Toast type (success, error)
     */
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;

        // Trigger reflow to restart animation
        void toast.offsetWidth;

        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    /**
     * Request notification permission
     */
    async requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            try {
                await Notification.requestPermission();
            } catch (error) {
                console.log('Notification permission denied');
            }
        }
    },

    /**
     * Show browser notification
     * @param {string} title - Notification title
     * @param {string} body - Notification body
     */
    showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: '📊',
                badge: '📊'
            });
        }
    },

    /**
     * Start reminder checker
     */
    startReminderChecker() {
        // Check reminders every minute
        this.reminderCheckInterval = setInterval(() => {
            this.checkReminders();
        }, 60000);

        // Also check immediately
        this.checkReminders();
    },

    /**
     * Check for due reminders
     */
    checkReminders() {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const today = Statistics.getTodayDate();

        const habits = Storage.getHabits();

        habits.forEach(habit => {
            if (habit.reminder === currentTime) {
                const isCompleted = Storage.isHabitCompleted(habit.id, today);

                if (!isCompleted) {
                    this.showNotification(
                        'Habit Reminder',
                        `Time to complete: ${habit.name}`
                    );
                }
            }
        });
    },

    /**
     * Register service worker for offline support
     */
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                // For now, we'll skip service worker registration
                // Users can still use the app by opening index.html
                console.log('Service worker registration skipped - app works offline via local files');
            } catch (error) {
                console.log('Service worker registration failed:', error);
            }
        }
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Capitalize first letter
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Export for use in other modules
window.App = App;
