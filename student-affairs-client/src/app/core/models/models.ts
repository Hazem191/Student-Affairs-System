export interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface Track {
  id: number;
  name: string;
  nameAr: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  studentCount: number;
  courseCount: number;
}

export interface Course {
  id: number;
  name: string;
  nameAr: string;
  description: string;
  maxGrade: number;
  trackId: number;
  trackName: string;
  isActive: boolean;
  createdAt: string;
  studentCount: number;
}

export interface Student {
  id: number;
  fullName: string;
  fullNameAr: string;
  email: string;
  phone: string;
  address: string;
  trackId: number;
  trackName: string;
  status: string;
  enrollmentDate: string;
  imageUrl: string;
  createdAt: string;
  attendanceRate: number;
  averageGrade: number;
  isAtRisk: boolean;
}

export interface StudentDetail extends Student {
  courses: Course[];
  recentAttendance: Attendance[];
  grades: Grade[];
}

export interface Attendance {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  date: string;
  status: string;
  notes: string;
  recordedBy: string;
  createdAt: string;
}

export interface Grade {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  score: number;
  maxScore: number;
  percentage: number;
  gradeType: string;
  notes: string;
  recordedBy: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface AttendanceReport {
  studentName: string;
  courseName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendanceRate: number;
}

export interface GradeReport {
  studentName: string;
  courseName: string;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  trend: string;
  gradeHistory: Grade[];
}

export interface AtRiskStudent {
  studentId: number;
  studentName: string;
  trackName: string;
  attendanceRate: number;
  averageGrade: number;
  riskReasons: string[];
}

export interface Dashboard {
  totalStudents: number;
  totalCourses: number;
  totalTracks: number;
  activeStudents: number;
  atRiskStudents: number;
  overallAttendanceRate: number;
  overallAverageGrade: number;
  topAtRiskStudents: AtRiskStudent[];
  attendanceByDay: { [key: string]: number };
  gradesByTrack: { [key: string]: number };
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
}

export interface PaginationParams {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
  sortBy?: string;
  sortDescending?: boolean;
}
