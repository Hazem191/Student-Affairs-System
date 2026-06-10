import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="flex-between mb-24">
        <h1 class="page-title">⚙️ Admin Panel</h1>
        <button class="btn btn-primary" (click)="openAddModal()">+ Add Employee</button>
      </div>

      <!-- User List Card -->
      <div class="table-container">
        <div class="table-header">
          <h3 class="table-title">System Accounts</h3>
          <div class="search-input" style="max-width: 300px;">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Search users...">
          </div>
        </div>

        @if (loading()) {
          <div class="loading-overlay"><div class="spinner"></div></div>
        } @else if (!users().length) {
          <div class="empty-state">
            <div class="empty-state-icon">👤</div>
            <div class="empty-state-title">No users found</div>
            <div class="empty-state-text">No user accounts match your search.</div>
          </div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (u of users(); track u.id) {
                <tr>
                  <td>
                    <span style="font-weight: 600; color: var(--text-primary);">{{ u.fullName }}</span>
                  </td>
                  <td>{{ u.email }}</td>
                  <td>
                    <span class="badge" [class]="getRoleBadgeClass(u.role)">{{ u.role }}</span>
                  </td>
                  <td>
                    <span class="badge" [class]="u.isActive ? 'badge-success' : 'badge-danger'">
                      {{ u.isActive ? 'Active' : 'Suspended' }}
                    </span>
                  </td>
                  <td>{{ u.createdAt | date:'shortDate' }}</td>
                  <td>
                    <div class="flex gap-8">
                      <button class="btn btn-ghost btn-sm" (click)="toggleActive(u)"
                              [title]="u.isActive ? 'Suspend Account' : 'Activate Account'"
                              [style.color]="u.isActive ? 'var(--warning-400)' : 'var(--accent-400)'">
                        {{ u.isActive ? '🔒' : '🔓' }}
                      </button>
                      <button class="btn btn-ghost btn-sm" (click)="editUser(u)">✏️</button>
                      <button class="btn btn-ghost btn-sm" (click)="deleteUser(u)" style="color: var(--danger-400);">🗑️</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          <div class="table-footer">
            <span>Showing {{ users().length }} of {{ totalCount() }} users</span>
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

      <!-- Add Employee Modal -->
      @if (showAddModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">Add Employee Account</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              @if (createError()) {
                <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: var(--border-radius-sm); padding: 12px 16px; color: var(--danger-400); font-size: 14px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                  <span>⚠️</span> {{ createError() }}
                </div>
              }
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" class="form-input" [(ngModel)]="addForm.fullName" placeholder="Employee full name"
                       [class.error]="submitted() && !addForm.fullName">
                @if (submitted() && !addForm.fullName) {
                  <div class="form-error">Full name is required</div>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-input" [(ngModel)]="addForm.email" placeholder="employee@example.com"
                       [class.error]="submitted() && (!addForm.email || !isValidEmail(addForm.email))">
                @if (submitted() && !addForm.email) {
                  <div class="form-error">Email is required</div>
                } @else if (submitted() && !isValidEmail(addForm.email)) {
                  <div class="form-error">Please enter a valid email address</div>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Password *</label>
                <input type="password" class="form-input" [(ngModel)]="addForm.password" placeholder="Minimum 6 characters"
                       [class.error]="submitted() && (!addForm.password || addForm.password.length < 6)">
                @if (submitted() && !addForm.password) {
                  <div class="form-error">Password is required</div>
                } @else if (submitted() && addForm.password.length < 6) {
                  <div class="form-error">Password must be at least 6 characters</div>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Role</label>
                <select class="form-select" [(ngModel)]="addForm.role">
                  <option value="Employee">Employee</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveNewEmployee()" [disabled]="saving()">
                {{ saving() ? 'Creating...' : 'Create Account' }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Edit User Modal -->
      @if (editingUser()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2 class="modal-title">Edit User Account</h2>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" class="form-input" [(ngModel)]="editForm.fullName"
                       [class.error]="submitted() && !editForm.fullName">
                @if (submitted() && !editForm.fullName) {
                  <div class="form-error">Full name is required</div>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-input" [(ngModel)]="editForm.email"
                       [class.error]="submitted() && (!editForm.email || !isValidEmail(editForm.email))">
                @if (submitted() && !editForm.email) {
                  <div class="form-error">Email is required</div>
                } @else if (submitted() && !isValidEmail(editForm.email)) {
                  <div class="form-error">Please enter a valid email address</div>
                }
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">User Role</label>
                  <select class="form-select" [(ngModel)]="editForm.role">
                    <option value="Guest">Guest</option>
                    <option value="Employee">Employee</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Account Status</label>
                  <select class="form-select" [(ngModel)]="editForm.isActive">
                    <option [ngValue]="true">Active</option>
                    <option [ngValue]="false">Suspended</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="saveUser()" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`.page-title { font-size: 24px; font-weight: 800; }`]
})
export class AdminComponent implements OnInit {
  users = signal<User[]>([]);
  loading = signal(true);
  saving = signal(false);
  submitted = signal(false);
  showAddModal = signal(false);
  createError = signal('');
  editingUser = signal<User | null>(null);

  searchTerm = '';
  currentPage = signal(1);
  totalCount = signal(0);
  totalPages = signal(0);

  addForm = {
    fullName: '',
    email: '',
    password: '',
    role: 'Employee'
  };

  editForm = {
    fullName: '',
    email: '',
    role: 'Employee',
    isActive: true
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.api.getUsers({
      pageNumber: this.currentPage(),
      pageSize: 10,
      searchTerm: this.searchTerm
    }).subscribe({
      next: (res) => {
        this.users.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadUsers();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadUsers();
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

  getRoleBadgeClass(role: string): string {
    if (role === 'Admin') return 'badge-danger';
    if (role === 'Employee') return 'badge-primary';
    return 'badge-info';
  }

  // ---- Add Employee ----
  openAddModal(): void {
    this.showAddModal.set(true);
    this.createError.set('');
    this.addForm = { fullName: '', email: '', password: '', role: 'Employee' };
  }

  saveNewEmployee(): void {
    this.submitted.set(true);
    this.createError.set('');
    if (!this.addForm.fullName || !this.addForm.email || !this.isValidEmail(this.addForm.email) ||
        !this.addForm.password || this.addForm.password.length < 6) return;
    this.saving.set(true);

    this.api.createEmployee(this.addForm).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res.success) {
          this.closeModal();
          this.loadUsers();
        } else {
          this.createError.set(res.message || 'Failed to create employee');
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.createError.set(err.error?.message || 'Failed to create employee');
      }
    });
  }

  // ---- Toggle Active/Suspended ----
  toggleActive(u: User): void {
    const action = u.isActive ? 'suspend' : 'activate';
    if (!confirm(`Are you sure you want to ${action} "${u.fullName}"?`)) return;

    this.api.updateUser(u.id, {
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      isActive: !u.isActive
    }).subscribe({
      next: () => this.loadUsers(),
      error: () => alert(`Failed to ${action} user.`)
    });
  }

  // ---- Edit User ----
  editUser(u: User): void {
    this.editingUser.set(u);
    this.editForm = {
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      isActive: u.isActive
    };
  }

  closeModal(): void {
    this.showAddModal.set(false);
    this.editingUser.set(null);
    this.submitted.set(false);
    this.createError.set('');
  }

  saveUser(): void {
    this.submitted.set(true);
    const editing = this.editingUser();
    if (!editing || !this.editForm.fullName || !this.editForm.email || !this.isValidEmail(this.editForm.email)) return;
    this.saving.set(true);

    this.api.updateUser(editing.id, this.editForm).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadUsers();
      },
      error: () => {
        this.saving.set(false);
        alert('Failed to update user.');
      }
    });
  }

  deleteUser(u: User): void {
    if (u.id === 1) {
      alert('Cannot delete the primary system administrator.');
      return;
    }
    if (!confirm(`Are you sure you want to permanently delete user "${u.fullName}"?`)) return;

    this.api.deleteUser(u.id).subscribe({
      next: () => this.loadUsers(),
      error: () => alert('Failed to delete user.')
    });
  }

  isValidEmail(email: string): boolean {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
