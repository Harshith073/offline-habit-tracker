# Offline Habit Tracker

A minimalist, offline-first habit tracking application that helps you build and maintain daily habits without requiring any internet connectivity.

## Features

- **Daily Habit Tracking**: Check off habits as you complete them each day
- **Visual Progress**: Calendar view and streak charts to visualize your progress
- **Statistics**: Track success rate, current streak, and longest streak
- **Color-Coded Categories**: Organize habits with custom colors
- **Reminders**: Set daily reminders for each habit
- **Offline-First**: All data stored locally in your browser (LocalStorage)
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern, responsive styling with CSS Grid and Flexbox
- **Vanilla JavaScript**: No frameworks, pure JavaScript for maximum performance
- **LocalStorage API**: Persistent data storage without a backend

## Getting Started

1. Clone the repository
2. Open `index.html` in your web browser
3. Start tracking your habits!

No build process, no server, no dependencies needed.

## Project Structure

```
offline-habit-tracker/
├── index.html          # Main application file
├── styles.css          # Application styling
├── app.js             # Main application logic
├── storage.js         # LocalStorage management
├── statistics.js      # Statistics and streak calculations
├── calendar.js        # Calendar view component
├── charts.js          # Data visualization
└── README.md          # This file
```

## Usage

### Creating a Habit

1. Click "Add New Habit" button
2. Enter habit name
3. Choose a category color
4. Optionally set a reminder time
5. Click "Save"

### Tracking Progress

- Click on a habit card to mark it complete for today
- View the calendar to see your historical progress
- Check statistics for success rate and streaks

### Managing Habits

- Edit: Click the edit icon on any habit card
- Delete: Click the delete icon (with confirmation)
- Categories: Use colors to organize related habits

## Data Storage

All data is stored locally in your browser using the LocalStorage API. Your data never leaves your device and works completely offline.

## Browser Compatibility

Works in all modern browsers that support:
- ES6+ JavaScript
- LocalStorage API
- CSS Grid and Flexbox

## License

MIT License - Feel free to use and modify as needed.
