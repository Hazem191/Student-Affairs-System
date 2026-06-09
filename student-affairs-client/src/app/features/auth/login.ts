import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-bg"></div>
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-logo">SA</div>
            <h1>Welcome Back</h1>
            <p>Sign in to your account</p>
          </div>

          @if (error()) {
            <div class="auth-error">
              <span>⚠️</span> {{ error() }}
            </div>
          }

          <form (ngSubmit)="onLogin()" class="auth-form">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-input" [(ngModel)]="email" name="email"
                     placeholder="admin&#64;studentaffairs.com" required
                     [class.error]="submitted() && !email">
              @if (submitted() && !email) {
                <div class="form-error">Email is required</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input [type]="showPassword() ? 'text' : 'password'" class="form-input"
                     [(ngModel)]="password" name="password" placeholder="••••••••" required
                     [class.error]="submitted() && !password">
              <button type="button" class="password-toggle" (click)="showPassword.set(!showPassword())">
                {{ showPassword() ? '🙈' : '👁️' }}
              </button>
              @if (submitted() && !password) {
                <div class="form-error">Password is required</div>
              }
            </div>

            <button type="submit" class="btn btn-primary w-full btn-lg" [disabled]="loading()">
              @if (loading()) {
                <span class="spinner" style="width:20px;height:20px;border-width:2px;"></span>
              } @else {
                Sign In
              }
            </button>
          </form>

          <div class="auth-footer">
            <p>Don't have an account? <a routerLink="/register">Create one</a></p>
          </div>

          <div class="demo-credentials">
            <p><strong>Demo Accounts:</strong></p>
            <div class="demo-item" (click)="fillDemo('admin@studentaffairs.com', 'Admin@123')">
              <span class="badge badge-primary">Admin</span>
              admin&#64;studentaffairs.com / Admin&#64;123
            </div>
            <div class="demo-item" (click)="fillDemo('ahmed@studentaffairs.com', 'Employee@123')">
              <span class="badge badge-info">Employee</span>
              ahmed&#64;studentaffairs.com / Employee&#64;123
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    .auth-bg {
      position: fixed;
      inset: 0;
      background: var(--gradient-hero);
      z-index: 0;
    }

    .auth-bg::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.4), transparent 50%),
                  radial-gradient(circle at 70% 70%, rgba(139, 92, 246, 0.3), transparent 50%);
    }

    .auth-container {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 440px;
      padding: 24px;
    }

    .auth-card {
      background: var(--glass-bg);
      backdrop-filter: blur(24px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: var(--border-radius-xl);
      padding: 40px 32px;
      animation: fadeInUp 0.6s ease-out;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .auth-logo {
      width: 56px;
      height: 56px;
      background: var(--gradient-primary);
      border-radius: var(--border-radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 800;
      color: white;
      margin: 0 auto 16px;
    }

    .auth-header h1 {
      font-size: 24px;
      font-weight: 800;
      margin-bottom: 4px;
    }

    .auth-header p {
      color: var(--text-secondary);
      font-size: 14px;
    }

    .auth-error {
      background: rgba(244, 63, 94, 0.1);
      border: 1px solid rgba(244, 63, 94, 0.3);
      border-radius: var(--border-radius-sm);
      padding: 12px 16px;
      color: var(--danger-400);
      font-size: 14px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: fadeIn 0.3s ease-out;
    }

    .auth-form {
      margin-bottom: 24px;
    }

    .form-group {
      position: relative;
    }

    .password-toggle {
      position: absolute;
      right: 12px;
      top: 36px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      padding: 4px;
    }

    .auth-footer {
      text-align: center;
      font-size: 14px;
      color: var(--text-secondary);
    }

    .auth-footer a {
      color: var(--primary-400);
      font-weight: 600;
    }

    .demo-credentials {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border-color);
    }

    .demo-credentials p {
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .demo-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: var(--border-radius-sm);
      font-size: 12px;
      color: var(--text-secondary);
      cursor: pointer;
      transition: background var(--transition-fast);
      margin-bottom: 4px;
    }

    .demo-item:hover {
      background: rgba(99, 102, 241, 0.1);
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');
  submitted = signal(false);
  showPassword = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  fillDemo(email: string, password: string): void {
    this.email = email;
    this.password = password;
  }

  onLogin(): void {
    this.submitted.set(true);
    this.error.set('');

    if (!this.email || !this.password) return;

    this.loading.set(true);

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error.set(res.message || 'Login failed');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Invalid email or password');
      }
    });
  }
}
