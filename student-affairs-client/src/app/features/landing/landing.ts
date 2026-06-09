import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  template: `
    <div class="landing">
      <div class="hero">
        <div class="hero-bg"></div>
        <div class="hero-content">
          <div class="hero-badge">🎓 Student Affairs Platform</div>
          <h1 class="hero-title">Manage Your <span class="gradient-text">Academic Journey</span> Seamlessly</h1>
          <p class="hero-subtitle">A comprehensive platform for managing students, courses, tracks, attendance, grades, and academic progress — all in one place.</p>
          <div class="hero-actions">
            <a routerLink="/login" class="btn btn-primary btn-lg">Get Started →</a>
            <a routerLink="/register" class="btn btn-ghost btn-lg">Create Account</a>
          </div>
        </div>
      </div>

      <section class="features">
        <h2 class="section-title">Powerful Features</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(99, 102, 241, 0.15); color: var(--primary-400);">🎓</div>
            <h3>Student Management</h3>
            <p>Full CRUD operations for students with track assignment, profile management, and status tracking.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--accent-400);">✅</div>
            <h3>Attendance Tracking</h3>
            <p>Record daily attendance as present, absent, or late. View history per student or course.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(245, 158, 11, 0.15); color: var(--warning-400);">📝</div>
            <h3>Grade Management</h3>
            <p>Enter and track grades per student per course. Monitor progress with visual charts.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(244, 63, 94, 0.15); color: var(--danger-400);">📊</div>
            <h3>Analytics & Reports</h3>
            <p>Generate attendance, grade, and at-risk reports. Dashboard with KPIs and insights.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(14, 165, 233, 0.15); color: var(--info-400);">🔐</div>
            <h3>Role-Based Access</h3>
            <p>Three roles: Guest, Employee, and Admin — each with appropriate permissions and views.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(168, 85, 247, 0.15); color: #a855f7;">🌍</div>
            <h3>Arabic & English</h3>
            <p>Full bilingual support with RTL layout switching for Arabic language users.</p>
          </div>
        </div>
      </section>

      <section class="cta">
        <div class="cta-card">
          <h2>Ready to Get Started?</h2>
          <p>Join the Student Affairs platform today and streamline your academic management.</p>
          <a routerLink="/login" class="btn btn-primary btn-lg">Login Now →</a>
        </div>
      </section>

      <footer class="landing-footer">
        <p>© 2024 Student Affairs System — Built with .NET & Angular</p>
      </footer>
    </div>
  `,
  styles: [`
    .landing { min-height: 100vh; }

    .hero {
      position: relative;
      min-height: 85vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
      background: var(--gradient-hero);
      z-index: 0;
    }

    .hero-bg::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 30% 50%, rgba(99, 102, 241, 0.3), transparent 50%),
                  radial-gradient(circle at 70% 50%, rgba(139, 92, 246, 0.2), transparent 50%);
    }

    .hero-content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 40px 24px;
      max-width: 800px;
      animation: fadeInUp 0.8s ease-out;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 20px;
      border-radius: 30px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      font-size: 14px;
      font-weight: 600;
      color: var(--primary-200);
      margin-bottom: 24px;
    }

    .hero-title {
      font-size: clamp(32px, 5vw, 56px);
      font-weight: 800;
      line-height: 1.15;
      margin-bottom: 20px;
      color: white;
    }

    .gradient-text {
      background: linear-gradient(135deg, #a78bfa, #38bdf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      font-size: 18px;
      color: rgba(255, 255, 255, 0.7);
      max-width: 600px;
      margin: 0 auto 32px;
      line-height: 1.7;
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .features {
      padding: 80px 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .section-title {
      text-align: center;
      font-size: 32px;
      font-weight: 800;
      margin-bottom: 48px;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }

    .feature-card {
      background: var(--bg-card);
      backdrop-filter: var(--glass-blur);
      border: 1px solid var(--glass-border);
      border-radius: var(--border-radius-lg);
      padding: 32px;
      transition: all var(--transition-normal);
    }

    .feature-card:hover {
      transform: translateY(-4px);
      border-color: rgba(99, 102, 241, 0.3);
      box-shadow: var(--shadow-glow);
    }

    .feature-icon {
      width: 56px;
      height: 56px;
      border-radius: var(--border-radius);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      margin-bottom: 16px;
    }

    .feature-card h3 {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .feature-card p {
      font-size: 14px;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .cta {
      padding: 40px 24px 80px;
      max-width: 800px;
      margin: 0 auto;
    }

    .cta-card {
      background: var(--gradient-primary);
      border-radius: var(--border-radius-xl);
      padding: 48px;
      text-align: center;
    }

    .cta-card h2 {
      font-size: 28px;
      font-weight: 800;
      margin-bottom: 12px;
    }

    .cta-card p {
      color: rgba(255, 255, 255, 0.8);
      margin-bottom: 24px;
    }

    .cta-card .btn {
      background: white;
      color: var(--primary-700);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    .landing-footer {
      text-align: center;
      padding: 24px;
      color: var(--text-muted);
      font-size: 13px;
      border-top: 1px solid var(--border-color);
    }
  `]
})
export class LandingComponent {}
