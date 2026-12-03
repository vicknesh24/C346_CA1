Task Manager App (C346 CA1)

A React Native mobile task management and reminder application built with Expo. Users can organize active tasks into School Work and Others, track deadlines and progress notes, get visual alerts for urgent tasks due within 2 days, view overall completion statistics, and manage completed tasks on a dedicated screen—with full local persistence via AsyncStorage.

Features

Persistent Local Storage (AsyncStorage): Saves all tasks under the 'taskdata' key so data stays intact across screen navigation and app restarts, falling back to starter seed data (Data.js) on first launch.

Categorized Active Task List (Home.js): Splits active tasks into School Work and Others sections using a SectionList.

Deadline Urgency Highlighting & Sorting: Automatically flags tasks due today or within the next 2 days with a red card border and an IMMEDIATE ACTION badge, sorting urgent tasks to the top of each section.

Overall Status Summary: Calculates active vs. completed task counts and overall completion percentage in an Alert.alert pop-up.

Add & Edit Tasks (Add.js & Edit.js):

Pick or clear deadline dates (YYYY-MM-DD) using @react-native-community/datetimepicker.

Set optional 24-hour HH:MM deadline times for School Work (with format validation).

Record resume/progress notes ("What is done so far").

Move tasks seamlessly between active (Not Complete) and Completed sections when updating status, or delete tasks with a Yes/No confirmation prompt.

Dedicated Completed Tasks View (Completed.js): Displays finished tasks separately with auto-refresh on screen focus and tap-to-edit support.

Screenshots

How to add your screenshots: Create an assets/screenshots/ (or screenshots/) folder in your project root, save your PNG/JPG captures using the filenames below, and commit them to your repository.

1. Home Screen (Active Tasks & Urgent Highlighting)

<img width="384" height="804" alt="image" src="https://github.com/user-attachments/assets/8de318c3-7723-4161-80bd-1e87f85749b9" />



2. Overall Status Alert

<img width="387" height="797" alt="image" src="https://github.com/user-attachments/assets/22e78181-d840-4e66-9fb8-46557157a12e" />


3. Add New Task Screen

<img width="379" height="798" alt="image" src="https://github.com/user-attachments/assets/a410e560-99ce-46cc-9f9d-4ae3314dab5d" />


4. Edit & Delete Task Screen

<img width="374" height="794" alt="image" src="https://github.com/user-attachments/assets/bf94e278-1cfc-4d70-8d2b-9ccaea5fd993" />


5. Completed Tasks Screen

<img width="388" height="803" alt="image" src="https://github.com/user-attachments/assets/3a16bae6-abd7-43ba-a7fc-24c22c4e74a1" />


Project Structure

├── App.js           # Root entry component rendering the stack navigator
├── Navigation.js    # React Navigation native stack setup (Home, Add, Edit, Completed)
├── Data.js          # Initial 2-section seed data ('Not Complete' & 'Completed')
├── Home.js          # Active task list, urgency sorting, focus refresh, and overall status summary
├── Add.js           # Form to create new tasks with date picker, time validation, and notes
├── Edit.js          # Form to update tasks, move between active/completed, or delete tasks
├── Completed.js     # Dedicated screen for viewing and editing completed tasks
└── screenshots/     # Folder for app screenshots referenced in this README


Tech Stack & Packages Used

Core Framework: React Native & Expo (View, Text, TextInput, Button, TouchableOpacity, SectionList, Alert, StatusBar, StyleSheet)

Navigation: @react-navigation/native, @react-navigation/native-stack, react-native-screens, react-native-safe-area-context

Dropdown Picker: @react-native-picker/picker

Date Picker: @react-native-community/datetimepicker

Local Persistence: @react-native-async-storage/async-storage
