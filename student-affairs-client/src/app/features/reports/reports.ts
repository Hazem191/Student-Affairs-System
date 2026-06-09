import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Student, Course, AttendanceReport, GradeReport, AtRiskStudent } from '../../core/models/models';

@Component({
  selector: 'app-reports',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h1 class="page-title mb-24">📈 Academic Reports</h1>

      <!-- Tabs Navigation -->
      <div class="tabs-nav mb-24">
        <button class="tab-btn" [class.active]="activeTab() === 'attendance'" (click)="activeTab.set('attendance')">
          📅 Attendance Reports
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'grades'" (click)="activeTab.set('grades')">
          📝 Grade Reports
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'at-risk'" (click)="activeTab.set('at-risk')">
          ⚠️ At-Risk Students
        </button>
      </div>

      <!-- Tab 1: Attendance Report -->
      @if (activeTab() === 'attendance') {
        <div class="card mb-24">
          <div class="flex gap-12" style="flex-wrap: wrap; align-items: flex-end;">
            <div class="form-group" style="margin-bottom: 0; min-width: 220px;">
              <label class="form-label">Student Filter</label>
              <select class="form-select" [(ngModel)]="attendanceStudentId">
                <option [ngValue]="undefined">All Students</option>
                @for (s of students(); track s.id) {
                  <option [ngValue]="s.id">{{ s.fullName }}</option>
                }
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0; min-width: 220px;">
              <label class="form-label">Course Filter</label>
              <select class="form-select" [(ngModel)]="attendanceCourseId">
                <option [ngValue]="undefined">All Courses</option>
                @for (c of courses(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }}</option>
                }
              </select>
            </div>
            <button class="btn btn-primary" (click)="generateAttendanceReport()">Generate Report</button>
          </div>
        </div>

        <div class="table-container">
          @if (loading()) {
            <div class="loading-overlay"><div class="spinner"></div></div>
          } @else if (!attendanceData().length) {
            <div class="empty-state">
              <div class="empty-state-icon">📅</div>
              <div class="empty-state-title">No report generated</div>
              <div class="empty-state-text">Select filters above and click Generate Report.</div>
            </div>
          } @else {
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Total Sessions</th>
                  <th>Present</th>
                  <th>Late</th>
                  <th>Absent</th>
                  <th>Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                @for (r of attendanceData(); track r.studentName + r.courseName) {
                  <tr>
                    <td><strong>{{ r.studentName }}</strong></td>
                    <td><span class="badge badge-primary">{{ r.courseName }}</span></td>
                    <td>{{ r.totalDays }}</td>
                    <td><span style="color: var(--accent-400);">{{ r.presentDays }}</span></td>
                    <td><span style="color: var(--warning-400);">{{ r.lateDays }}</span></td>
                    <td><span style="color: var(--danger-400);">{{ r.absentDays }}</span></td>
                    <td>
                      <div class="flex gap-8" style="align-items: center;">
                        <div class="progress-bar" style="width: 80px; height: 6px;">
                          <div class="progress-fill" [class]="getProgressClass(r.attendanceRate)" [style.width.%]="r.attendanceRate"></div>
                        </div>
                        <span style="font-weight: 700;">{{ r.attendanceRate }}%</span>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      }

      <!-- Tab 2: Grade Report -->
      @if (activeTab() === 'grades') {
        <div class="card mb-24">
          <div class="flex gap-12" style="flex-wrap: wrap; align-items: flex-end;">
            <div class="form-group" style="margin-bottom: 0; min-width: 220px;">
              <label class="form-label">Student Filter</label>
              <select class="form-select" [(ngModel)]="gradesStudentId">
                <option [ngValue]="undefined">All Students</option>
                @for (s of students(); track s.id) {
                  <option [ngValue]="s.id">{{ s.fullName }}</option>
                }
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0; min-width: 220px;">
              <label class="form-label">Course Filter</label>
              <select class="form-select" [(ngModel)]="gradesCourseId">
                <option [ngValue]="undefined">All Courses</option>
                @for (c of courses(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }}</option>
                }
              </select>
            </div>
            <button class="btn btn-primary" (click)="generateGradeReport()">Generate Report</button>
          </div>
        </div>

        <div class="table-container">
          @if (loading()) {
            <div class="loading-overlay"><div class="spinner"></div></div>
          } @else if (!gradesData().length) {
            <div class="empty-state">
              <div class="empty-state-icon">📝</div>
              <div class="empty-state-title">No report generated</div>
              <div class="empty-state-text">Select filters above and click Generate Report.</div>
            </div>
          } @else {
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Average Score</th>
                  <th>Highest Score</th>
                  <th>Lowest Score</th>
                  <th>Trend</th>
                </tr>
              </thead>
              <tbody>
                @for (r of gradesData(); track r.studentName + r.courseName) {
                  <tr>
                    <td><strong>{{ r.studentName }}</strong></td>
                    <td><span class="badge badge-primary">{{ r.courseName }}</span></td>
                    <td>
                      <span [style.color]="r.averageScore >= 60 ? 'var(--accent-400)' : 'var(--danger-400)'" style="font-weight: 700;">
                        {{ r.averageScore }}%
                      </span>
                    </td>
                    <td>{{ r.highestScore }}%</td>
                    <td>{{ r.lowestScore }}%</td>
                    <td>
                      <span class="badge" [class]="getTrendBadge(r.trend)">{{ r.trend }}</span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      }

      <!-- Tab 3: At-Risk Students -->
      @if (activeTab() === 'at-risk') {
        <div class="table-container">
          @if (loading()) {
            <div class="loading-overlay"><div class="spinner"></div></div>
          } @else if (!atRiskData().length) {
            <div class="empty-state">
              <div class="empty-state-icon">✅</div>
              <div class="empty-state-title">No at-risk students</div>
              <div class="empty-state-text">All students are currently performing well!</div>
            </div>
          } @else {
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Track</th>
                  <th>Attendance Rate</th>
                  <th>Average Grade</th>
                  <th>Reasons / Risk Indicators</th>
                </tr>
              </thead>
              <tbody>
                @for (s of atRiskData(); track s.studentId) {
                  <tr>
                    <td><strong>{{ s.studentName }}</strong></td>
                    <td><span class="badge badge-primary">{{ s.trackName }}</span></td>
                    <td>
                      <span [style.color]="s.attendanceRate >= 75 ? 'var(--accent-400)' : 'var(--danger-400)'" style="font-weight: 700;">
                        {{ s.attendanceRate }}%
                      </span>
                    </td>
                    <td>
                      <span [style.color]="s.averageGrade >= 60 ? 'var(--accent-400)' : 'var(--danger-400)'" style="font-weight: 700;">
                        {{ s.averageGrade }}%
                      </span>
                    </td>
                    <td>
                      <div class="flex gap-4" style="flex-wrap: wrap;">
                        @for (reason of s.riskReasons; track reason) {
                          <span class="badge badge-danger">{{ reason }}</span>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 800; }
    .tabs-nav {
      display: flex;
      border-bottom: 2px solid var(--border-color);
      gap: 16px;
    }
    .tab-btn {
      padding: 12px 20px;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-secondary);
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      transition: all var(--transition-fast);
      margin-bottom: -2px;
    }
    .tab-btn:hover {
      color: var(--text-primary);
    }
    .tab-btn.active {
      color: var(--primary-400);
      border-bottom-color: var(--primary-400);
    }
  `]
})
export class ReportsComponent implements OnInit {
  activeTab = signal<'attendance' | 'grades' | 'at-risk'>('attendance');
  loading = signal(false);

  // Filters Options
  students = signal<Student[]>([]);
  courses = signal<Course[]>([]);

  // Selected Filters
  attendanceStudentId?: number;
  attendanceCourseId?: number;
  gradesStudentId?: number;
  gradesCourseId?: number;

  // Report Data Results
  attendanceData = signal<AttendanceReport[]>([]);
  gradesData = signal<GradeReport[]>([]);
  atRiskData = signal<AtRiskStudent[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadFilterData();
    this.loadAtRiskData();
  }

  loadFilterData(): void {
    this.api.getStudents({ pageNumber: 1, pageSize: 100 }).subscribe(res => this.students.set(res.items));
    this.api.getCourses({ pageNumber: 1, pageSize: 100 }).subscribe(res => this.courses.set(res.items));
  }

  loadAtRiskData(): void {
    this.api.getAtRiskStudents().subscribe(res => {
      this.atRiskData.set(res.data || []);
    });
  }

  generateAttendanceReport(): void {
    this.loading.set(true);
    this.api.getAttendanceReport(this.attendanceStudentId, this.attendanceCourseId).subscribe({
      next: (res) => {
        this.attendanceData.set(res.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  generateGradeReport(): void {
    this.loading.set(true);
    this.api.getGradeReport(this.gradesStudentId, this.gradesCourseId).subscribe({
      next: (res) => {
        this.gradesData.set(res.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getTrendBadge(trend: string): string {
    if (trend === 'Improving') return 'badge-success';
    if (trend === 'Declining') return 'badge-danger';
    return 'badge-info';
  }

  getProgressClass(value: number): string {
    return value >= 75 ? 'good' : value >= 50 ? 'warning' : 'danger';
  }
}
