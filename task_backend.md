# Student Affairs System - Backend Checklist

This checklist organizes the backend (.NET 10 API) features based on the 7 Sprints. All tasks are marked as completed `[x]`.

## Sprint 1: Foundation & Authentication (Setup & Security)
- `[x]` Initialize .NET 10 Web API and EF Core (SQLite/SQL Server).
- `[x]` Create `User` entities (Admin, Employee, Guest).
- `[x]` Setup JWT Authentication and Role-based Authorization.
- `[x]` Implement `AuthController` (Login, Registration).

## Sprint 2: Core Academic Structure (Tracks & Courses)
- `[x]` Create `Track` and `Course` Entities with relationships.
- `[x]` Implement `TrackController` and `CourseController` (CRUD).

## Sprint 3: Student Management (Profiles & Enrollment)
- `[x]` Create `Student` Entity linked to `Track`.
- `[x]` Implement `StudentController` (Get, Create, Update, Delete).

## Sprint 4: Attendance Tracking (Daily Records)
- `[x]` Create `Attendance` Entity (StudentId, CourseId, Date, Status, Notes).
- `[x]` Implement `AttendanceController` (Fetch sheet, Bulk save).

## Sprint 5: Academic Gradebook (Scoring System)
- `[x]` Create `Grade` Entity (Type, Score, MaxScore).
- `[x]` Implement `GradeController` (CRUD operations for scores).

## Sprint 6: Analytics, Reports & Dashboard
- `[x]` Implement `ReportController` to calculate attendance and grade rates.
- `[x]` Implement logic to flag "At-Risk" students based on thresholds.
- `[x]` Implement `DashboardController` for top-level KPIs.

## Sprint 7: Admin Panel & System Polish
- `[x]` Implement `AdminController` (Update user roles, Lock/Unlock accounts).
- `[x]` Add basic notification logic (e.g., logging "Grade Added" events to a Notifications table).
