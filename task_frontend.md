# Student Affairs System - Frontend Checklist

This checklist organizes the frontend (Angular 22) features based on the 7 Sprints. All tasks are marked as completed `[x]`.

## Sprint 1: Foundation & Authentication (Setup & Security)
- `[x]` Initialize Vite/Angular workspace with standalone components.
- `[x]` Setup routing, HTTP Interceptors, and Auth Guards.
- `[x]` Build global UI Shell (Sidebar & Header navigation).
- `[x]` Develop Login and Register pages.
- `[x]` Implement `AuthService` to manage global session state.

## Sprint 2: Core Academic Structure (Tracks & Courses)
- `[x]` Develop Tracks Management Page (Table, Filters).
- `[x]` Develop Add/Edit Track Modal.
- `[x]` Develop Courses Management Page (Table, Filters by Track).
- `[x]` Develop Add/Edit Course Modal.

## Sprint 3: Student Management (Profiles & Enrollment)
- `[x]` Develop Students List Page (Advanced filtering & Pagination).
- `[x]` Implement Add/Edit Student Modals (English/Arabic fields).
- `[x]` Develop Student Detail Profile Page (Header, Contact Info, Badges).

## Sprint 4: Attendance Tracking (Daily Records)
- `[x]` Develop Record Attendance Page.
- `[x]` Implement cascading dropdowns (Track -> Courses).
- `[x]` Build interactive Attendance grid (Present/Late/Absent colored buttons).
- `[x]` Add "Recent Attendance" dots visualization in the Student Profile.

## Sprint 5: Academic Gradebook (Scoring System)
- `[x]` Develop Academic Grades Entry Page.
- `[x]` Display recorded grades as colored Chips/Tags (Quiz, Midterm, Final).
- `[x]` Build Add/Edit Grade Modal (validating Score limits).
- `[x]` Add "Recent Grades" history in the Student Profile.

## Sprint 6: Analytics, Reports & Dashboard
- `[x]` Develop Dashboard Page (KPI Cards, Charts, At-Risk Summary).
- `[x]` Develop Reports Page with Tab Navigation.
- `[x]` Build Attendance Analytics Report view.
- `[x]` Build Grade Analytics Report view (with trend indicators).
- `[x]` Build At-Risk Students tabular warning view.

## Sprint 7: Admin Panel & System Polish
- `[x]` Develop Admin Panel Page (Accounts table).
- `[x]` Build Add Employee modal and Toggle Account Lock actions.
- `[x]` Implement Bilingual Support (English/Arabic RTL layout toggle).
- `[x]` Implement Dark/Light mode theme toggle.
- `[x]` Finalize Landing Page (Public statistics, tracking counters).
- `[x]` Finalize Notifications Dropdown system in the Header.
