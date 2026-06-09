import { Routes } from '@angular/router';
import { authGuard, adminGuard, employeeGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/landing', pathMatch: 'full' },
  {
    path: 'landing',
    loadComponent: () => import('./features/landing/landing').then(m => m.LandingComponent)
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.DashboardComponent)
  },
  {
    path: 'students',
    canActivate: [authGuard],
    loadComponent: () => import('./features/students/students').then(m => m.StudentsComponent)
  },
  {
    path: 'students/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/students/student-detail').then(m => m.StudentDetailComponent)
  },
  {
    path: 'courses',
    canActivate: [authGuard],
    loadComponent: () => import('./features/courses/courses').then(m => m.CoursesComponent)
  },
  {
    path: 'tracks',
    canActivate: [authGuard],
    loadComponent: () => import('./features/tracks/tracks').then(m => m.TracksComponent)
  },
  {
    path: 'attendance',
    canActivate: [authGuard, employeeGuard],
    loadComponent: () => import('./features/attendance/attendance').then(m => m.AttendanceComponent)
  },
  {
    path: 'grades',
    canActivate: [authGuard, employeeGuard],
    loadComponent: () => import('./features/grades/grades').then(m => m.GradesComponent)
  },
  {
    path: 'reports',
    canActivate: [authGuard, employeeGuard],
    loadComponent: () => import('./features/reports/reports').then(m => m.ReportsComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/admin').then(m => m.AdminComponent)
  },
  { path: '**', redirectTo: '/landing' }
];
