# To-Do List - Schedule Planner

A professional, feature-rich task management application built with React Native and Expo. This app helps you organize your daily tasks, set reminders, track your productivity, and stay on top of your schedule.

## Features

### Core Features
- ✅ **Task Management** - Create, edit, delete, and organize tasks
- ✅ **Subtasks** - Break down tasks into smaller checklist items
- ✅ **Categories** - Organize tasks by Personal, Work, Shopping, Health, or Other
- ✅ **Custom Categories** - Create personalized categories with 100+ icons and 16 colors
- ✅ **Category Management** - Edit, delete, and manage categories with task reassignment
- ✅ **Priorities** - Set Low, Medium, or High priority for each task
- ✅ **Due Dates & Times** - Schedule tasks with specific dates and times
- ✅ **Reminders** - Get notified before tasks are due
- ✅ **Mark Complete** - Circular checkbox with visual feedback

### Views & Navigation
- 📅 **Today View** - See today's tasks, overdue items, and completion progress
- 📋 **All Tasks View** - View all tasks with filters (All, Today, Upcoming, Done)
- 📆 **Calendar View** - Full 6-row monthly calendar with task indicators
- 📊 **Statistics (Mine)** - Track productivity with completed, pending, and upcoming counts
- ⚙️ **Settings** - Customize app preferences and manage data

### User Experience
- 🎨 **Modern UI** - Clean, minimal design inspired by top-tier apps
- 🎨 **Blue Primary Theme** - Consistent blue (#3B82F6) color scheme
- ✨ **Animations** - Smooth transitions using React Native Reanimated
- 📳 **Haptic Feedback** - Tactile responses for interactions (optional)
- 📴 **Offline-First** - Works completely offline, no internet required
- 📱 **Android Optimized** - Built specifically for Android with proper styling

## Screenshots

### Today View
See your daily progress and manage today's tasks with an intuitive interface.

### All Tasks
Filter and manage all your tasks with segmented controls.

### Calendar
Full month view with 6-row grid showing task distribution.

### Statistics (Mine)
Track your productivity with detailed stats and category management:
- View completed, pending, and upcoming task counts
- See "Open Tasks in Categories" with task counts
- Edit custom categories (tap icon + name)
- View category tasks (tap arrow)

### Icon Picker
Beautiful icon selection interface:
- 100+ icons organized by category (Essentials, Shopping, Food, Transport, etc.)
- Live preview with selected color
- Search functionality
- Color picker with 16 preset colors

### Edit Category
Manage your custom categories:
- Change category name
- Select new icon (28 quick picks or browse full library)
- Choose different color
- Delete category with task management options

## Tech Stack

- **Framework:** React Native with Expo SDK 52
- **Language:** TypeScript
- **Styling:** React Native StyleSheet (no NativeWind dependency)
- **Navigation:** React Navigation v7
- **State Management:** Zustand with persistence
- **Storage:** AsyncStorage
- **Animations:** React Native Reanimated
- **Notifications:** Expo Notifications
- **Icons:** Expo Vector Icons (Ionicons)
- **Date Handling:** Day.js

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Android Studio (for Android emulator) OR Expo Go app (for physical device)

### Setup Instructions

1. **Navigate to the project directory:**
   ```bash
   cd ToDoList-SchedulePlanner
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npx expo start
   ```

4. **Run on your device:**
   - **Android Emulator:** Press `a` in the terminal
   - **Physical Device:** Scan the QR code with Expo Go app

## Project Structure

```
ToDoList-SchedulePlanner/
├── App.tsx                      # Main app entry point
├── babel.config.js              # Babel configuration
├── tailwind.config.js           # Tailwind configuration (for reference)
├── package.json                 # Dependencies
├── FEATURES.md                  # Detailed feature documentation
├── FEATURES_CHECKLIST.md        # Feature verification checklist
├── src/
│   ├── app/
│   │   ├── navigation/          # Navigation configuration
│   │   │   └── RootNavigator.tsx
│   │   ├── screens/             # App screens (all using StyleSheet)
│   │   │   ├── TodayScreen.tsx          # Today view with progress
│   │   │   ├── TasksScreen.tsx          # All tasks with filters
│   │   │   ├── CalendarScreen.tsx       # Full month calendar
│   │   │   ├── ProfileScreen.tsx        # Statistics and profile
│   │   │   ├── TaskDetailScreen.tsx     # Create/edit tasks
│   │   │   ├── CategoryDetailScreen.tsx # View tasks by category
│   │   │   ├── IconPickerScreen.tsx     # Select icon for custom categories
│   │   │   ├── EditCategoryScreen.tsx   # Edit/delete custom categories
│   │   │   ├── SettingsScreen.tsx       # App settings
│   │   │   └── OnboardingScreen.tsx     # First launch onboarding
│   │   ├── components/          # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── TaskCard.tsx             # Task display with checkbox
│   │   │   ├── PrioritySelector.tsx     # Low/Medium/High selector
│   │   │   ├── CategorySelector.tsx     # Category chips
│   │   │   └── Card.tsx
│   │   └── styles/
│   │       └── global.css       # Global CSS (minimal)
│   ├── store/                   # Zustand state management
│   │   ├── taskStore.ts         # Task CRUD operations
│   │   ├── categoryStore.ts     # Custom categories with icons/colors
│   │   └── settingsStore.ts     # App settings
│   ├── services/                # Business logic
│   │   ├── notificationService.ts
│   │   └── storageService.ts
│   ├── types/                   # TypeScript definitions
│   │   └── index.ts
│   └── utils/                   # Helper functions
│       └── helpers.ts           # Date formatting, ID generation
└── README.md                    # This file
```

## Usage Guide

### First Launch
1. The app displays onboarding screens (3 slides)
2. Grant notification permissions when prompted
3. Land on Today screen - ready to use immediately
4. No sign-up required!

### Creating a Task
1. Tap the **+** button (FAB) on any screen OR tap "Add Task" in empty state
2. Enter a task title (required)
3. Add notes (optional)
4. Select category (Personal, Work, Shopping, Health, Other) or create custom category
5. Set priority (Low, Medium, High)
6. Choose due date and time
7. Enable reminder if needed
8. Add subtasks for complex tasks
9. Tap **Save** to create

### Creating Custom Categories
1. When creating/editing a task, tap "New" in the category section
2. Enter a category name
3. Choose an icon from the icon picker (100+ options organized by category)
4. Select a color from the color palette
5. Tap **Save** to create the category
6. The category will be available for all future tasks

### Managing Categories
**From Mine Tab (Statistics):**
- **Edit Category** - Tap the left side (icon + name) of a custom category row
  - Change category name
  - Select new icon (28 quick icons or browse full library)
  - Choose different color
  - Save changes
- **View Category Tasks** - Tap the right side (arrow/chevron) to see all tasks in that category

**Delete Category:**
1. Open Edit Category screen from Mine tab
2. Tap "Delete Category" button at bottom
3. Choose what happens to existing tasks:
   - **Move tasks** - Select another category to move all tasks to
   - **Delete all tasks** - Permanently remove all tasks in this category
4. Confirm deletion

Note: Predefined categories (Personal, Work, Shopping, Health, Other) cannot be edited or deleted.

### Managing Tasks
- **Complete a task:** Tap the circular checkbox on the task card
- **Edit a task:** Tap the task card to open details
- **Delete a task:** Open task details and tap "Delete Task"
- **Filter tasks:** Use tabs on All Tasks screen (All/Today/Upcoming/Done)

### Today Screen
- See "X of Y completed" progress at top
- View overdue tasks section
- View today's tasks section
- Tap progress card to go to All Tasks
- Pull down to refresh

### Calendar View
- Navigate months with left/right arrows
- Dates with tasks show blue dot indicator
- Today's date highlighted in blue circle
- Tap any date to see tasks for that day
- Tap "Add Task" when no tasks for selected date

### Statistics (Mine Tab)
- View Completed Tasks count (green)
- View Pending Tasks count (orange)
- View Tasks in next 7 days count (blue)
- Tap any stat card to go to All Tasks
- See "Open Tasks in Categories" with task counts per category
- **Edit Custom Categories** - Tap left side (icon + name) to edit category
- **View Category Tasks** - Tap right side (arrow) to see tasks in category
- Tap any day row to navigate

### Custom Categories
- **Create Custom Categories** - Tap "New" button when selecting category in task creation
- **Icon Picker** - Choose from 100+ icons organized by sections (Essentials, Shopping, Food, Transport, etc.)
- **Color Picker** - Select from 16 preset colors with automatic background generation
- **Edit Categories** - Change name, icon, or color anytime from Mine tab
- **Delete Categories** - Choose to move tasks to another category or delete all tasks
- **Persistent Storage** - Custom categories saved locally and survive app restarts

### Settings
- Toggle Dark Mode (Light/Dark/System)
- Enable/disable notifications
- Toggle haptic feedback
- Clear completed tasks
- Reset all settings
- View app version and info

## Data Storage

The app stores all data locally on your device:
- ✅ Tasks and subtasks
- ✅ User settings and preferences
- ✅ No data sent to cloud
- ✅ Complete privacy - your data stays on your device
- ✅ Works 100% offline
- ✅ Automatic persistence with AsyncStorage

## Notifications

Local push notifications to remind you about tasks:
- Reminders trigger based on due date and time
- Grant notification permissions for best experience
- Notifications work even when app is closed
- Customize in Task Detail screen

## UI/UX Design

### Design System
- **Background:** Light gray (#F5F7FA)
- **Primary Color:** Blue (#3B82F6)
- **Cards:** White with soft shadows
- **Border Radius:** 16px for cards, 28px for buttons
- **Spacing:** 20px horizontal padding throughout
- **Icons:** Ionicons (outline style)

### Empty States
- Today: Blue sun icon + "All caught up!"
- All Tasks: Document icon + "No tasks found"
- Calendar: Document icon + "No tasks on [date]"
- Each includes "Add Task" button

### Buttons
- **FAB:** 56x56px blue circle with white plus
- **Add Task Button:** Blue pill with plus icon + text
- **Save Button:** Blue text in header
- **Delete Button:** Red outlined button
- All buttons have proper touch targets (44px+)

## Architecture

### State Management
- **Zustand** for global state management
- Persistent storage with AsyncStorage middleware
- Optimistic UI updates
- Efficient re-rendering

### Navigation
- Bottom tab navigator for main sections (4 tabs)
- Stack navigator for modals and detail screens
- Smooth transitions and animations
- Proper Android back button handling

### Styling Approach
- Pure React Native StyleSheet (no NativeWind runtime)
- Consistent design tokens
- Platform-specific optimizations
- Proper elevation/shadows for Android
- No external CSS dependencies

### Performance
- Efficient list rendering
- Optimized re-renders with Zustand
- Smooth 60fps animations
- Minimal bundle size
- Fast startup time

## Development

### Running in Development Mode
```bash
npx expo start
```

### Clearing Cache
If you encounter issues:
```bash
npx expo start --clear
```

### Testing
The app is tested on:
- Android devices (various screen sizes)
- Android emulators
- Different Android versions (10, 11, 12, 13, 14)

## Troubleshooting

### Common Issues

**App won't start:**
- Make sure all dependencies installed: `npm install`
- Clear cache: `npx expo start --clear`
- Check Node.js version (v16+)

**Buttons not working:**
- Ensure you're tapping on the button itself
- Check that TouchableOpacity wraps the content
- Verify onPress handler is defined

**Tasks not saving:**
- Check that title is not empty
- Verify AsyncStorage permissions
- Look for errors in console

**Layout issues:**
- Restart the app
- Clear Expo cache
- Check for StyleSheet errors

**Notifications not working:**
- Check notification permissions in device settings
- Restart app after granting permissions
- Verify Expo Notifications setup

## Key Improvements Made

1. ✅ **StyleSheet Implementation** - Converted all screens from NativeWind to pure StyleSheet
2. ✅ **Android Optimization** - Proper elevation, shadows, and touch targets
3. ✅ **Working Buttons** - All interactive elements properly wired
4. ✅ **Stat Cards** - Fixed to show actual counts instead of hardcoded "0"
5. ✅ **Navigation** - Proper navigation between all screens
6. ✅ **Empty States** - Added "Add Task" buttons to all empty states
7. ✅ **Type Safety** - Full TypeScript coverage with no errors
8. ✅ **Documentation** - Comprehensive README and feature docs
9. ✅ **Custom Categories** - Create, edit, and delete categories with custom icons and colors
10. ✅ **Icon Picker** - Beautiful icon selection with 100+ options organized by category
11. ✅ **Category Management** - Edit mode with task reassignment or deletion options

## Roadmap

### Current (MVP) ✅
- Task CRUD operations
- Categories and priorities
- **Custom Categories** with icon picker and color selection
- **Category Management** - Edit and delete with task handling
- Calendar view with 6-row grid
- Statistics and progress tracking
- Local notifications
- Settings management
- Full offline support

### Future Enhancements
- Cloud sync across devices
- Widgets for home screen
- Voice input for tasks
- Recurring task automation
- Task sharing/collaboration
- Search functionality
- Data export/import
- Wear OS support

## License

This project is built for educational and personal use.

## Credits

Built with ❤️ using:
- React Native
- Expo
- Zustand
- React Navigation
- React Native Reanimated
- And many more open-source libraries

---

**Version:** 1.1.0  
**Last Updated:** February 12, 2026  
**Platform:** Android (React Native / Expo)  
**Styling:** StyleSheet (Pure React Native)

---

## What's New in v1.1.0

### ✨ New Features
- **Custom Categories** - Create your own categories with custom icons and colors
- **Icon Picker** - Choose from 100+ beautifully organized icons
- **Category Editor** - Edit name, icon, and color of custom categories anytime
- **Smart Category Deletion** - Move tasks to another category or delete them all
- **Enhanced Mine Tab** - Split interaction: tap left to edit, tap right to view tasks

### 🎨 Improvements
- Better category management workflow
- Persistent custom categories across app restarts
- Visual category display in task cards
- Smooth haptic feedback on interactions
