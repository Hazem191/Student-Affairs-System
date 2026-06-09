import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Dashboard } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-container">
      <h1 class="page-title">📊 Dashboard</h1>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner"></div></div>
      } @else if (dashboard()) {
        <div class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-icon primary">🎓</div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboard()!.totalStudents }}</div>
              <div class="stat-label">Total Students</div>
            </div>
          </div>
          <div class="stat-card accent">
            <div class="stat-icon accent">✅</div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboard()!.activeStudents }}</div>
              <div class="stat-label">Active Students</div>
            </div>
          </div>
          <div class="stat-card warning">
            <div class="stat-icon warning">📚</div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboard()!.totalCourses }}</div>
              <div class="stat-label">Total Courses</div>
            </div>
          </div>
          <div class="stat-card danger">
            <div class="stat-icon danger">⚠️</div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboard()!.atRiskStudents }}</div>
              <div class="stat-label">At-Risk Students</div>
            </div>
          </div>
        </div>

        <div class="grid-2 mb-24">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📈 Attendance Rate</h3>
            </div>
            <div class="big-stat">
              <div class="big-number" [style.color]="getAttendanceColor(dashboard()!.overallAttendanceRate)">
                {{ dashboard()!.overallAttendanceRate }}%
              </div>
              <div class="progress-bar" style="height: 8px; margin-top: 12px;">
                <div class="progress-fill" [class]="getProgressClass(dashboard()!.overallAttendanceRate)"
                     [style.width.%]="dashboard()!.overallAttendanceRate"></div>
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📝 Average Grade</h3>
            </div>
            <div class="big-stat">
              <div class="big-number" [style.color]="getGradeColor(dashboard()!.overallAverageGrade)">
                {{ dashboard()!.overallAverageGrade }}%
              </div>
              <div class="progress-bar" style="height: 8px; margin-top: 12px;">
                <div class="progress-fill" [class]="getProgressClass(dashboard()!.overallAverageGrade)"
                     [style.width.%]="dashboard()!.overallAverageGrade"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Grades by Track -->
        @if (dashboard()!.gradesByTrack) {
          <div class="card mb-24">
            <div class="card-header">
              <h3 class="card-title">📊 Grades by Track</h3>
            </div>
            <div class="track-bars">
              @for (entry of getTrackEntries(); track entry.key) {
                <div class="track-bar-item">
                  <div class="track-bar-label">
                    <span>{{ entry.key }}</span>
                    <span class="track-bar-value">{{ entry.value }}%</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" [class]="getProgressClass(entry.value)"
                         [style.width.%]="entry.value"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- At-Risk Students -->
        @if (dashboard()!.topAtRiskStudents?.length) {
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">⚠️ At-Risk Students</h3>
              <a routerLink="/reports" class="btn btn-ghost btn-sm">View All →</a>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Track</th>
                  <th>Attendance</th>
                  <th>Grade</th>
                  <th>Risk Reasons</th>
                </tr>
              </thead>
              <tbody>
                @for (s of dashboard()!.topAtRiskStudents; track s.studentId) {
                  <tr>
                    <td><strong>{{ s.studentName }}</strong></td>
                    <td>{{ s.trackName }}</td>
                    <td>
                      <span class="badge" [class]="s.attendanceRate < 75 ? 'badge-danger' : 'badge-success'">
                        {{ s.attendanceRate }}%
                      </span>
                    </td>
                    <td>
                      <span class="badge" [class]="s.averageGrade < 60 ? 'badge-danger' : 'badge-success'">
                        {{ s.averageGrade }}%
                      </span>
                    </td>
                    <td>
                      @for (reason of s.riskReasons; track reason) {
                        <span class="badge badge-warning" style="margin: 2px;">{{ reason }}</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 800; margin-bottom: 24px; }
    .big-stat { text-align: center; padding: 20px 0; }
    .big-number { font-size: 48px; font-weight: 800; }
    .track-bars { display: flex; flex-direction: column; gap: 16px; }
    .track-bar-item {}
    .track-bar-label { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 14px; }
    .track-bar-value { font-weight: 700; color: var(--text-primary); }
  `]
})
export class DashboardComponent implements OnInit {
  dashboard = signal<Dashboard | null>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getDashboard().subscribe({
      next: (res) => {
        this.dashboard.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getTrackEntries(): { key: string; value: number }[] {
    const tracks = this.dashboard()?.gradesByTrack || {};
    return Object.entries(tracks).map(([key, value]) => ({ key, value }));
  }

  getAttendanceColor(rate: number): string {
    return rate >= 80 ? 'var(--accent-400)' : rate >= 60 ? 'var(--warning-400)' : 'var(--danger-400)';
  }

  getGradeColor(grade: number): string {
    return grade >= 75 ? 'var(--accent-400)' : grade >= 50 ? 'var(--warning-400)' : 'var(--danger-400)';
  }

  getProgressClass(value: number): string {
    return value >= 75 ? 'good' : value >= 50 ? 'warning' : 'danger';
  }
}
