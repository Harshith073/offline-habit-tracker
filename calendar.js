/**
 * Calendar Module - Handles calendar view rendering and interactions
 */

const Calendar = {
    currentDate: new Date(),
    selectedHabitId: null,

    /**
     * Initialize calendar
     */
    init() {
        this.render();
        this.attachEventListeners();
    },

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        const prevBtn = document.getElementById('prevMonth');
        const nextBtn = document.getElementById('nextMonth');
        const habitSelect = document.getElementById('habitSelect');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousMonth());
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextMonth());
        }

        if (habitSelect) {
            habitSelect.addEventListener('change', (e) => {
                this.selectedHabitId = e.target.value || null;
                this.render();
            });
        }
    },

    /**
     * Go to previous month
     */
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.render();
    },

    /**
     * Go to next month
     */
    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.render();
    },

    /**
     * Update habit selector dropdown
     */
    updateHabitSelector() {
        const select = document.getElementById('habitSelect');
        if (!select) return;

        const habits = Storage.getHabits();

        // Clear existing options except "All Habits"
        select.innerHTML = '<option value="">All Habits</option>';

        // Add habit options
        habits.forEach(habit => {
            const option = document.createElement('option');
            option.value = habit.id;
            option.textContent = habit.name;
            select.appendChild(option);
        });

        // Restore selection
        if (this.selectedHabitId) {
            select.value = this.selectedHabitId;
        }
    },

    /**
     * Render the calendar
     */
    render() {
        this.updateMonthHeader();
        this.updateHabitSelector();
        this.renderCalendarGrid();
    },

    /**
     * Update month header
     */
    updateMonthHeader() {
        const header = document.getElementById('currentMonth');
        if (!header) return;

        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        const month = monthNames[this.currentDate.getMonth()];
        const year = this.currentDate.getFullYear();

        header.textContent = `${month} ${year}`;
    },

    /**
     * Render the calendar grid
     */
    renderCalendarGrid() {
        const grid = document.getElementById('calendarGrid');
        if (!grid) return;

        // Clear grid
        grid.innerHTML = '';

        // Add day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });

        // Get first and last day of the month
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        // Add empty cells for days before month starts
        const startingDayOfWeek = firstDay.getDay();
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            grid.appendChild(emptyDay);
        }

        // Add days of the month
        const today = Statistics.getTodayDate();

        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const dateString = Statistics.formatDate(date);

            const dayCell = this.createDayCell(dateString, dateString === today);
            grid.appendChild(dayCell);
        }

        // Add empty cells to complete the grid
        const totalCells = startingDayOfWeek + lastDay.getDate();
        const remainingCells = 7 - (totalCells % 7);
        if (remainingCells < 7) {
            for (let i = 0; i < remainingCells; i++) {
                const emptyDay = document.createElement('div');
                emptyDay.className = 'calendar-day other-month';
                grid.appendChild(emptyDay);
            }
        }
    },

    /**
     * Create a calendar day cell
     * @param {string} dateString - Date string (YYYY-MM-DD)
     * @param {boolean} isToday - Whether this is today's date
     * @returns {HTMLElement} Day cell element
     */
    createDayCell(dateString, isToday) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';

        const date = Statistics.parseDate(dateString);
        const dayNumber = date.getDate();

        if (isToday) {
            dayCell.classList.add('today');
        }

        // Check if date is in the future
        if (Statistics.isFutureDate(dateString)) {
            dayCell.classList.add('future');
        }

        // Add day number
        const numberDiv = document.createElement('div');
        numberDiv.className = 'calendar-day-number';
        numberDiv.textContent = dayNumber;
        dayCell.appendChild(numberDiv);

        // Check completion status
        if (this.selectedHabitId) {
            // Single habit view
            const isCompleted = Storage.isHabitCompleted(this.selectedHabitId, dateString);

            if (isCompleted) {
                dayCell.classList.add('completed');
            } else if (!Statistics.isFutureDate(dateString)) {
                // Check if habit existed on this date
                const habit = Storage.getHabit(this.selectedHabitId);
                if (habit) {
                    const createdDate = Statistics.formatDate(new Date(habit.createdAt));
                    if (dateString >= createdDate) {
                        dayCell.classList.add('missed');
                    }
                }
            }

            // Add click handler for toggling
            if (!Statistics.isFutureDate(dateString)) {
                dayCell.style.cursor = 'pointer';
                dayCell.addEventListener('click', () => {
                    Storage.toggleCompletion(this.selectedHabitId, dateString);
                    this.render();

                    // Also update dashboard if visible
                    if (typeof App !== 'undefined' && App.renderDashboard) {
                        App.renderDashboard();
                    }
                });
            }
        } else {
            // All habits view - show indicators
            const habits = Storage.getHabits();
            const completions = Storage.getDateCompletions(dateString);

            if (completions.length > 0) {
                const indicator = document.createElement('div');
                indicator.className = 'calendar-day-indicator';
                indicator.title = `${completions.length} habit${completions.length > 1 ? 's' : ''} completed`;

                // Color based on completion percentage
                const completionRate = (completions.length / habits.length) * 100;
                if (completionRate === 100) {
                    indicator.style.background = '#00B894'; // Full completion
                } else if (completionRate >= 50) {
                    indicator.style.background = '#FDCB6E'; // Partial completion
                } else {
                    indicator.style.background = '#6C5CE7'; // Some completion
                }

                dayCell.appendChild(indicator);
            }
        }

        return dayCell;
    },

    /**
     * Go to today
     */
    goToToday() {
        this.currentDate = new Date();
        this.render();
    },

    /**
     * Select a specific habit
     * @param {string} habitId - The habit ID
     */
    selectHabit(habitId) {
        this.selectedHabitId = habitId;
        const select = document.getElementById('habitSelect');
        if (select) {
            select.value = habitId;
        }
        this.render();
    }
};
