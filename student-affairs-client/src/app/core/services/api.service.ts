import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApiResponse, PagedResult, PaginationParams,
  Student, StudentDetail, Course, Track,
  Attendance, Grade, Notification,
  AttendanceReport, GradeReport, AtRiskStudent, Dashboard, User
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly BASE = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  private buildParams(p?: PaginationParams, extra?: { [key: string]: any }): HttpParams {
    let params = new HttpParams();
    if (p) {
      params = params.set('pageNumber', p.pageNumber.toString());
      params = params.set('pageSize', p.pageSize.toString());
      if (p.searchTerm) params = params.set('searchTerm', p.searchTerm);
      if (p.sortBy) params = params.set('sortBy', p.sortBy);
      if (p.sortDescending) params = params.set('sortDescending', 'true');
    }
    if (extra) {
      Object.keys(extra).forEach(key => {
        if (extra[key] !== null && extra[key] !== undefined && extra[key] !== '') {
          params = params.set(key, extra[key].toString());
        }
      });
    }
    return params;
  }

  // ========== STUDENTS ==========
  getStudents(p: PaginationParams, trackId?: number, status?: string): Observable<PagedResult<Student>> {
    return this.http.get<PagedResult<Student>>(`${this.BASE}/students`, {
      params: this.buildParams(p, { trackId, status })
    });
  }

  getStudent(id: number): Observable<ApiResponse<StudentDetail>> {
    return this.http.get<ApiResponse<StudentDetail>>(`${this.BASE}/students/${id}`);
  }

  createStudent(data: any): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(`${this.BASE}/students`, data);
  }

  updateStudent(id: number, data: any): Observable<ApiResponse<Student>> {
    return this.http.put<ApiResponse<Student>>(`${this.BASE}/students/${id}`, data);
  }

  deleteStudent(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/students/${id}`);
  }

  assignCourse(studentId: number, courseId: number): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(`${this.BASE}/students/${studentId}/courses/${courseId}`, {});
  }

  removeCourse(studentId: number, courseId: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/students/${studentId}/courses/${courseId}`);
  }

  // ========== COURSES ==========
  getCourses(p: PaginationParams, trackId?: number): Observable<PagedResult<Course>> {
    return this.http.get<PagedResult<Course>>(`${this.BASE}/courses`, {
      params: this.buildParams(p, { trackId })
    });
  }

  getCourse(id: number): Observable<ApiResponse<Course>> {
    return this.http.get<ApiResponse<Course>>(`${this.BASE}/courses/${id}`);
  }

  createCourse(data: any): Observable<ApiResponse<Course>> {
    return this.http.post<ApiResponse<Course>>(`${this.BASE}/courses`, data);
  }

  updateCourse(id: number, data: any): Observable<ApiResponse<Course>> {
    return this.http.put<ApiResponse<Course>>(`${this.BASE}/courses/${id}`, data);
  }

  deleteCourse(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/courses/${id}`);
  }

  // ========== TRACKS ==========
  getTracks(p: PaginationParams): Observable<PagedResult<Track>> {
    return this.http.get<PagedResult<Track>>(`${this.BASE}/tracks`, {
      params: this.buildParams(p)
    });
  }

  getTrack(id: number): Observable<ApiResponse<Track>> {
    return this.http.get<ApiResponse<Track>>(`${this.BASE}/tracks/${id}`);
  }

  createTrack(data: any): Observable<ApiResponse<Track>> {
    return this.http.post<ApiResponse<Track>>(`${this.BASE}/tracks`, data);
  }

  updateTrack(id: number, data: any): Observable<ApiResponse<Track>> {
    return this.http.put<ApiResponse<Track>>(`${this.BASE}/tracks/${id}`, data);
  }

  deleteTrack(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/tracks/${id}`);
  }

  // ========== ATTENDANCE ==========
  getAttendance(p: PaginationParams, studentId?: number, courseId?: number, date?: string): Observable<PagedResult<Attendance>> {
    return this.http.get<PagedResult<Attendance>>(`${this.BASE}/attendance`, {
      params: this.buildParams(p, { studentId, courseId, date })
    });
  }

  createAttendance(data: any): Observable<ApiResponse<Attendance>> {
    return this.http.post<ApiResponse<Attendance>>(`${this.BASE}/attendance`, data);
  }

  bulkCreateAttendance(data: any): Observable<ApiResponse<Attendance[]>> {
    return this.http.post<ApiResponse<Attendance[]>>(`${this.BASE}/attendance/bulk`, data);
  }

  // ========== GRADES ==========
  getGrades(p: PaginationParams, studentId?: number, courseId?: number): Observable<PagedResult<Grade>> {
    return this.http.get<PagedResult<Grade>>(`${this.BASE}/grades`, {
      params: this.buildParams(p, { studentId, courseId })
    });
  }

  createGrade(data: any): Observable<ApiResponse<Grade>> {
    return this.http.post<ApiResponse<Grade>>(`${this.BASE}/grades`, data);
  }

  updateGrade(id: number, data: any): Observable<ApiResponse<Grade>> {
    return this.http.put<ApiResponse<Grade>>(`${this.BASE}/grades/${id}`, data);
  }

  deleteGrade(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/grades/${id}`);
  }

  // ========== REPORTS ==========
  getAttendanceReport(studentId?: number, courseId?: number): Observable<ApiResponse<AttendanceReport[]>> {
    return this.http.get<ApiResponse<AttendanceReport[]>>(`${this.BASE}/reports/attendance`, {
      params: this.buildParams(undefined, { studentId, courseId })
    });
  }

  getGradeReport(studentId?: number, courseId?: number): Observable<ApiResponse<GradeReport[]>> {
    return this.http.get<ApiResponse<GradeReport[]>>(`${this.BASE}/reports/grades`, {
      params: this.buildParams(undefined, { studentId, courseId })
    });
  }

  getAtRiskStudents(): Observable<ApiResponse<AtRiskStudent[]>> {
    return this.http.get<ApiResponse<AtRiskStudent[]>>(`${this.BASE}/reports/at-risk`);
  }

  getDashboard(): Observable<ApiResponse<Dashboard>> {
    return this.http.get<ApiResponse<Dashboard>>(`${this.BASE}/reports/dashboard`);
  }

  // ========== NOTIFICATIONS ==========
  getNotifications(p: PaginationParams): Observable<PagedResult<Notification>> {
    return this.http.get<PagedResult<Notification>>(`${this.BASE}/notifications`, {
      params: this.buildParams(p)
    });
  }

  getUnreadCount(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.BASE}/notifications/unread-count`);
  }

  markAsRead(id: number): Observable<ApiResponse<boolean>> {
    return this.http.put<ApiResponse<boolean>>(`${this.BASE}/notifications/${id}/read`, {});
  }

  markAllAsRead(): Observable<ApiResponse<boolean>> {
    return this.http.put<ApiResponse<boolean>>(`${this.BASE}/notifications/read-all`, {});
  }

  // ========== ADMIN ==========
  createEmployee(data: any): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.BASE}/admin/users`, data);
  }

  getUsers(p: PaginationParams): Observable<PagedResult<User>> {
    return this.http.get<PagedResult<User>>(`${this.BASE}/admin/users`, {
      params: this.buildParams(p)
    });
  }

  updateUser(id: number, data: any): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.BASE}/admin/users/${id}`, data);
  }

  deleteUser(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.BASE}/admin/users/${id}`);
  }
}
