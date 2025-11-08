/**
 * Charts Module - Simple data visualization without external libraries
 * Provides streak visualization and progress charts
 */

const Charts = {
    /**
     * Create a simple text-based streak chart
     * @param {string} habitId - The habit ID
     * @param {number} days - Number of days to show (default: 30)
     * @returns {string} HTML string for the chart
     */
    createStreakChart(habitId, days = 30) {
        const history = Statistics.getCompletionHistory(habitId, days);

        let html = '<div class="streak-chart">';

        history.forEach(day => {
            const date = Statistics.parseDate(day.date);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNum = date.getDate();

            const status = day.completed ? 'completed' : 'missed';
            const icon = day.completed ? '✓' : '✗';

            html += `
                <div class="streak-day ${status}" title="${day.date}">
                    <div class="streak-icon">${icon}</div>
                    <div class="streak-label">${dayNum}</div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    },

    /**
     * Create a simple progress bar
     * @param {number} percentage - Percentage (0-100)
     * @param {string} color - Color for the bar
     * @returns {string} HTML string for the progress bar
     */
    createProgressBar(percentage, color = '#6C5CE7') {
        return `
            <div class="progress-bar-container">
                <div class="progress-bar" style="width: ${percentage}%; background: ${color};">
                    <span class="progress-label">${percentage}%</span>
                </div>
            </div>
        `;
    },

    /**
     * Create a weekly heatmap chart
     * @param {string} habitId - The habit ID
     * @returns {string} HTML string for the heatmap
     */
    createWeeklyHeatmap(habitId) {
        const weeklyPattern = Statistics.getWeeklyPattern(habitId);
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        let html = '<div class="weekly-heatmap">';

        dayNames.forEach(day => {
            const stats = weeklyPattern[day];
            const percentage = stats.percentage;

            // Determine color intensity based on percentage
            let color = '#F8F9FA';
            if (percentage >= 80) {
                color = '#00B894';
            } else if (percentage >= 60) {
                color = '#55EFC4';
            } else if (percentage >= 40) {
                color = '#FDCB6E';
            } else if (percentage >= 20) {
                color = '#FFB8B8';
            } else if (percentage > 0) {
                color = '#FFE5E5';
            }

            html += `
                <div class="heatmap-day" style="background: ${color};" title="${day}: ${percentage}%">
                    <div class="heatmap-label">${day.substring(0, 3)}</div>
                    <div class="heatmap-value">${percentage}%</div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    },

    /**
     * Create a simple completion calendar (mini version)
     * @param {string} habitId - The habit ID
     * @param {number} weeks - Number of weeks to show (default: 12)
     * @returns {string} HTML string for the mini calendar
     */
    createMiniCalendar(habitId, weeks = 12) {
        const today = new Date();
        const daysToShow = weeks * 7;

        let html = '<div class="mini-calendar">';

        for (let i = daysToShow - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = Statistics.formatDate(date);

            const isCompleted = Storage.isHabitCompleted(habitId, dateString);
            const isFuture = Statistics.isFutureDate(dateString);

            let className = 'mini-day';
            if (isFuture) {
                className += ' future';
            } else if (isCompleted) {
                className += ' completed';
            } else {
                className += ' missed';
            }

            // Start new row every 7 days
            if (i % 7 === 6) {
                html += '<div class="mini-calendar-row">';
            }

            html += `<div class="${className}" title="${dateString}"></div>`;

            if (i % 7 === 0) {
                html += '</div>';
            }
        }

        html += '</div>';
        return html;
    },

    /**
     * Add chart styles to the page (call once on init)
     */
    injectStyles() {
        if (document.getElementById('chart-styles')) return;

        const styles = `
            <style id="chart-styles">
                /* Streak Chart */
                .streak-chart {
                    display: flex;
                    gap: 4px;
                    overflow-x: auto;
                    padding: 10px 0;
                }

                .streak-day {
                    flex: 0 0 auto;
                    width: 40px;
                    text-align: center;
                    padding: 8px 4px;
                    border-radius: 8px;
                    transition: transform 0.2s;
                }

                .streak-day:hover {
                    transform: scale(1.1);
                }

                .streak-day.completed {
                    background: #00B894;
                    color: white;
                }

                .streak-day.missed {
                    background: #FFE5E5;
                    color: #D63031;
                }

                .streak-icon {
                    font-size: 1.2rem;
                    font-weight: bold;
                }

                .streak-label {
                    font-size: 0.75rem;
                    margin-top: 4px;
                }

                /* Progress Bar */
                .progress-bar-container {
                    width: 100%;
                    height: 30px;
                    background: #F8F9FA;
                    border-radius: 15px;
                    overflow: hidden;
                    position: relative;
                }

                .progress-bar {
                    height: 100%;
                    border-radius: 15px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: width 0.5s ease;
                    min-width: 30px;
                }

                .progress-label {
                    color: white;
                    font-weight: 600;
                    font-size: 0.85rem;
                }

                /* Weekly Heatmap */
                .weekly-heatmap {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
                    gap: 8px;
                }

                .heatmap-day {
                    padding: 12px;
                    border-radius: 8px;
                    text-align: center;
                    border: 2px solid #DFE6E9;
                    transition: transform 0.2s;
                }

                .heatmap-day:hover {
                    transform: scale(1.05);
                }

                .heatmap-label {
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin-bottom: 4px;
                }

                .heatmap-value {
                    font-size: 1.1rem;
                    font-weight: 700;
                }

                /* Mini Calendar */
                .mini-calendar {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }

                .mini-calendar-row {
                    display: flex;
                    gap: 2px;
                }

                .mini-day {
                    width: 12px;
                    height: 12px;
                    border-radius: 2px;
                }

                .mini-day.completed {
                    background: #00B894;
                }

                .mini-day.missed {
                    background: #FFE5E5;
                }

                .mini-day.future {
                    background: #F8F9FA;
                }

                @media (max-width: 768px) {
                    .streak-day {
                        width: 30px;
                    }

                    .weekly-heatmap {
                        grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
                    }
                }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
    }
};

// Inject styles when the script loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Charts.injectStyles());
} else {
    Charts.injectStyles();
}
