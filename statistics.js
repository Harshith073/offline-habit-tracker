/**
 * Statistics Module - Handles all statistics calculations
 * Calculates streaks, success rates, and other metrics
 */

const Statistics = {
    /**
     * Get today's date in YYYY-MM-DD format
     * @returns {string} Date string
     */
    getTodayDate() {
        const today = new Date();
        return this.formatDate(today);
    },

    /**
     * Format a date object to YYYY-MM-DD string
     * @param {Date} date - Date object
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    /**
     * Parse a date string to Date object
     * @param {string} dateString - Date string (YYYY-MM-DD)
     * @returns {Date} Date object
     */
    parseDate(dateString) {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
    },

    /**
     * Get date N days ago
     * @param {number} days - Number of days
     * @returns {string} Date string
     */
    getDaysAgo(days) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return this.formatDate(date);
    },

    /**
     * Calculate days between two dates
     * @param {string} date1 - First date (YYYY-MM-DD)
     * @param {string} date2 - Second date (YYYY-MM-DD)
     * @returns {number} Number of days
     */
    daysBetween(date1, date2) {
        const d1 = this.parseDate(date1);
        const d2 = this.parseDate(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    /**
     * Calculate current streak for a habit
     * @param {string} habitId - The habit ID
     * @returns {number} Current streak count
     */
    getCurrentStreak(habitId) {
        const habit = Storage.getHabit(habitId);
        if (!habit) return 0;

        const today = this.getTodayDate();
        const createdDate = this.formatDate(new Date(habit.createdAt));
        let streak = 0;
        let currentDate = today;

        // Check from today backwards
        while (currentDate >= createdDate) {
            if (Storage.isHabitCompleted(habitId, currentDate)) {
                streak++;
                // Move to previous day
                const date = this.parseDate(currentDate);
                date.setDate(date.getDate() - 1);
                currentDate = this.formatDate(date);
            } else {
                // Streak broken
                break;
            }
        }

        return streak;
    },

    /**
     * Calculate longest streak for a habit
     * @param {string} habitId - The habit ID
     * @returns {number} Longest streak count
     */
    getLongestStreak(habitId) {
        const habit = Storage.getHabit(habitId);
        if (!habit) return 0;

        const completions = Storage.getHabitCompletions(habitId);
        if (completions.length === 0) return 0;

        // Sort completions by date
        const sortedDates = completions
            .map(c => c.date)
            .sort();

        let longestStreak = 1;
        let currentStreak = 1;

        for (let i = 1; i < sortedDates.length; i++) {
            const prevDate = this.parseDate(sortedDates[i - 1]);
            const currDate = this.parseDate(sortedDates[i]);

            // Check if dates are consecutive
            const diffDays = (currDate - prevDate) / (1000 * 60 * 60 * 24);

            if (diffDays === 1) {
                currentStreak++;
                longestStreak = Math.max(longestStreak, currentStreak);
            } else {
                currentStreak = 1;
            }
        }

        return longestStreak;
    },

    /**
     * Calculate success rate for a habit
     * @param {string} habitId - The habit ID
     * @param {number} days - Number of days to calculate (default: 30)
     * @returns {number} Success rate as percentage (0-100)
     */
    getSuccessRate(habitId, days = 30) {
        const habit = Storage.getHabit(habitId);
        if (!habit) return 0;

        const today = this.getTodayDate();
        const createdDate = this.formatDate(new Date(habit.createdAt));
        const startDate = this.getDaysAgo(days - 1);

        // Use the later of creation date or start date
        const effectiveStartDate = createdDate > startDate ? createdDate : startDate;

        // Count days from effective start to today
        const totalDays = this.daysBetween(effectiveStartDate, today) + 1;

        // Count completions in this period
        const completions = Storage.getHabitCompletionsInRange(
            habitId,
            effectiveStartDate,
            today
        );

        const completedDays = completions.length;
        return totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
    },

    /**
     * Get total completions for a habit
     * @param {string} habitId - The habit ID
     * @returns {number} Total completion count
     */
    getTotalCompletions(habitId) {
        const completions = Storage.getHabitCompletions(habitId);
        return completions.length;
    },

    /**
     * Get statistics for a single habit
     * @param {string} habitId - The habit ID
     * @returns {Object} Statistics object
     */
    getHabitStats(habitId) {
        return {
            currentStreak: this.getCurrentStreak(habitId),
            longestStreak: this.getLongestStreak(habitId),
            successRate: this.getSuccessRate(habitId),
            totalCompletions: this.getTotalCompletions(habitId),
            completedToday: Storage.isHabitCompleted(habitId, this.getTodayDate())
        };
    },

    /**
     * Get overall statistics for all habits
     * @returns {Object} Overall statistics
     */
    getOverallStats() {
        const habits = Storage.getHabits();
        const today = this.getTodayDate();
        const todayCompletions = Storage.getDateCompletions(today);

        let totalCurrentStreaks = 0;
        let totalSuccessRate = 0;

        habits.forEach(habit => {
            const currentStreak = this.getCurrentStreak(habit.id);
            if (currentStreak > 0) {
                totalCurrentStreaks++;
            }
            totalSuccessRate += this.getSuccessRate(habit.id);
        });

        const avgSuccessRate = habits.length > 0
            ? Math.round(totalSuccessRate / habits.length)
            : 0;

        return {
            totalHabits: habits.length,
            completedToday: todayCompletions.length,
            completionRate: avgSuccessRate,
            activeStreaks: totalCurrentStreaks
        };
    },

    /**
     * Get completion history for a habit
     * @param {string} habitId - The habit ID
     * @param {number} days - Number of days (default: 30)
     * @returns {Array} Array of {date, completed} objects
     */
    getCompletionHistory(habitId, days = 30) {
        const history = [];
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = this.formatDate(date);

            history.push({
                date: dateString,
                completed: Storage.isHabitCompleted(habitId, dateString)
            });
        }

        return history;
    },

    /**
     * Get weekly completion data for a habit
     * @param {string} habitId - The habit ID
     * @returns {Object} Weekly stats by day of week
     */
    getWeeklyPattern(habitId) {
        const completions = Storage.getHabitCompletions(habitId);
        const dayStats = {
            0: { total: 0, completed: 0 }, // Sunday
            1: { total: 0, completed: 0 }, // Monday
            2: { total: 0, completed: 0 }, // Tuesday
            3: { total: 0, completed: 0 }, // Wednesday
            4: { total: 0, completed: 0 }, // Thursday
            5: { total: 0, completed: 0 }, // Friday
            6: { total: 0, completed: 0 }  // Saturday
        };

        completions.forEach(completion => {
            const date = this.parseDate(completion.date);
            const dayOfWeek = date.getDay();
            dayStats[dayOfWeek].completed++;
        });

        // Calculate total possible days for each day of week
        const habit = Storage.getHabit(habitId);
        if (habit) {
            const createdDate = new Date(habit.createdAt);
            const today = new Date();

            for (let d = new Date(createdDate); d <= today; d.setDate(d.getDate() + 1)) {
                const dayOfWeek = d.getDay();
                dayStats[dayOfWeek].total++;
            }
        }

        // Calculate percentages
        const result = {};
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        Object.keys(dayStats).forEach(day => {
            const stats = dayStats[day];
            result[dayNames[day]] = {
                completed: stats.completed,
                total: stats.total,
                percentage: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
            };
        });

        return result;
    },

    /**
     * Get best performing habits
     * @param {number} limit - Number of habits to return
     * @returns {Array} Array of habits sorted by success rate
     */
    getBestHabits(limit = 5) {
        const habits = Storage.getHabits();

        return habits
            .map(habit => ({
                ...habit,
                stats: this.getHabitStats(habit.id)
            }))
            .sort((a, b) => b.stats.successRate - a.stats.successRate)
            .slice(0, limit);
    },

    /**
     * Check if a date is in the future
     * @param {string} dateString - Date string (YYYY-MM-DD)
     * @returns {boolean} True if date is in the future
     */
    isFutureDate(dateString) {
        const date = this.parseDate(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date > today;
    },

    /**
     * Check if a date is today
     * @param {string} dateString - Date string (YYYY-MM-DD)
     * @returns {boolean} True if date is today
     */
    isToday(dateString) {
        return dateString === this.getTodayDate();
    }
};
