import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Student, Track, PagedResult } from '../../core/models/models';

@Component({
  selector: 'app-students',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">🎓 Students</h1>
        @if (auth.isEmployee() || auth.isAdmin()) {
          <button class="btn btn-primary" (click)="showAddModal.set(true)">+ Add Student</button>
        }
      </div>

      <!-- Filters -->
      <div class="card mb-24">
        <div class="flex gap-12" style="flex-wrap:wrap;">
          <div class="search-input">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Search students...">
          </div>
          <select class="form-select" style="width:200px" [(ngModel)]="filterTrackId" (change)="loadStudents()">
            <option [ngValue]="undefined">All Tracks</option>
            @for (t of tracks(); track t.id) {
              <option [ngValue]="t.id">{{ t.name }}</option>
            }
          </select>
          <select class="form-select" style="width:160px" [(ngModel)]="filterStatus" (change)="loadStudents()">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Graduated">Graduated</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      <!-- Table -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!students().length) {
          <div class="empty-state">
            <div class="empty-state-icon">🎓</div>
            <div class="empty-state-title">No students found</div>
            <div class="empty-state-text">Try adjusting your filters or add a new student.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Track</th>
                <th>Status</th>
                <th>Attendance</th>
                <th>Avg Grade</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of students(); track s.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/students', s.id]" style="color:var(--primary-400);font-weight:600;">
                      {{ s.fullName }}
                    </a>
                    @if (s.isAtRisk) { <span class="badge badge-danger" style="margin-left:8px;font-size:10px;">At Risk</span> }
                  </td>
                  <td>{{ s.email }}</td>
                  <td><span class="badge badge-primary">{{ s.trackName }}</span></td>
                  <td>
                    <span class="badge" [class]="getStatusBadge(s.status)">{{ s.status }}</span>
                  </td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <div class="progress-bar" style="width:60px;height:4px;">
                        <div class="progress-fill" [class]="getProgressClass(s.attendanceRate)"
                             [style.width.%]="s.attendanceRate"></div>
                      </div>
                      <span style="font-size:13px;">{{ s.attendanceRate }}%</span>
                    </div>
                  </td>
                  <td>
                    <span [style.color]="s.averageGrade >= 60 ? 'var(--accent-400)' : 'var(--danger-400)'"
                          style="font-weight:600;">{{ s.averageGrade }}%</span>
                  </td>
                  <td>
                    <div class="flex gap-8">
                      <button class="btn btn-ghost btn-sm" (click)="editStudent(s)">✏️</button>
                      @if (auth.isAdmin()) {
                        <button class="btn btn-ghost btn-sm" (click)="deleteStudent(s.id)"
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
            <span>Showing {{ students().length }} of {{ totalCount() }} students</span>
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
      @if (showAddModal() || editingStudent()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingStudent() ? 'Edit Student' : 'Add Student' }}</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Full Name *</label>
                  <input type="text" class="form-input" [(ngModel)]="form.fullName" placeholder="Full Name"
                         [class.error]="submitted() && !form.fullName">
                  @if (submitted() && !form.fullName) {
                    <div class="form-error">Full name is required</div>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Full Name (Arabic)</label>
                  <input type="text" class="form-input" [(ngModel)]="form.fullNameAr" placeholder="الاسم الكامل" dir="rtl">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-input" [(ngModel)]="form.email" placeholder="email@example.com"
                       [class.error]="submitted() && (!form.email || !isValidEmail(form.email))">
                @if (submitted() && !form.email) {
                  <div class="form-error">Email is required</div>
                } @else if (submitted() && !isValidEmail(form.email)) {
                  <div class="form-error">Please enter a valid email address</div>
                }
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Phone</label>
                  <input type="text" class="form-input" [(ngModel)]="form.phone" placeholder="01xxxxxxxxx">
                </div>
                <div class="form-group">
                  <label class="form-label">Track *</label>
                  <select class="form-select" [(ngModel)]="form.trackId">
                    @for (t of tracks(); track t.id) {
                      <option [ngValue]="t.id">{{ t.name }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Address</label>
                <input type="text" class="form-input" [(ngModel)]="form.address" placeholder="Address">
              </div>
              @if (editingStudent()) {
                <div class="form-group">
                  <label class="form-label">Status</label>
                  <select class="form-select" [(ngModel)]="form.status">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              }
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveStudent()" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Student' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`.page-title { font-size: 24px; font-weight: 800; }`]
})
export class StudentsComponent implements OnInit {
  students = signal<Student[]>([]);
  tracks = signal<Track[]>([]);
  loading = signal(true);
  saving = signal(false);
  showAddModal = signal(false);
  submitted = signal(false);
  editingStudent = signal<Student | null>(null);
  searchTerm = '';
  filterTrackId?: number;
  filterStatus = '';
  currentPage = signal(1);
  totalCount = signal(0);
  totalPages = signal(0);

  form: any = { fullName: '', fullNameAr: '', email: '', phone: '', address: '', trackId: 1, status: 'Active', imageUrl: '' };

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.loadTracks();
    this.loadStudents();
  }

  loadTracks(): void {
    this.api.getTracks({ pageNumber: 1, pageSize: 50 }).subscribe(res => {
      this.tracks.set(res.items);
      if (res.items.length > 0 && !this.form.trackId) this.form.trackId = res.items[0].id;
    });
  }

  loadStudents(): void {
    this.loading.set(true);
    this.api.getStudents(
      { pageNumber: this.currentPage(), pageSize: 10, searchTerm: this.searchTerm },
      this.filterTrackId,
      this.filterStatus || undefined
    ).subscribe({
      next: (res) => {
        this.students.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadStudents();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadStudents();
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

  editStudent(s: Student): void {
    this.editingStudent.set(s);
    this.form = { fullName: s.fullName, fullNameAr: s.fullNameAr, email: s.email, phone: s.phone, address: s.address, trackId: s.trackId, status: s.status, imageUrl: s.imageUrl };
  }

  closeModal(): void {
    this.showAddModal.set(false);
    this.editingStudent.set(null);
    this.submitted.set(false);
    this.form = { fullName: '', fullNameAr: '', email: '', phone: '', address: '', trackId: this.tracks()[0]?.id || 1, status: 'Active', imageUrl: '' };
  }

  saveStudent(): void {
    this.submitted.set(true);
    if (!this.form.fullName || !this.form.email || !this.isValidEmail(this.form.email)) return;
    this.saving.set(true);

    const editing = this.editingStudent();
    const obs = editing
      ? this.api.updateStudent(editing.id, this.form)
      : this.api.createStudent(this.form);

    obs.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadStudents(); },
      error: () => this.saving.set(false)
    });
  }

  deleteStudent(id: number): void {
    if (!confirm('Are you sure you want to delete this student?')) return;
    this.api.deleteStudent(id).subscribe(() => this.loadStudents());
  }

  getStatusBadge(status: string): string {
    const map: any = { Active: 'badge-success', Inactive: 'badge-warning', Graduated: 'badge-info', Suspended: 'badge-danger' };
    return map[status] || 'badge-info';
  }

  getProgressClass(value: number): string {
    return value >= 75 ? 'good' : value >= 50 ? 'warning' : 'danger';
  }

  isValidEmail(email: string): boolean {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
