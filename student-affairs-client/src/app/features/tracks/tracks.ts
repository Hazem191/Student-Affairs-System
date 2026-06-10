import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Track } from '../../core/models/models';

@Component({
  selector: 'app-tracks',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">🛤️ Tracks</h1>
        @if (auth.isEmployee() || auth.isAdmin()) {
          <button class="btn btn-primary" (click)="showAddModal.set(true)">+ Add Track</button>
        }
      </div>

      <!-- Search Filters -->
      <div class="card mb-24">
        <div class="flex gap-12">
          <div class="search-input" style="max-width: 400px;">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Search tracks...">
          </div>
        </div>
      </div>

      <!-- Tracks Grid/List -->
      <div class="table-container">
        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!tracks().length) {
          <div class="empty-state">
            <div class="empty-state-icon">🛤️</div>
            <div class="empty-state-title">No tracks found</div>
            <div class="empty-state-text">Try adjusting your filters or add a new track.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>Track Name</th>
                <th>Arabic Name</th>
                <th>Courses Count</th>
                <th>Students Enrolled</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of tracks(); track t.id) {
                <tr>
                  <td>
                    <span style="font-weight:600;color:var(--text-primary);">{{ t.name }}</span>
                    <p style="font-size:12px;color:var(--text-muted);margin-top:2px;">{{ t.description }}</p>
                  </td>
                  <td>{{ t.nameAr }}</td>
                  <td>
                    <span class="badge badge-info">{{ t.courseCount }} courses</span>
                  </td>
                  <td>
                    <span style="font-weight:600;">{{ t.studentCount }}</span> students
                  </td>
                  <td>
                    <span class="badge" [class]="t.isActive ? 'badge-success' : 'badge-danger'">
                      {{ t.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <div class="flex gap-8">
                      @if (auth.isEmployee() || auth.isAdmin()) {
                        <button class="btn btn-ghost btn-sm" (click)="editTrack(t)">✏️</button>
                      }
                      @if (auth.isAdmin()) {
                        <button class="btn btn-ghost btn-sm" (click)="deleteTrack(t.id)"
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
            <span>Showing {{ tracks().length }} of {{ totalCount() }} tracks</span>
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
      @if (showAddModal() || editingTrack()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">{{ editingTrack() ? 'Edit Track' : 'Add Track' }}</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Track Name (EN) *</label>
                  <input type="text" class="form-input" [(ngModel)]="form.name" placeholder="Track Name"
                         [class.error]="submitted() && !form.name">
                  @if (submitted() && !form.name) {
                    <div class="form-error">Track name (EN) is required</div>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Track Name (Arabic) *</label>
                  <input type="text" class="form-input" [(ngModel)]="form.nameAr" placeholder="اسم المسار" dir="rtl"
                         [class.error]="submitted() && !form.nameAr">
                  @if (submitted() && !form.nameAr) {
                    <div class="form-error">Track name (Arabic) is required</div>
                  }
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Description *</label>
                <textarea class="form-input" [(ngModel)]="form.description" placeholder="Track Description"
                          [class.error]="submitted() && !form.description"></textarea>
                @if (submitted() && !form.description) {
                  <div class="form-error">Description is required</div>
                }
              </div>
              <div class="form-group flex gap-8" style="align-items:center;">
                <input type="checkbox" id="trackActive" [(ngModel)]="form.isActive" style="width:18px;height:18px;cursor:pointer;">
                <label for="trackActive" class="form-label" style="margin-bottom:0;cursor:pointer;">Active and open for enrollment</label>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveTrack()" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Track' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`.page-title { font-size: 24px; font-weight: 800; }`]
})
export class TracksComponent implements OnInit {
  tracks = signal<Track[]>([]);
  loading = signal(true);
  saving = signal(false);
  showAddModal = signal(false);
  submitted = signal(false);
  editingTrack = signal<Track | null>(null);
  searchTerm = '';
  currentPage = signal(1);
  totalCount = signal(0);
  totalPages = signal(0);

  form = {
    name: '',
    nameAr: '',
    description: '',
    isActive: true
  };

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.loadTracks();
  }

  loadTracks(): void {
    this.loading.set(true);
    this.api.getTracks({
      pageNumber: this.currentPage(),
      pageSize: 10,
      searchTerm: this.searchTerm
    }).subscribe({
      next: (res) => {
        this.tracks.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadTracks();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadTracks();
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

  editTrack(t: Track): void {
    this.editingTrack.set(t);
    this.form = {
      name: t.name,
      nameAr: t.nameAr,
      description: t.description,
      isActive: t.isActive
    };
  }

  closeModal(): void {
    this.showAddModal.set(false);
    this.editingTrack.set(null);
    this.submitted.set(false);
    this.form = {
      name: '',
      nameAr: '',
      description: '',
      isActive: true
    };
  }

  saveTrack(): void {
    this.submitted.set(true);
    if (!this.form.name || !this.form.nameAr || !this.form.description) return;
    this.saving.set(true);

    const editing = this.editingTrack();
    const obs = editing
      ? this.api.updateTrack(editing.id, this.form)
      : this.api.createTrack(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadTracks();
      },
      error: () => this.saving.set(false)
    });
  }

  deleteTrack(id: number): void {
    if (!confirm('Are you sure you want to delete this track?')) return;
    this.api.deleteTrack(id).subscribe(() => this.loadTracks());
  }
}
