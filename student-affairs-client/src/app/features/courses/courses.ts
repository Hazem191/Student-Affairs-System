import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { Course, Track } from '../../core/models/models';

@Component({
  selector: 'app-courses',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">📚 Courses</h1>
        @if (auth.isEmployee() || auth.isAdmin()) {
          <button class="btn btn-primary" (click)="showAddModal.set(true)">+ Add Course</button>
        }
      </div>

      <!-- Filters -->
      <div class="card mb-24">
        <div class="flex gap-12" style="flex-wrap:wrap;">
          <div class="search-input">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Search courses...">
          </div>
          <select class="form-select" style="width:200px" [(ngModel)]="filterTrackId" (change)="loadCourses()">
            <option [ngValue]="undefined">All Tracks</option>
            @for (t of tracks(); track t.id) {
              <option [ngValue]="t.id">{{ t.name }}</option>
            }
          </select>
        </div>
      </div>

      <!-- Grid/List View -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!courses().length) {
          <div class="empty-state">
            <div class="empty-state-icon">📚</div>
            <div class="empty-state-title">No courses found</div>
            <div class="empty-state-text">Try adjusting your filters or add a new course.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>{{ lang.currentLang() === 'ar' ? 'اسم المادة' : 'Course Name' }}</th>
                <th>{{ lang.currentLang() === 'ar' ? 'الاسم بالإنجليزية' : 'Arabic Name' }}</th>
                <th>Track</th>
                <th>Max Grade</th>
                <th>Students Enrolled</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of courses(); track c.id) {
                <tr>
                  <td>
                    <span style="font-weight:600;color:var(--text-primary);">{{ lang.currentLang() === 'ar' ? c.nameAr : c.name }}</span>
                    <p style="font-size:12px;color:var(--text-muted);margin-top:2px;">{{ c.description }}</p>
                  </td>
                  <td>{{ lang.currentLang() === 'ar' ? c.name : c.nameAr }}</td>
                  <td><span class="badge badge-primary">{{ c.trackName }}</span></td>
                  <td><span class="badge badge-info">{{ c.maxGrade }} pts</span></td>
                  <td>
                    <span style="font-weight:600;">{{ c.studentCount }}</span> students
                  </td>
                  <td>
                    <span class="badge" [class]="c.isActive ? 'badge-success' : 'badge-danger'">
                      {{ c.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-8">
                      @if (auth.isEmployee() || auth.isAdmin()) {
                        <button class="btn btn-ghost btn-sm" (click)="editCourse(c)">✏️</button>
                      }
                      @if (auth.isAdmin()) {
                        <button class="btn btn-ghost btn-sm" (click)="deleteCourse(c.id)"
                                style="color:var(--danger-400);">🗑️</button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          <div class="table-footer">
            <span>Showing {{ courses().length }} of {{ totalCount() }} courses</span>
            <div class="pagination">
              <button class="page-btn" [disabled]="currentPage() <= 1" (click)="goToPage(currentPage() - 1)">‹</button>
              @for (p of pages(); track p) {
                <button class="page-btn" [class.active]="p === currentPage()" (click)="goToPage(p)">{{ p }}</button>
              }
              <button class="page-btn" [disabled]="currentPage() >= totalPages()" (click)="goToPage(currentPage() + 1)">›</button>
            </div>
          </div>
        }
      </div>

      <!-- Add/Edit Modal -->
      @if (showAddModal() || editingCourse()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingCourse() ? 'Edit Course' : 'Add Course' }}</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Course Name (EN) *</label>
                  <input type="text" class="form-input" [(ngModel)]="form.name" placeholder="Course Name"
                         [class.error]="submitted() && !form.name">
                  @if (submitted() && !form.name) {
                    <div class="form-error">Course name (EN) is required</div>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Course Name (Arabic) *</label>
                  <input type="text" class="form-input" [(ngModel)]="form.nameAr" placeholder="اسم المادة" dir="rtl"
                         [class.error]="submitted() && !form.nameAr">
                  @if (submitted() && !form.nameAr) {
                    <div class="form-error">Course name (Arabic) is required</div>
                  }
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Max Grade *</label>
                  <input type="number" class="form-input" [(ngModel)]="form.maxGrade" placeholder="100"
                         [class.error]="submitted() && (!form.maxGrade || form.maxGrade <= 0)">
                  @if (submitted() && (!form.maxGrade || form.maxGrade <= 0)) {
                    <div class="form-error">Max grade must be a positive number</div>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Track *</label>
                  <select class="form-select" [(ngModel)]="form.trackId"
                          [class.error]="submitted() && !form.trackId">
                    @for (t of tracks(); track t.id) {
                      <option [ngValue]="t.id">{{ t.name }}</option>
                    }
                  </select>
                  @if (submitted() && !form.trackId) {
                    <div class="form-error">Track is required</div>
                  }
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Description *</label>
                <textarea class="form-input" [(ngModel)]="form.description" placeholder="Course Description"
                          [class.error]="submitted() && !form.description"></textarea>
                @if (submitted() && !form.description) {
                  <div class="form-error">Description is required</div>
                }
              </div>
              <div class="form-group flex gap-8" style="align-items:center;">
                <input type="checkbox" id="courseActive" [(ngModel)]="form.isActive" style="width:18px;height:18px;cursor:pointer;">
                <label for="courseActive" class="form-label" style="margin-bottom:0;cursor:pointer;">Active and available for students</label>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveCourse()" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Course' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`.page-title { font-size: 24px; font-weight: 800; }`]
})
export class CoursesComponent implements OnInit {
  courses = signal<Course[]>([]);
  tracks = signal<Track[]>([]);
  loading = signal(true);
  saving = signal(false);
  showAddModal = signal(false);
  submitted = signal(false);
  editingCourse = signal<Course | null>(null);
  searchTerm = '';
  filterTrackId?: number;
  currentPage = signal(1);
  totalCount = signal(0);
  totalPages = signal(0);

  form = {
    name: '',
    nameAr: '',
    description: '',
    maxGrade: 100,
    trackId: 1,
    isActive: true
  };

  constructor(public auth: AuthService, private api: ApiService, public lang: LanguageService) {}

  ngOnInit(): void {
    this.loadTracks();
    this.loadCourses();
  }

  loadTracks(): void {
    this.api.getTracks({ pageNumber: 1, pageSize: 50 }).subscribe(res => {
      this.tracks.set(res.items);
      if (res.items.length > 0 && !this.form.trackId) {
        this.form.trackId = res.items[0].id;
      }
    });
  }

  loadCourses(): void {
    this.loading.set(true);
    this.api.getCourses(
      { pageNumber: this.currentPage(), pageSize: 10, searchTerm: this.searchTerm },
      this.filterTrackId
    ).subscribe({
      next: (res) => {
        this.courses.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadCourses();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadCourses();
  }

  pages(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
      pages.push(i);
    }
    return pages;
  }

  editCourse(c: Course): void {
    this.editingCourse.set(c);
    this.form = {
      name: c.name,
      nameAr: c.nameAr,
      description: c.description,
      maxGrade: c.maxGrade,
      trackId: c.trackId,
      isActive: c.isActive
    };
  }

  closeModal(): void {
    this.showAddModal.set(false);
    this.editingCourse.set(null);
    this.submitted.set(false);
    this.form = {
      name: '',
      nameAr: '',
      description: '',
      maxGrade: 100,
      trackId: this.tracks()[0]?.id || 1,
      isActive: true
    };
  }

  saveCourse(): void {
    this.submitted.set(true);
    if (!this.form.name || !this.form.nameAr || !this.form.description || !this.form.maxGrade || this.form.maxGrade <= 0 || !this.form.trackId) return;
    this.saving.set(true);

    const editing = this.editingCourse();
    const obs = editing
      ? this.api.updateCourse(editing.id, this.form)
      : this.api.createCourse(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadCourses();
      },
      error: () => this.saving.set(false)
    });
  }

  deleteCourse(id: number): void {
    if (!confirm('Are you sure you want to delete this course?')) return;
    this.api.deleteCourse(id).subscribe(() => this.loadCourses());
  }
}
