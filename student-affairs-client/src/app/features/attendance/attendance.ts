import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Course, Track, Student, Attendance } from '../../core/models/models';

interface AttendanceEntry {
  studentId: number;
  studentName: string;
  status: 'Present' | 'Absent' | 'Late';
  notes: string;
  attendanceId?: number; // if editing existing
}

@Component({
  selector: 'app-attendance',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">✅ Record Attendance</h1>
        <div class="flex gap-8">
          <button class="btn btn-ghost" (click)="markAll('Present')">Mark All Present</button>
          <button class="btn btn-primary" (click)="saveAttendance()" [disabled]="saving() || !entries().length">
            {{ saving() ? 'Saving...' : 'Save Attendance' }}
          </button>
        </div>
      </div>

      <!-- Filters/Selection Card -->
      <div class="card mb-24">
        <div class="flex gap-12" style="flex-wrap: wrap; align-items: flex-end;">
          <div class="form-group" style="margin-bottom: 0; min-width: 200px;">
            <label class="form-label">Select Track</label>
            <select class="form-select" [(ngModel)]="selectedTrackId" (change)="onTrackChange()">
              @for (t of tracks(); track t.id) {
                <option [ngValue]="t.id">{{ t.name }}</option>
              }
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0; min-width: 200px;">
            <label class="form-label">Select Course</label>
            <select class="form-select" [(ngModel)]="selectedCourseId" (change)="loadAttendanceSheet()">
              @for (c of filteredCourses(); track c.id) {
                <option [ngValue]="c.id">{{ c.name }}</option>
              }
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0; min-width: 180px;">
            <label class="form-label">Date</label>
            <input type="date" class="form-input" [(ngModel)]="selectedDate" (change)="loadAttendanceSheet()">
          </div>
        </div>
      </div>

      <!-- Attendance Sheet -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!entries().length) {
          <div class="empty-state">
            <div class="empty-state-icon">📋</div>
            <div class="empty-state-title">No students found</div>
            <div class="empty-state-text">Ensure there are students enrolled in the selected track.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th style="width: 300px; text-align: center;">Status</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              @for (entry of entries(); track entry.studentId) {
                <tr>
                  <td>
                    <span style="font-weight: 600; color: var(--text-primary);">{{ entry.studentName }}</span>
                  </td>
                  <td>
                    <div class="status-toggle-group">
                      <button class="status-toggle-btn present"
                              [class.active]="entry.status === 'Present'"
                              (click)="entry.status = 'Present'">
                        Present
                      </button>
                      <button class="status-toggle-btn late"
                              [class.active]="entry.status === 'Late'"
                              (click)="entry.status = 'Late'">
                        Late
                      </button>
                      <button class="status-toggle-btn absent"
                              [class.active]="entry.status === 'Absent'"
                              (click)="entry.status = 'Absent'">
                        Absent
                      </button>
                    </div>
                  </td>
                  <td>
                    <input type="text" class="form-input" style="padding: 6px 12px; font-size: 13px;"
                           [(ngModel)]="entry.notes" placeholder="e.g. medical excuse, left early">
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 800; }
    .status-toggle-group {
      display: flex;
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-sm);
      overflow: hidden;
      width: 100%;
    }
    .status-toggle-btn {
      flex: 1;
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .status-toggle-btn:not(:last-child) {
      border-right: 1px solid var(--border-color);
    }
    .status-toggle-btn.present.active {
      background: var(--accent-500);
      color: white;
    }
    .status-toggle-btn.late.active {
      background: var(--warning-500);
      color: white;
    }
    .status-toggle-btn.absent.active {
      background: var(--danger-500);
      color: white;
    }
  `]
})
export class AttendanceComponent implements OnInit {
  tracks = signal<Track[]>([]);
  courses = signal<Course[]>([]);
  filteredCourses = signal<Course[]>([]);

  selectedTrackId?: number;
  selectedCourseId?: number;
  selectedDate = new Date().toISOString().split('T')[0];

  entries = signal<AttendanceEntry[]>([]);
  loading = signal(false);
  saving = signal(false);

  constructor(private api: ApiService, public auth: AuthService, private notif: NotificationService) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.loading.set(true);
    // Load tracks and courses in parallel
    this.api.getTracks({ pageNumber: 1, pageSize: 50 }).subscribe(trackRes => {
      this.tracks.set(trackRes.items);
      if (trackRes.items.length > 0) {
        this.selectedTrackId = trackRes.items[0].id;
        
        this.api.getCourses({ pageNumber: 1, pageSize: 100 }).subscribe(courseRes => {
          this.courses.set(courseRes.items);
          this.onTrackChange();
        });
      }
    });
  }

  onTrackChange(): void {
    const trackId = this.selectedTrackId;
    const allCourses = this.courses();
    const filtered = allCourses.filter(c => c.trackId === trackId);
    this.filteredCourses.set(filtered);

    if (filtered.length > 0) {
      this.selectedCourseId = filtered[0].id;
      this.loadAttendanceSheet();
    } else {
      this.selectedCourseId = undefined;
      this.entries.set([]);
      this.loading.set(false);
    }
  }

  loadAttendanceSheet(): void {
    if (!this.selectedCourseId || !this.selectedTrackId) return;
    this.loading.set(true);

    // Get all active students for this track
    this.api.getStudents({ pageNumber: 1, pageSize: 100 }, this.selectedTrackId, 'Active').subscribe({
      next: (studentsRes) => {
        const students = studentsRes.items;

        // Get existing attendance for this course on this date
        this.api.getAttendance(
          { pageNumber: 1, pageSize: 100 },
          undefined,
          this.selectedCourseId,
          this.selectedDate
        ).subscribe({
          next: (attendanceRes) => {
            const existingAttendance = attendanceRes.items;

            // Merge students and existing attendance records
            const mergedEntries: AttendanceEntry[] = students.map(s => {
              const matched = existingAttendance.find(a => a.studentId === s.id);
              return {
                studentId: s.id,
                studentName: s.fullName,
                status: matched ? (matched.status as any) : 'Present',
                notes: matched ? matched.notes : '',
                attendanceId: matched ? matched.id : undefined
              };
            });

            this.entries.set(mergedEntries);
            this.loading.set(false);
          },
          error: () => {
            // If get attendance fails, default everyone to present
            this.entries.set(students.map(s => ({
              studentId: s.id,
              studentName: s.fullName,
              status: 'Present',
              notes: ''
            })));
            this.loading.set(false);
          }
        });
      },
      error: () => this.loading.set(false)
    });
  }

  markAll(status: 'Present' | 'Absent' | 'Late'): void {
    const updated = this.entries().map(e => ({ ...e, status }));
    this.entries.set(updated);
  }

  saveAttendance(): void {
    if (!this.selectedCourseId || !this.selectedDate || !this.entries().length) return;
    this.saving.set(true);

    const dto = {
      courseId: this.selectedCourseId,
      date: new Date(this.selectedDate).toISOString(),
      entries: this.entries().map(e => ({
        studentId: e.studentId,
        status: e.status,
        notes: e.notes
      }))
    };

    this.api.bulkCreateAttendance(dto).subscribe({
      next: () => {
        this.saving.set(false);
        alert('Attendance saved successfully!');
        this.notif.notifyAttendanceSaved(
          this.filteredCourses().find(c => c.id === this.selectedCourseId)?.name || '',
          this.entries().length,
          this.selectedDate
        );
        this.loadAttendanceSheet();
      },
      error: (err) => {
        this.saving.set(false);
        alert('Failed to save attendance.');
      }
    });
  }
}
