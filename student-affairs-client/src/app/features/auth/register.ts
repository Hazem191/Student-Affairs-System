import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-bg"></div>
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-logo">SA</div>
            <h1>Create Account</h1>
            <p>Join the Student Affairs platform</p>
          </div>

          @if (error()) {
            <div class="auth-error">
              <span>⚠️</span> {{ error() }}
            </div>
          }

          <form (ngSubmit)="onRegister()" class="auth-form">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-input" [(ngModel)]="fullName" name="fullName"
                     placeholder="Enter your full name" required
                     [class.error]="submitted() && !fullName">
              @if (submitted() && !fullName) {
                <div class="form-error">Full name is required</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-input" [(ngModel)]="email" name="email"
                     placeholder="email&#64;example.com" required
                     [class.error]="submitted() && !email">
              @if (submitted() && !email) {
                <div class="form-error">Email is required</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" class="form-input" [(ngModel)]="password" name="password"
                     placeholder="Minimum 6 characters" required minlength="6"
                     [class.error]="submitted() && (!password || password.length < 6)">
              @if (submitted() && !password) {
                <div class="form-error">Password is required</div>
              } @else if (submitted() && password.length < 6) {
                <div class="form-error">Password must be at least 6 characters</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Confirm Password</label>
              <input type="password" class="form-input" [(ngModel)]="confirmPassword" name="confirmPassword"
                     placeholder="Repeat your password" required
                     [class.error]="submitted() && password !== confirmPassword">
              @if (submitted() && password !== confirmPassword) {
                <div class="form-error">Passwords do not match</div>
              }
            </div>

            <button type="submit" class="btn btn-primary w-full btn-lg" [disabled]="loading()">
              @if (loading()) {
                <span class="spinner" style="width:20px;height:20px;border-width:2px;"></span>
              } @else {
                Create Account
              }
            </button>
          </form>

          <div class="auth-footer">
            <p>Already have an account? <a routerLink="/login">Sign in</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; }
    .auth-bg { position: fixed; inset: 0; background: var(--gradient-hero); z-index: 0; }
    .auth-bg::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.4), transparent 50%), radial-gradient(circle at 70% 70%, rgba(139, 92, 246, 0.3), transparent 50%); }
    .auth-container { position: relative; z-index: 1; width: 100%; max-width: 440px; padding: 24px; }
    .auth-card { background: var(--glass-bg); backdrop-filter: blur(24px); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: var(--border-radius-xl); padding: 40px 32px; animation: fadeInUp 0.6s ease-out; }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .auth-logo { width: 56px; height: 56px; background: var(--gradient-primary); border-radius: var(--border-radius-lg); display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 800; color: white; margin: 0 auto 16px; }
    .auth-header h1 { font-size: 24px; font-weight: 800; margin-bottom: 4px; }
    .auth-header p { color: var(--text-secondary); font-size: 14px; }
    .auth-error { background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: var(--border-radius-sm); padding: 12px 16px; color: var(--danger-400); font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
    .auth-form { margin-bottom: 24px; }
    .auth-footer { text-align: center; font-size: 14px; color: var(--text-secondary); }
    .auth-footer a { color: var(--primary-400); font-weight: 600; }
  `]
})
export class RegisterComponent {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  loading = signal(false);
  error = signal('');
  submitted = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  onRegister(): void {
    this.submitted.set(true);
    this.error.set('');

    if (!this.fullName || !this.email || !this.password || this.password !== this.confirmPassword || this.password.length < 6) return;

    this.loading.set(true);

    this.auth.register({ fullName: this.fullName, email: this.email, password: this.password, confirmPassword: this.confirmPassword }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error.set(res.message || 'Registration failed');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Registration failed');
      }
    });
  }
}
