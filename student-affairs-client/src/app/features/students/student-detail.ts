import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { StudentDetail } from '../../core/models/models';

@Component({
  selector: 'app-student-detail',
  imports: [CommonModule, RouterLink],
  template: `
    @if (loading()) {
      <div class="loading-overlay"><div class="spinner"></div></div>
    } @else if (student()) {
      <div class="page-container">
        <a routerLink="/students" class="btn btn-ghost btn-sm mb-16">← Back to Students</a>

        <!-- Profile Header -->
        <div class="card mb-24">
          <div class="profile-header">
            <div class="profile-avatar">{{ student()!.fullName.charAt(0) }}</div>
            <div class="profile-info">
              <h1>{{ student()!.fullName }}</h1>
              @if (student()!.fullNameAr) { <div class="profile-name-ar">{{ student()!.fullNameAr }}</div> }
              <div class="profile-meta">
                <span class="badge" [class]="student()!.status === 'Active' ? 'badge-success' : 'badge-warning'">{{ student()!.status }}</span>
                <span>📧 {{ student()!.email }}</span>
                @if (student()!.phone) { <span>📱 {{ student()!.phone }}</span> }
                <span>🛤️ {{ student()!.trackName }}</span>
              </div>
            </div>
            @if (student()!.isAtRisk) {
              <div class="risk-alert">
                <span>⚠️ At Risk Student</span>
              </div>
            }
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid mb-24">
          <div class="stat-card primary">
            <div class="stat-icon primary">📊</div>
            <div class="stat-content">
              <div class="stat-value">{{ student()!.attendanceRate }}%</div>
              <div class="stat-label">Attendance Rate</div>
            </div>
          </div>
          <div class="stat-card accent">
            <div class="stat-icon accent">📝</div>
            <div class="stat-content">
              <div class="stat-value">{{ student()!.averageGrade }}%</div>
              <div class="stat-label">Average Grade</div>
            </div>
          </div>
          <div class="stat-card warning">
            <div class="stat-icon warning">📚</div>
            <div class="stat-content">
              <div class="stat-value">{{ student()!.courses?.length || 0 }}</div>
              <div class="stat-label">Enrolled Courses</div>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <!-- Courses -->
          <div class="card">
            <div class="card-header"><h3 class="card-title">📚 Enrolled Courses</h3></div>
            @if (!student()!.courses?.length) {
              <p style="color:var(--text-muted);text-align:center;padding:20px;">No courses enrolled</p>
            } @else {
              @for (c of student()!.courses; track c.id) {
                <div class="list-item">
                  <div>
                    <div style="font-weight:600;">{{ c.name }}</div>
                    <div style="font-size:12px;color:var(--text-muted);">{{ c.trackName }} · Max: {{ c.maxGrade }}</div>
                  </div>
                </div>
              }
            }
          </div>

          <!-- Recent Grades -->
          <div class="card">
            <div class="card-header"><h3 class="card-title">📝 Recent Grades</h3></div>
            @if (!student()!.grades?.length) {
              <p style="color:var(--text-muted);text-align:center;padding:20px;">No grades recorded</p>
            } @else {
              @for (g of student()!.grades.slice(0, 10); track g.id) {
                <div class="list-item">
                  <div>
                    <div style="font-weight:600;">{{ g.courseName }}</div>
                    <div style="font-size:12px;color:var(--text-muted);">{{ g.gradeType }}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-weight:700;" [style.color]="g.percentage >= 60 ? 'var(--accent-400)' : 'var(--danger-400)'">
                      {{ g.score }}/{{ g.maxScore }}
                    </div>
                    <div style="font-size:12px;color:var(--text-muted);">{{ g.percentage | number:'1.0-0' }}%</div>
                  </div>
                </div>
              }
            }
          </div>
        </div>

        <!-- Recent Attendance -->
        <div class="card mt-24">
          <div class="card-header"><h3 class="card-title">✅ Recent Attendance</h3></div>
          @if (!student()!.recentAttendance?.length) {
            <p style="color:var(--text-muted);text-align:center;padding:20px;">No attendance records</p>
          } @else {
            <div style="display:flex;flex-wrap:wrap;gap:6px;padding:8px 0;">
              @for (a of student()!.recentAttendance; track a.id) {
                <div class="attendance-dot" [title]="a.date + ' - ' + a.status"
                     [class]="'dot-' + a.status.toLowerCase()">
                </div>
              }
            </div>
            <div style="display:flex;gap:16px;margin-top:12px;font-size:12px;color:var(--text-muted);">
              <span><span class="attendance-dot dot-present" style="display:inline-block;"></span> Present</span>
              <span><span class="attendance-dot dot-late" style="display:inline-block;"></span> Late</span>
              <span><span class="attendance-dot dot-absent" style="display:inline-block;"></span> Absent</span>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .profile-header { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .profile-avatar { width: 72px; height: 72px; border-radius: 50%; background: var(--gradient-primary); display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 800; color: white; flex-shrink: 0; }
    .profile-info { flex: 1; }
    .profile-info h1 { font-size: 24px; font-weight: 800; }
    .profile-name-ar { font-size: 16px; color: var(--text-secondary); margin-bottom: 8px; }
    .profile-meta { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 13px; color: var(--text-secondary); }
    .risk-alert { background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: var(--border-radius-sm); padding: 8px 16px; color: var(--danger-400); font-size: 13px; font-weight: 600; }
    .list-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border-color); }
    .list-item:last-child { border-bottom: none; }
    .attendance-dot { width: 24px; height: 24px; border-radius: 4px; }
    .dot-present { background: var(--accent-500); }
    .dot-late { background: var(--warning-500); }
    .dot-absent { background: var(--danger-500); }
  `]
})
export class StudentDetailComponent implements OnInit {
  student = signal<StudentDetail | null>(null);
  loading = signal(true);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getStudent(id).subscribe({
      next: (res) => { this.student.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
