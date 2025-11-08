/**
 * Storage Manager - Handles all LocalStorage operations
 * Provides methods for CRUD operations on habits and completion data
 */

const Storage = {
    // Keys for LocalStorage
    HABITS_KEY: 'habitTracker_habits',
    COMPLETIONS_KEY: 'habitTracker_completions',
    SETTINGS_KEY: 'habitTracker_settings',

    /**
     * Get all habits from storage
     * @returns {Array} Array of habit objects
     */
    getHabits() {
        try {
            const habits = localStorage.getItem(this.HABITS_KEY);
            return habits ? JSON.parse(habits) : [];
        } catch (error) {
            console.error('Error loading habits:', error);
            return [];
        }
    },

    /**
     * Get a single habit by ID
     * @param {string} habitId - The habit ID
     * @returns {Object|null} Habit object or null
     */
    getHabit(habitId) {
        const habits = this.getHabits();
        return habits.find(h => h.id === habitId) || null;
    },

    /**
     * Save all habits to storage
     * @param {Array} habits - Array of habit objects
     */
    saveHabits(habits) {
        try {
            localStorage.setItem(this.HABITS_KEY, JSON.stringify(habits));
            return true;
        } catch (error) {
            console.error('Error saving habits:', error);
            return false;
        }
    },

    /**
     * Create a new habit
     * @param {Object} habitData - Habit data
     * @returns {Object} Created habit object
     */
    createHabit(habitData) {
        const habits = this.getHabits();
        const newHabit = {
            id: this.generateId(),
            name: habitData.name,
            description: habitData.description || '',
            category: habitData.category || 'other',
            color: habitData.color || '#6C5CE7',
            reminder: habitData.reminder || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        habits.push(newHabit);
        this.saveHabits(habits);
        return newHabit;
    },

    /**
     * Update an existing habit
     * @param {string} habitId - The habit ID
     * @param {Object} updates - Updated data
     * @returns {Object|null} Updated habit or null
     */
    updateHabit(habitId, updates) {
        const habits = this.getHabits();
        const index = habits.findIndex(h => h.id === habitId);

        if (index === -1) return null;

        habits[index] = {
            ...habits[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this.saveHabits(habits);
        return habits[index];
    },

    /**
     * Delete a habit and all its completion data
     * @param {string} habitId - The habit ID
     * @returns {boolean} Success status
     */
    deleteHabit(habitId) {
        const habits = this.getHabits();
        const filteredHabits = habits.filter(h => h.id !== habitId);

        if (habits.length === filteredHabits.length) {
            return false; // Habit not found
        }

        this.saveHabits(filteredHabits);

        // Also delete all completions for this habit
        const completions = this.getCompletions();
        const filteredCompletions = completions.filter(c => c.habitId !== habitId);
        this.saveCompletions(filteredCompletions);

        return true;
    },

    /**
     * Get all completions from storage
     * @returns {Array} Array of completion objects
     */
    getCompletions() {
        try {
            const completions = localStorage.getItem(this.COMPLETIONS_KEY);
            return completions ? JSON.parse(completions) : [];
        } catch (error) {
            console.error('Error loading completions:', error);
            return [];
        }
    },

    /**
     * Save all completions to storage
     * @param {Array} completions - Array of completion objects
     */
    saveCompletions(completions) {
        try {
            localStorage.setItem(this.COMPLETIONS_KEY, JSON.stringify(completions));
            return true;
        } catch (error) {
            console.error('Error saving completions:', error);
            return false;
        }
    },

    /**
     * Get completions for a specific habit
     * @param {string} habitId - The habit ID
     * @returns {Array} Array of completion objects
     */
    getHabitCompletions(habitId) {
        const completions = this.getCompletions();
        return completions.filter(c => c.habitId === habitId);
    },

    /**
     * Get completions for a specific date
     * @param {string} date - Date string (YYYY-MM-DD)
     * @returns {Array} Array of completion objects
     */
    getDateCompletions(date) {
        const completions = this.getCompletions();
        return completions.filter(c => c.date === date);
    },

    /**
     * Check if a habit is completed on a specific date
     * @param {string} habitId - The habit ID
     * @param {string} date - Date string (YYYY-MM-DD)
     * @returns {boolean} Completion status
     */
    isHabitCompleted(habitId, date) {
        const completions = this.getCompletions();
        return completions.some(c => c.habitId === habitId && c.date === date);
    },

    /**
     * Toggle habit completion for a specific date
     * @param {string} habitId - The habit ID
     * @param {string} date - Date string (YYYY-MM-DD)
     * @returns {boolean} New completion status
     */
    toggleCompletion(habitId, date) {
        const completions = this.getCompletions();
        const existingIndex = completions.findIndex(
            c => c.habitId === habitId && c.date === date
        );

        if (existingIndex !== -1) {
            // Remove completion
            completions.splice(existingIndex, 1);
            this.saveCompletions(completions);
            return false;
        } else {
            // Add completion
            completions.push({
                id: this.generateId(),
                habitId: habitId,
                date: date,
                completedAt: new Date().toISOString()
            });
            this.saveCompletions(completions);
            return true;
        }
    },

    /**
     * Get completions within a date range
     * @param {string} startDate - Start date (YYYY-MM-DD)
     * @param {string} endDate - End date (YYYY-MM-DD)
     * @returns {Array} Array of completion objects
     */
    getCompletionsInRange(startDate, endDate) {
        const completions = this.getCompletions();
        return completions.filter(c => c.date >= startDate && c.date <= endDate);
    },

    /**
     * Get habit completions within a date range
     * @param {string} habitId - The habit ID
     * @param {string} startDate - Start date (YYYY-MM-DD)
     * @param {string} endDate - End date (YYYY-MM-DD)
     * @returns {Array} Array of completion objects
     */
    getHabitCompletionsInRange(habitId, startDate, endDate) {
        const completions = this.getCompletionsInRange(startDate, endDate);
        return completions.filter(c => c.habitId === habitId);
    },

    /**
     * Get app settings
     * @returns {Object} Settings object
     */
    getSettings() {
        try {
            const settings = localStorage.getItem(this.SETTINGS_KEY);
            return settings ? JSON.parse(settings) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error loading settings:', error);
            return this.getDefaultSettings();
        }
    },

    /**
     * Save app settings
     * @param {Object} settings - Settings object
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    },

    /**
     * Get default settings
     * @returns {Object} Default settings
     */
    getDefaultSettings() {
        return {
            notificationsEnabled: false,
            theme: 'light',
            firstDayOfWeek: 0 // 0 = Sunday, 1 = Monday
        };
    },

    /**
     * Generate a unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Export all data as JSON
     * @returns {Object} All data
     */
    exportData() {
        return {
            habits: this.getHabits(),
            completions: this.getCompletions(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
    },

    /**
     * Import data from JSON
     * @param {Object} data - Data to import
     * @returns {boolean} Success status
     */
    importData(data) {
        try {
            if (data.habits) this.saveHabits(data.habits);
            if (data.completions) this.saveCompletions(data.completions);
            if (data.settings) this.saveSettings(data.settings);
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    },

    /**
     * Clear all data (use with caution!)
     */
    clearAll() {
        localStorage.removeItem(this.HABITS_KEY);
        localStorage.removeItem(this.COMPLETIONS_KEY);
        localStorage.removeItem(this.SETTINGS_KEY);
    }
};
