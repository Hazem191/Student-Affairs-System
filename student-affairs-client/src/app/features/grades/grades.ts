import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Track, Course, Student, Grade } from '../../core/models/models';

interface StudentGradeGroup {
  studentId: number;
  studentName: string;
  grades: Grade[];
}

@Component({
  selector: 'app-grades',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">📝 Academic Grades</h1>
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
            <select class="form-select" [(ngModel)]="selectedCourseId" (change)="loadGradesSheet()">
              @for (c of filteredCourses(); track c.id) {
                <option [ngValue]="c.id">{{ c.name }}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <!-- Grades Table -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!studentGroups().length) {
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">No students found</div>
            <div class="empty-state-text">Ensure there are students enrolled in the selected track.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Recorded Grades</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (group of studentGroups(); track group.studentId) {
                <tr>
                  <td>
                    <span style="font-weight: 600; color: var(--text-primary);">{{ group.studentName }}</span>
                  </td>
                  <td>
                    <div class="flex gap-8" style="flex-wrap: wrap;">
                      @if (!group.grades.length) {
                        <span style="font-size: 13px; color: var(--text-muted); font-style: italic;">No grades recorded yet.</span>
                      } @else {
                        @for (g of group.grades; track g.id) {
                          <div class="grade-chip" [class]="getGradeTypeClass(g.gradeType)">
                            <span class="type">{{ g.gradeType }}</span>
                            <span class="score">{{ g.score }}/{{ g.maxScore }}</span>
                            <div class="actions">
                              <span class="edit-action" (click)="editGrade(g)">✏️</span>
                              <span class="delete-action" (click)="deleteGrade(g.id)">×</span>
                            </div>
                          </div>
                        }
                      }
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <button class="btn btn-ghost btn-sm" (click)="openAddModal(group)">+ Add Grade</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>

      <!-- Add/Edit Grade Modal -->
      @if (showAddModal() || editingGrade()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingGrade() ? 'Edit Grade' : 'Add Grade' }}</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Student</label>
                <input type="text" class="form-input" [value]="selectedStudentName" disabled>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Grade Type *</label>
                  <select class="form-select" [(ngModel)]="form.gradeType">
                    <option value="Quiz">Quiz</option>
                    <option value="Midterm">Midterm</option>
                    <option value="Final">Final</option>
                    <option value="Project">Project</option>
                    <option value="Assignment">Assignment</option>
                    <option value="Practical">Practical</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Max Score *</label>
                  <input type="number" class="form-input" [(ngModel)]="form.maxScore" placeholder="100"
                         [class.error]="submitted() && (!form.maxScore || form.maxScore <= 0)">
                  @if (submitted() && (!form.maxScore || form.maxScore <= 0)) {
                    <div class="form-error">Max score must be a positive number</div>
                  }
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Score *</label>
                <input type="number" class="form-input" [(ngModel)]="form.score" placeholder="e.g. 85"
                       [class.error]="submitted() && (form.score < 0 || form.score > form.maxScore)">
                @if (submitted() && form.score < 0) {
                  <div class="form-error">Score cannot be negative</div>
                } @else if (submitted() && form.score > form.maxScore) {
                  <div class="form-error">Score cannot exceed max score ({{ form.maxScore }})</div>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Notes</label>
                <input type="text" class="form-input" [(ngModel)]="form.notes" placeholder="Optional comments">
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveGrade()" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Grade' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 800; }
    .grade-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      border: 1px solid var(--border-color);
      background: var(--bg-secondary);
      color: var(--text-primary);
      transition: all var(--transition-fast);
    }
    .grade-chip:hover {
      box-shadow: var(--shadow-sm);
      transform: translateY(-1px);
    }
    .grade-chip .type {
      text-transform: uppercase;
      font-size: 9px;
      letter-spacing: 0.5px;
      color: var(--text-muted);
    }
    .grade-chip .score {
      font-weight: 700;
    }
    .grade-chip .actions {
      display: flex;
      gap: 6px;
      margin-left: 6px;
      border-left: 1px solid var(--border-color);
      padding-left: 6px;
    }
    .grade-chip .edit-action,
    .grade-chip .delete-action {
      cursor: pointer;
      opacity: 0.6;
      transition: opacity var(--transition-fast);
    }
    .grade-chip .edit-action:hover,
    .grade-chip .delete-action:hover {
      opacity: 1;
    }
    .grade-chip .delete-action {
      color: var(--danger-400);
      font-size: 14px;
      line-height: 1;
    }

    /* Grade Type Colors */
    .grade-chip.quiz { border-color: var(--info-500); }
    .grade-chip.midterm { border-color: var(--warning-500); }
    .grade-chip.final { border-color: var(--primary-500); }
    .grade-chip.project { border-color: var(--accent-500); }
  `]
})
export class GradesComponent implements OnInit {
  tracks = signal<Track[]>([]);
  courses = signal<Course[]>([]);
  filteredCourses = signal<Course[]>([]);

  selectedTrackId?: number;
  selectedCourseId?: number;

  studentGroups = signal<StudentGradeGroup[]>([]);
  loading = signal(false);
  saving = signal(false);

  // Modal State
  showAddModal = signal(false);
  submitted = signal(false);
  editingGrade = signal<Grade | null>(null);
  selectedStudentName = '';

  form = {
    studentId: 0,
    courseId: 0,
    score: 0,
    maxScore: 100,
    gradeType: 'Quiz',
    notes: ''
  };

  constructor(private api: ApiService, public auth: AuthService, private notif: NotificationService) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.loading.set(true);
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
      this.loadGradesSheet();
    } else {
      this.selectedCourseId = undefined;
      this.studentGroups.set([]);
      this.loading.set(false);
    }
  }

  loadGradesSheet(): void {
    if (!this.selectedCourseId || !this.selectedTrackId) return;
    this.loading.set(true);

    // 1. Fetch active students in the track
    this.api.getStudents({ pageNumber: 1, pageSize: 100 }, this.selectedTrackId, 'Active').subscribe({
      next: (studentsRes) => {
        const students = studentsRes.items;

        // 2. Fetch grades for this course
        this.api.getGrades({ pageNumber: 1, pageSize: 200 }, undefined, this.selectedCourseId).subscribe({
          next: (gradesRes) => {
            const allGrades = gradesRes.items;

            // Group grades by student
            const groups: StudentGradeGroup[] = students.map(s => {
              const studentGrades = allGrades.filter(g => g.studentId === s.id);
              return {
                studentId: s.id,
                studentName: s.fullName,
                grades: studentGrades
              };
            });

            this.studentGroups.set(groups);
            this.loading.set(false);
          },
          error: () => {
            this.studentGroups.set(students.map(s => ({
              studentId: s.id,
              studentName: s.fullName,
              grades: []
            })));
            this.loading.set(false);
          }
        });
      },
      error: () => this.loading.set(false)
    });
  }

  getGradeTypeClass(type: string): string {
    return type.toLowerCase();
  }

  openAddModal(group: StudentGradeGroup): void {
    if (!this.selectedCourseId) return;
    this.selectedStudentName = group.studentName;
    this.form = {
      studentId: group.studentId,
      courseId: this.selectedCourseId,
      score: 0,
      maxScore: 100,
      gradeType: 'Quiz',
      notes: ''
    };
    this.showAddModal.set(true);
  }

  editGrade(g: Grade): void {
    this.editingGrade.set(g);
    this.selectedStudentName = g.studentName;
    this.form = {
      studentId: g.studentId,
      courseId: g.courseId,
      score: Number(g.score),
      maxScore: Number(g.maxScore),
      gradeType: g.gradeType,
      notes: g.notes
    };
  }

  closeModal(): void {
    this.showAddModal.set(false);
    this.editingGrade.set(null);
    this.submitted.set(false);
  }

  saveGrade(): void {
    this.submitted.set(true);
    if (!this.form.maxScore || this.form.maxScore <= 0) return;
    if (this.form.score < 0 || this.form.score > this.form.maxScore) {
      return;
    }
    this.saving.set(true);

    const editing = this.editingGrade();
    const obs = editing
      ? this.api.updateGrade(editing.id, { score: this.form.score, maxScore: this.form.maxScore, notes: this.form.notes })
      : this.api.createGrade(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.notif.notifyGradeSaved(
          this.selectedStudentName,
          this.filteredCourses().find(c => c.id === this.selectedCourseId)?.name || '',
          this.form.gradeType,
          this.form.score,
          this.form.maxScore
        );
        this.loadGradesSheet();
      },
      error: () => {
        this.saving.set(false);
        alert('Failed to save grade.');
      }
    });
  }

  deleteGrade(id: number): void {
    if (!confirm('Are you sure you want to delete this grade record?')) return;
    this.api.deleteGrade(id).subscribe(() => {
      this.notif.notifyGradeDeleted('');
      this.loadGradesSheet();
    });
  }
}
