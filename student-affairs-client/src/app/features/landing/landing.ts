import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { LanguageService } from '../../core/services/language.service';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Track, Course } from '../../core/models/models';

@Component({
  selector: 'app-landing',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="landing">
      <!-- LANDING HEADER -->
      <header class="landing-header">
        <div class="landing-logo">🎓 {{ lang.isArabic() ? 'نظام شئون الطلاب' : 'Student Affairs' }}</div>
        <div class="landing-header-actions">
          <button class="header-btn" (click)="lang.toggleLang()" [title]="lang.isArabic() ? 'Switch to English' : 'تحويل للغة العربية'">
            {{ lang.currentLang() === 'en' ? 'ع' : 'EN' }}
          </button>
          <button class="header-btn theme-toggle-btn" (click)="theme.toggleTheme()" [title]="theme.isDark() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            {{ theme.isDark() ? '☀️' : '🌙' }}
          </button>
          @if (auth.isLoggedIn()) {
            <a routerLink="/dashboard" class="btn btn-primary btn-sm">
              {{ lang.isArabic() ? 'لوحة التحكم' : 'Dashboard' }}
            </a>
          } @else {
            <a routerLink="/login" class="btn btn-primary btn-sm">
              {{ lang.isArabic() ? 'دخول' : 'Login' }}
            </a>
          }
        </div>
      </header>

      <div class="hero">
        <div class="hero-bg"></div>
        <div class="hero-content">
          <div class="hero-badge">🎓 {{ lang.isArabic() ? 'منصة شئون الطلاب المتميزة' : 'Student Affairs Platform' }}</div>
          <h1 class="hero-title">
            @if (lang.isArabic()) {
              أدِر رحلتك الأكاديمية <span class="gradient-text">بسهولة وسلاسة</span>
            } @else {
              Manage Your <span class="gradient-text">Academic Journey</span> Seamlessly
            }
          </h1>
          <p class="hero-subtitle">
            {{ lang.isArabic() 
              ? 'منصة متكاملة لإدارة الطلاب والمقررات والمسارات والحضور والدرجات والتقدم الأكاديمي — كل ذلك في مكان واحد.' 
              : 'A comprehensive platform for managing students, courses, tracks, attendance, grades, and academic progress — all in one place.' }}
          </p>
          <div class="hero-actions">
            @if (auth.isLoggedIn()) {
              <a routerLink="/dashboard" class="btn btn-primary btn-lg">
                {{ lang.isArabic() ? 'لوحة التحكم ←' : 'Go to Dashboard →' }}
              </a>
            } @else {
              <a routerLink="/login" class="btn btn-primary btn-lg">
                {{ lang.isArabic() ? 'ابدأ الآن ←' : 'Get Started →' }}
              </a>
              <a routerLink="/register" class="btn btn-ghost btn-lg">
                {{ lang.isArabic() ? 'إنشاء حساب' : 'Create Account' }}
              </a>
            }
          </div>
        </div>
      </div>

      <section class="features">
        <h2 class="section-title">{{ lang.isArabic() ? 'ميزات قوية' : 'Powerful Features' }}</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(99, 102, 241, 0.15); color: var(--primary-400);">🎓</div>
            <h3>{{ lang.isArabic() ? 'إدارة الطلاب' : 'Student Management' }}</h3>
            <p>
              {{ lang.isArabic() 
                ? 'عمليات كاملة للطلاب مع تعيين المسارات وإدارة الملفات الشخصية وتتبع الحالة.' 
                : 'Full CRUD operations for students with track assignment, profile management, and status tracking.' }}
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--accent-400);">✅</div>
            <h3>{{ lang.isArabic() ? 'تتبع الحضور' : 'Attendance Tracking' }}</h3>
            <p>
              {{ lang.isArabic() 
                ? 'تسجيل الحضور اليومي كحاضر أو غائب أو متأخر. عرض سجل الحضور لكل طالب أو مقرر.' 
                : 'Record daily attendance as present, absent, or late. View history per student or course.' }}
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(245, 158, 11, 0.15); color: var(--warning-400);">📝</div>
            <h3>{{ lang.isArabic() ? 'إدارة الدرجات' : 'Grade Management' }}</h3>
            <p>
              {{ lang.isArabic() 
                ? 'إدخال وتتبع الدرجات لكل طالب ولكل مقرر. مراقبة التقدم من خلال رسوم بيانية مرئية.' 
                : 'Enter and track grades per student per course. Monitor progress with visual charts.' }}
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(244, 63, 94, 0.15); color: var(--danger-400);">📊</div>
            <h3>{{ lang.isArabic() ? 'التحليلات والتقارير' : 'Analytics & Reports' }}</h3>
            <p>
              {{ lang.isArabic() 
                ? 'إنشاء تقارير الحضور والدرجات والطلاب المعرضين للخطر. لوحة تحكم تحتوي على مؤشرات الأداء الأساسية والتحليلات.' 
                : 'Generate attendance, grade, and at-risk reports. Dashboard with KPIs and insights.' }}
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(14, 165, 233, 0.15); color: var(--info-400);">🔐</div>
            <h3>{{ lang.isArabic() ? 'صلاحيات الأدوار' : 'Role-Based Access' }}</h3>
            <div class="role-list">
              <div class="role-item">
                <strong style="color: var(--primary-300);">{{ lang.isArabic() ? 'الزائر (Guest):' : 'Guest:' }}</strong>
                <span>● {{ lang.isArabic() ? 'عرض معلومات المنصة العامة' : 'View general platform info' }}</span>
              </div>
              <div class="role-item">
                <strong style="color: var(--info-300);">{{ lang.isArabic() ? 'الموظف (Employee):' : 'Employee:' }}</strong>
                <span>● {{ lang.isArabic() ? 'إدارة سجلات الطلاب (الحضور والدرجات)' : 'Manage student records (Attendance, Grades)' }}</span>
                <span>● {{ lang.isArabic() ? 'عرض التقارير واللوحات' : 'View reports & dashboard' }}</span>
              </div>
              <div class="role-item">
                <strong style="color: var(--accent-300);">{{ lang.isArabic() ? 'المسؤول (Admin):' : 'Admin:' }}</strong>
                <span>● {{ lang.isArabic() ? 'صلاحيات كاملة للنظام وإدارة الحسابات' : 'Full system administration (User management)' }}</span>
              </div>
            </div>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background: rgba(168, 85, 247, 0.15); color: #a855f7;">🌍</div>
            <h3>{{ lang.isArabic() ? 'اللغة العربية والإنجليزية' : 'Arabic & English' }}</h3>
            <p>
              {{ lang.isArabic() 
                ? 'دعم ثنائي كامل للغة مع إمكانية التبديل إلى تخطيط RTL للمستخدمين باللغة العربية.' 
                : 'Full bilingual support with RTL layout switching for Arabic language users.' }}
            </p>
          </div>
        </div>
      </section>

      <!-- GUEST VIEW PLATFORM INFO SECTION -->
      <section class="guest-info-section">
        <button class="btn btn-secondary btn-lg" (click)="toggleInfo()" style="display: inline-flex; align-items: center; gap: 8px;">
          <span>🔍</span>
          <span>{{ lang.isArabic() ? 'الزائر: عرض معلومات المنصة العامة' : 'Guest: View general platform info' }}</span>
        </button>

        @if (showInfo()) {
          <div class="info-content-card card">
            <h3 class="info-title">
              {{ lang.isArabic() ? 'معلومات المنصة العامة' : 'General Platform Info' }}
            </h3>
            
            @if (loadingInfo()) {
              <div class="loading-overlay" style="padding: 40px;">
                <div class="spinner"></div>
              </div>
            } @else {
              <div class="stats-grid">
                <div class="stat-card-mini">
                  <div class="stat-value">{{ tracks().length }}</div>
                  <div class="stat-label">
                    {{ lang.isArabic() ? 'المسارات النشطة' : 'Active Tracks' }}
                  </div>
                </div>
                <div class="stat-card-mini">
                  <div class="stat-value">{{ courses().length }}</div>
                  <div class="stat-label">
                    {{ lang.isArabic() ? 'المقررات المتاحة' : 'Courses Offered' }}
                  </div>
                </div>
                <div class="stat-card-mini">
                  <div class="stat-value">100%</div>
                  <div class="stat-label">
                    {{ lang.isArabic() ? 'جاهزية النظام' : 'System Uptime' }}
                  </div>
                </div>
              </div>

              <div class="section-divider"></div>

              <div class="info-group">
                <h4>
                  {{ lang.isArabic() ? 'المسارات الأكاديمية المتاحة' : 'Available Academic Tracks' }}
                </h4>
                <div class="track-cards-list">
                  @if (!tracks().length) {
                    <div style="text-align: center; padding: 16px; color: var(--text-muted); font-style: italic;">
                      {{ lang.isArabic() ? 'لا توجد مسارات حالياً' : 'No tracks available yet.' }}
                    </div>
                  }
                  @for (t of tracks(); track t.id; let i = $index) {
                    <div class="track-info-item" [style.border-left-color]="getTrackColor(i)">
                      <div class="track-name">{{ lang.isArabic() ? (t.nameAr || t.name) : t.name }}</div>
                      @if (t.description) {
                        <div class="track-desc">{{ t.description }}</div>
                      }
                      <div class="track-meta">
                        <span class="badge badge-info" style="font-size: 11px; margin-top: 6px;">
                          {{ t.courseCount }} {{ lang.isArabic() ? 'مقرر' : 'courses' }}
                        </span>
                        <span class="badge badge-primary" style="font-size: 11px; margin-top: 6px; margin-left: 6px;">
                          {{ t.studentCount }} {{ lang.isArabic() ? 'طالب' : 'students' }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <div class="info-group">
                <h4>
                  {{ lang.isArabic() ? 'المقررات الرئيسية المفتوحة' : 'Core Courses Offered' }}
                </h4>
                <div class="courses-pills">
                  @if (!courses().length) {
                    <div style="padding: 8px; color: var(--text-muted); font-style: italic;">
                      {{ lang.isArabic() ? 'لا توجد مقررات حالياً' : 'No courses available yet.' }}
                    </div>
                  }
                  @for (c of courses(); track c.id) {
                    <span class="course-pill">{{ lang.isArabic() ? (c.nameAr || c.name) : c.name }}</span>
                  }
                </div>
              </div>
            }
          </div>
        }
      </section>

      <section class="cta">
        <div class="cta-card">
          <h2>{{ lang.isArabic() ? 'جاهز للبدء؟' : 'Ready to Get Started?' }}</h2>
          <p>
            {{ lang.isArabic() 
              ? 'انضم إلى منصة شئون الطلاب اليوم وسهّل عملية إدارة وتتبع المسيرة الأكاديمية.' 
              : 'Join the Student Affairs platform today and streamline your academic management.' }}
          </p>
          <a routerLink="/login" class="btn btn-primary btn-lg">
            {{ lang.isArabic() ? 'سجل دخولك الآن ←' : 'Login Now -->' }}
          </a>
        </div>
      </section>

      <footer class="landing-footer">
        <p>© 2026 {{ lang.isArabic() ? 'نظام شئون الطلاب — صُمم باستخدام دوت نت وأنجولار' : 'Student Affairs System — Built with .NET & Angular' }}</p>
      </footer>
    </div>
  `,
  styles: [`
    .landing { min-height: 100vh; }

    /* LANDING HEADER */
    .landing-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 40px;
      background: var(--glass-bg);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--glass-border);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .landing-logo {
      font-size: 20px;
      font-weight: 800;
      color: var(--text-primary);
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .landing-header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    /* HERO SECTION */
    .hero {
      position: relative;
      min-height: 80vh;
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

    /* FEATURES */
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

    /* ROLE ACCESS STYLING */
    .role-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      text-align: left;
      margin-top: 16px;
    }

    [dir="rtl"] .role-list {
      text-align: right;
    }

    .role-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .role-item strong {
      font-size: 14px;
    }

    .role-item span {
      font-size: 13px;
      color: var(--text-secondary);
      padding-left: 8px;
    }

    [dir="rtl"] .role-item span {
      padding-left: 0;
      padding-right: 8px;
    }

    /* GUEST INFO PANEL */
    .guest-info-section {
      max-width: 800px;
      margin: 0 auto 80px;
      padding: 0 24px;
      text-align: center;
    }

    .info-content-card {
      margin-top: 24px;
      padding: 32px;
      background: var(--bg-card);
      border: 1px solid var(--glass-border);
      border-radius: var(--border-radius-lg);
      backdrop-filter: var(--glass-blur);
      text-align: left;
      animation: slideDown 0.4s ease-out;
    }

    [dir="rtl"] .info-content-card {
      text-align: right;
    }

    .info-title {
      font-size: 22px;
      font-weight: 800;
      margin-bottom: 24px;
      text-align: center;
      color: var(--primary-300);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
      text-align: center;
      margin-bottom: 24px;
    }

    .stat-card-mini {
      padding: 16px;
      background: rgba(255, 255, 255, 0.02);
      border-radius: var(--border-radius);
      border: 1px solid var(--border-color);
      box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.05);
    }

    .stat-card-mini .stat-value {
      font-size: 28px;
      font-weight: 800;
      color: var(--primary-400);
    }

    .stat-card-mini .stat-label {
      font-size: 13px;
      color: var(--text-secondary);
      margin-top: 4px;
    }

    .section-divider {
      height: 1px;
      background: var(--border-color);
      margin: 24px 0;
    }

    .info-group {
      margin-bottom: 24px;
    }

    .info-group h4 {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 12px;
    }

    .track-cards-list {
      display: grid;
      gap: 12px;
    }

    .track-info-item {
      padding: 16px;
      background: rgba(255, 255, 255, 0.01);
      border-radius: var(--border-radius-sm);
      border: 1px solid var(--border-color);
      border-left-width: 4px;
      transition: all var(--transition-fast);
    }

    .track-info-item:hover {
      background: rgba(99, 102, 241, 0.03);
      transform: translateX(4px);
    }

    [dir="rtl"] .track-info-item {
      border-left-width: 1px;
      border-right-width: 4px;
    }

    [dir="rtl"] .track-info-item:hover {
      transform: translateX(-4px);
    }

    .track-name {
      font-weight: 600;
      font-size: 14px;
      color: var(--text-primary);
    }

    .track-desc {
      font-size: 13px;
      color: var(--text-secondary);
      margin-top: 4px;
      line-height: 1.5;
    }

    .track-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }

    .courses-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .course-pill {
      font-size: 12px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 20px;
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary-300);
      border: 1px solid rgba(99, 102, 241, 0.2);
      transition: all var(--transition-fast);
    }

    .course-pill:hover {
      background: rgba(99, 102, 241, 0.2);
      transform: translateY(-1px);
    }

    /* CTA */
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
      color: white;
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

    /* FOOTER */
    .landing-footer {
      text-align: center;
      padding: 24px;
      color: var(--text-muted);
      font-size: 13px;
      border-top: 1px solid var(--border-color);
    }

    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class LandingComponent implements OnInit {
  theme = inject(ThemeService);
  lang = inject(LanguageService);
  auth = inject(AuthService);
  private api = inject(ApiService);

  showInfo = signal(false);
  loadingInfo = signal(false);
  tracks = signal<Track[]>([]);
  courses = signal<Course[]>([]);

  private dataLoaded = false;

  private readonly trackColors = [
    'var(--primary-500)',
    'var(--accent-500)',
    'var(--warning-500)',
    'var(--info-500)',
    'var(--danger-500)',
    '#a855f7',
    '#ec4899',
    '#14b8a6'
  ];

  ngOnInit(): void {}

  toggleInfo(): void {
    this.showInfo.set(!this.showInfo());
    if (this.showInfo() && !this.dataLoaded) {
      this.loadGuestData();
    }
  }

  getTrackColor(index: number): string {
    return this.trackColors[index % this.trackColors.length];
  }

  private loadGuestData(): void {
    this.loadingInfo.set(true);
    this.dataLoaded = true;

    // Load tracks
    this.api.getTracks({ pageNumber: 1, pageSize: 50 }).subscribe({
      next: (res) => {
        this.tracks.set(res.items.filter(t => t.isActive));
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
    });

    // Load courses
    this.api.getCourses({ pageNumber: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.courses.set(res.items.filter(c => c.isActive));
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
    });
  }

  private loadCount = 0;
  private checkLoadingComplete(): void {
    this.loadCount++;
    if (this.loadCount >= 2) {
      this.loadingInfo.set(false);
    }
  }
}
