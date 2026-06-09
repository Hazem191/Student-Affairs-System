using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;

namespace StudentAffairs.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<Track> Tracks => Set<Track>();
        public DbSet<Course> Courses => Set<Course>();
        public DbSet<Student> Students => Set<Student>();
        public DbSet<StudentCourse> StudentCourses => Set<StudentCourse>();
        public DbSet<Attendance> Attendances => Set<Attendance>();
        public DbSet<Grade> Grades => Set<Grade>();
        public DbSet<Notification> Notifications => Set<Notification>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Role).HasConversion<string>();
            });

            // Track
            modelBuilder.Entity<Track>(entity =>
            {
                entity.HasIndex(t => t.Name).IsUnique();
            });

            // Course
            modelBuilder.Entity<Course>(entity =>
            {
                entity.HasOne(c => c.Track)
                    .WithMany(t => t.Courses)
                    .HasForeignKey(c => c.TrackId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Student
            modelBuilder.Entity<Student>(entity =>
            {
                entity.HasIndex(s => s.Email).IsUnique();
                entity.Property(s => s.Status).HasConversion<string>();

                entity.HasOne(s => s.Track)
                    .WithMany(t => t.Students)
                    .HasForeignKey(s => s.TrackId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // StudentCourse
            modelBuilder.Entity<StudentCourse>(entity =>
            {
                entity.HasIndex(sc => new { sc.StudentId, sc.CourseId }).IsUnique();

                entity.HasOne(sc => sc.Student)
                    .WithMany(s => s.StudentCourses)
                    .HasForeignKey(sc => sc.StudentId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(sc => sc.Course)
                    .WithMany(c => c.StudentCourses)
                    .HasForeignKey(sc => sc.CourseId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Attendance
            modelBuilder.Entity<Attendance>(entity =>
            {
                entity.Property(a => a.Status).HasConversion<string>();

                entity.HasIndex(a => new { a.StudentId, a.CourseId, a.Date }).IsUnique();

                entity.HasOne(a => a.Student)
                    .WithMany(s => s.Attendances)
                    .HasForeignKey(a => a.StudentId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(a => a.Course)
                    .WithMany(c => c.Attendances)
                    .HasForeignKey(a => a.CourseId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(a => a.RecordedBy)
                    .WithMany(u => u.RecordedAttendances)
                    .HasForeignKey(a => a.RecordedById)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Grade
            modelBuilder.Entity<Grade>(entity =>
            {
                entity.Property(g => g.GradeType).HasConversion<string>();
                entity.Property(g => g.Score).HasColumnType("decimal(10,2)");
                entity.Property(g => g.MaxScore).HasColumnType("decimal(10,2)");

                entity.HasOne(g => g.Student)
                    .WithMany(s => s.Grades)
                    .HasForeignKey(g => g.StudentId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(g => g.Course)
                    .WithMany(c => c.Grades)
                    .HasForeignKey(g => g.CourseId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(g => g.RecordedBy)
                    .WithMany(u => u.RecordedGrades)
                    .HasForeignKey(g => g.RecordedById)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Notification
            modelBuilder.Entity<Notification>(entity =>
            {
                entity.Property(n => n.Type).HasConversion<string>();

                entity.HasOne(n => n.User)
                    .WithMany(u => u.Notifications)
                    .HasForeignKey(n => n.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Seed Data
            SeedData(modelBuilder);
        }

        private static void SeedData(ModelBuilder modelBuilder)
        {
            // Seed Admin User (password: Admin@123)
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    FullName = "System Administrator",
                    Email = "admin@studentaffairs.com",
                    PasswordHash = "$2a$11$nhwHdMjmOjDOnyFAQwflpeDT5azVHda4f3tIhFdUIyWOtMvNgifwe",
                    Role = UserRole.Admin,
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                },
                new User
                {
                    Id = 2,
                    FullName = "Ahmed Hassan",
                    Email = "ahmed@studentaffairs.com",
                    PasswordHash = "$2a$11$N3yOGVXo2QHFfLbNlhv1POqgOY/fV.nVUwqJzzwZtl02ovG7qNg/m",
                    Role = UserRole.Employee,
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
                }
            );

            // Seed Tracks
            modelBuilder.Entity<Track>().HasData(
                new Track { Id = 1, Name = "Full Stack .NET", NameAr = "مسار دوت نت المتكامل", Description = "Full Stack development with .NET and Angular", IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Track { Id = 2, Name = "Full Stack Python", NameAr = "مسار بايثون المتكامل", Description = "Full Stack development with Python and React", IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Track { Id = 3, Name = "Mobile Development", NameAr = "تطوير تطبيقات الموبايل", Description = "Mobile app development with Flutter and React Native", IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Track { Id = 4, Name = "Data Science", NameAr = "علم البيانات", Description = "Data Science and Machine Learning", IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed Courses
            modelBuilder.Entity<Course>().HasData(
                new Course { Id = 1, Name = "C# Fundamentals", NameAr = "أساسيات سي شارب", Description = "Introduction to C# programming language", MaxGrade = 100, TrackId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 2, Name = "ASP.NET Core", NameAr = "إطار عمل ASP.NET Core", Description = "Building web APIs with ASP.NET Core", MaxGrade = 100, TrackId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 3, Name = "Angular", NameAr = "أنجولار", Description = "Frontend development with Angular", MaxGrade = 100, TrackId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 4, Name = "SQL Server", NameAr = "إس كيو إل سيرفر", Description = "Database management with SQL Server", MaxGrade = 100, TrackId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 5, Name = "Python Basics", NameAr = "أساسيات بايثون", Description = "Introduction to Python programming", MaxGrade = 100, TrackId = 2, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 6, Name = "Django Framework", NameAr = "إطار عمل جانغو", Description = "Web development with Django", MaxGrade = 100, TrackId = 2, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 7, Name = "React.js", NameAr = "رياكت", Description = "Frontend development with React", MaxGrade = 100, TrackId = 2, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Course { Id = 8, Name = "Flutter Development", NameAr = "تطوير فلاتر", Description = "Cross-platform mobile development", MaxGrade = 100, TrackId = 3, IsActive = true, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed Students
            modelBuilder.Entity<Student>().HasData(
                new Student { Id = 1, FullName = "Mohamed Ali", FullNameAr = "محمد علي", Email = "mohamed.ali@student.com", Phone = "01012345678", Address = "Cairo, Egypt", TrackId = 1, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 2, FullName = "Sara Ahmed", FullNameAr = "سارة أحمد", Email = "sara.ahmed@student.com", Phone = "01098765432", Address = "Alexandria, Egypt", TrackId = 1, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 3, FullName = "Omar Khaled", FullNameAr = "عمر خالد", Email = "omar.khaled@student.com", Phone = "01155566677", Address = "Giza, Egypt", TrackId = 1, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 4, FullName = "Fatma Hassan", FullNameAr = "فاطمة حسن", Email = "fatma.hassan@student.com", Phone = "01233344455", Address = "Mansoura, Egypt", TrackId = 2, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 5, FullName = "Youssef Ibrahim", FullNameAr = "يوسف إبراهيم", Email = "youssef.ibrahim@student.com", Phone = "01011122233", Address = "Tanta, Egypt", TrackId = 2, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 2, 15, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 2, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 2, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 6, FullName = "Nour El-Din", FullNameAr = "نور الدين", Email = "nour.eldin@student.com", Phone = "01566677788", Address = "Aswan, Egypt", TrackId = 3, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 7, FullName = "Layla Mostafa", FullNameAr = "ليلى مصطفى", Email = "layla.mostafa@student.com", Phone = "01288899900", Address = "Luxor, Egypt", TrackId = 3, Status = StudentStatus.Inactive, EnrollmentDate = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Student { Id = 8, FullName = "Hassan Mahmoud", FullNameAr = "حسن محمود", Email = "hassan.mahmoud@student.com", Phone = "01144455566", Address = "Suez, Egypt", TrackId = 4, Status = StudentStatus.Active, EnrollmentDate = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc), CreatedAt = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed Student-Course assignments
            modelBuilder.Entity<StudentCourse>().HasData(
                new StudentCourse { Id = 1, StudentId = 1, CourseId = 1, EnrolledAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 2, StudentId = 1, CourseId = 2, EnrolledAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 3, StudentId = 1, CourseId = 3, EnrolledAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 4, StudentId = 2, CourseId = 1, EnrolledAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 5, StudentId = 2, CourseId = 2, EnrolledAt = new DateTime(2024, 1, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 6, StudentId = 3, CourseId = 1, EnrolledAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 7, StudentId = 3, CourseId = 4, EnrolledAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 8, StudentId = 4, CourseId = 5, EnrolledAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 9, StudentId = 4, CourseId = 6, EnrolledAt = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 10, StudentId = 5, CourseId = 5, EnrolledAt = new DateTime(2024, 2, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 11, StudentId = 5, CourseId = 7, EnrolledAt = new DateTime(2024, 2, 15, 0, 0, 0, DateTimeKind.Utc) },
                new StudentCourse { Id = 12, StudentId = 6, CourseId = 8, EnrolledAt = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc) }
            );

            // Seed some Attendance records
            var attendanceData = new List<Attendance>();
            int attendanceId = 1;
            var random = new Random(42);
            var statuses = new[] { AttendanceStatus.Present, AttendanceStatus.Present, AttendanceStatus.Present, AttendanceStatus.Late, AttendanceStatus.Absent };

            for (int day = 0; day < 20; day++)
            {
                var date = new DateTime(2024, 3, 1, 0, 0, 0, DateTimeKind.Utc).AddDays(day);
                if (date.DayOfWeek == DayOfWeek.Friday || date.DayOfWeek == DayOfWeek.Saturday) continue;

                // Students 1,2,3 in Course 1
                foreach (var studentId in new[] { 1, 2, 3 })
                {
                    attendanceData.Add(new Attendance
                    {
                        Id = attendanceId++,
                        StudentId = studentId,
                        CourseId = 1,
                        Date = date,
                        Status = statuses[random.Next(statuses.Length)],
                        RecordedById = 2,
                        CreatedAt = date
                    });
                }
            }

            modelBuilder.Entity<Attendance>().HasData(attendanceData.ToArray());

            // Seed some Grades
            modelBuilder.Entity<Grade>().HasData(
                new Grade { Id = 1, StudentId = 1, CourseId = 1, Score = 85, MaxScore = 100, GradeType = GradeType.Quiz, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 2, StudentId = 1, CourseId = 1, Score = 78, MaxScore = 100, GradeType = GradeType.Midterm, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 3, StudentId = 1, CourseId = 2, Score = 92, MaxScore = 100, GradeType = GradeType.Assignment, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 10, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 10, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 4, StudentId = 2, CourseId = 1, Score = 70, MaxScore = 100, GradeType = GradeType.Quiz, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 5, StudentId = 2, CourseId = 1, Score = 65, MaxScore = 100, GradeType = GradeType.Midterm, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 6, StudentId = 3, CourseId = 1, Score = 45, MaxScore = 100, GradeType = GradeType.Quiz, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 7, StudentId = 3, CourseId = 4, Score = 55, MaxScore = 100, GradeType = GradeType.Midterm, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 8, StudentId = 4, CourseId = 5, Score = 88, MaxScore = 100, GradeType = GradeType.Quiz, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 5, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 9, StudentId = 5, CourseId = 5, Score = 72, MaxScore = 100, GradeType = GradeType.Assignment, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 10, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 10, 0, 0, 0, DateTimeKind.Utc) },
                new Grade { Id = 10, StudentId = 6, CourseId = 8, Score = 90, MaxScore = 100, GradeType = GradeType.Project, RecordedById = 2, CreatedAt = new DateTime(2024, 3, 20, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2024, 3, 20, 0, 0, 0, DateTimeKind.Utc) }
            );
        }
    }
}
