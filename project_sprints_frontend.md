# Student Affairs System - Frontend Agile Sprint Plan

This document details the frontend (Angular 22) sprint plan for the Student Affairs Management System.

## Sprint 1: Foundation & Authentication (Setup & Security)
**Goal:** Establish the UI foundation and secure entry points.
*   Initialize Vite/Angular workspace with standalone components.
*   Setup routing, HTTP Interceptors (for injecting JWT tokens), and Route Guards (`authGuard`, `guestGuard`).
*   Build global UI Shell (Sidebar, Header).
*   Develop the **Login** and **Register** pages.
*   Implement `AuthService` to manage session state globally.

## Sprint 2: Core Academic Structure (Tracks & Courses)
**Goal:** Build the UI for managing academic structure.
*   Develop the **Tracks Management Page** (Table, Search, Pagination).
*   Develop the Add/Edit Track Modal.
*   Develop the **Courses Management Page** (Table linked to Tracks).
*   Develop the Add/Edit Course Modal.

## Sprint 3: Student Management (Profiles & Enrollment)
**Goal:** Build the UI for student CRUD operations and profiles.
*   Develop the **Students List Page** (Advanced filtering by Track and Status).
*   Implement Add/Edit Student Modals (including Arabic name fields).
*   Develop the basic layout for the **Student Detail Profile Page** (Header, Info, Status Badge).

## Sprint 4: Attendance Tracking (Daily Records)
**Goal:** Build the UI for logging daily attendance sheets.
*   Develop the **Record Attendance Page**.
*   Implement cascading dropdowns (Select Track -> Populates Courses).
*   Build the interactive grid with Present/Late/Absent colored toggle buttons.
*   Update the Student Detail Page to show "Recent Attendance" (color-coded dots visualization).

## Sprint 5: Academic Gradebook (Scoring System)
**Goal:** Build the UI for managing student grades.
*   Develop the **Academic Grades Entry Page**.
*   Implement the UI to display recorded grades as colored Chips/Tags (Quiz, Midterm, Final).
*   Build the Add/Edit Grade Modal (with validation for Score <= MaxScore).
*   Update the Student Detail Page to list "Recent Grades".

## Sprint 6: Analytics, Reports & Dashboard
**Goal:** Build the UI to display actionable insights and at-risk students.
*   Develop the **Dashboard Page** (KPI Cards, Attendance/Grade progress bars, At-Risk Summary Table).
*   Develop the **Reports Page** with Tab Navigation:
    1.  Attendance Reports (Searchable).
    2.  Grade Reports (Showing trends).
    3.  At-Risk Students List.

## Sprint 7: Admin Panel & System Polish
**Goal:** Finalize system administration UI, polish, and localization.
*   Develop the **Admin Panel Page** (Accounts table, Add Employee modal, Toggle Account Lock).
*   Implement Bilingual Support (English/Arabic RTL toggle via `LanguageService`).
*   Implement Dark/Light mode theme toggle system.
*   Finalize the **Landing Page** (Public statistics view showing Track/Course counts) and the Notifications Dropdown in the Header.
