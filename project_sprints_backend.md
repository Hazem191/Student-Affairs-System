# Student Affairs System - Backend Agile Sprint Plan

This document details the backend (.NET 10 API) sprint plan for the Student Affairs Management System.

## Sprint 1: Foundation & Authentication (Setup & Security)
**Goal:** Establish the project architecture, database, and secure entry points.
*   Initialize Web API project and configure EF Core (SQLite for dev, SQL Server for prod).
*   Create basic Entities: `User` (Admin, Employee, Guest).
*   Setup JWT Authentication and Role-based Authorization policies.
*   Implement `AuthController` for Login and Registration.

## Sprint 2: Core Academic Structure (Tracks & Courses)
**Goal:** Build the foundation of the academic structure so students can be enrolled.
*   Create `Track` and `Course` Entities with one-to-many relationships.
*   Implement `TrackController` and `CourseController`.
*   Add pagination, search, and filtering logic to GET endpoints.

## Sprint 3: Student Management (Profiles & Enrollment)
**Goal:** Enable full CRUD operations for students and view their academic profiles.
*   Create `Student` Entity (linked to a specific `Track`).
*   Implement `StudentController` (Create, Update, Suspend, Delete).
*   Create endpoint to fetch a single Student with their related Track info.

## Sprint 4: Attendance Tracking (Daily Records)
**Goal:** Allow administrative staff to log daily attendance sheets rapidly.
*   Create `Attendance` Entity (StudentId, CourseId, Date, Status: Present/Late/Absent, Notes).
*   Implement `AttendanceController` (Fetch attendance by Date/Course, Bulk save/update attendance).

## Sprint 5: Academic Gradebook (Scoring System)
**Goal:** Manage and record student grades across various evaluation types.
*   Create `Grade` Entity (StudentId, CourseId, GradeType, Score, MaxScore, Notes).
*   Implement `GradeController` (CRUD grades per student/course).

## Sprint 6: Analytics, Reports & Dashboard
**Goal:** Aggregate data into actionable insights and identify at-risk students.
*   Implement `ReportController` to calculate attendance rates and average grades per student/course.
*   Implement business logic to flag **At-Risk Students** (e.g., Attendance < 75% OR Grade < 60%).
*   Implement `DashboardController` to serve top-level KPIs.

## Sprint 7: Admin Panel & System Polish
**Goal:** Finalize system administration, UI/UX polish, and localization.
*   Implement `AdminController` (Superuser management: Update user roles, Activate/Suspend accounts).
*   Add basic notification logic (e.g., logging "Grade Added" events to a Notifications table).
