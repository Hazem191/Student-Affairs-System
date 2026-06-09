using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace StudentAffairs.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Tracks",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    NameAr = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tracks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FullName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Courses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    NameAr = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    MaxGrade = table.Column<int>(type: "int", nullable: false),
                    TrackId = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Courses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Courses_Tracks_TrackId",
                        column: x => x.TrackId,
                        principalTable: "Tracks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Students",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FullName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    FullNameAr = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Address = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    TrackId = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EnrollmentDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Students", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Students_Tracks_TrackId",
                        column: x => x.TrackId,
                        principalTable: "Tracks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Notifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    TitleAr = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Message = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    MessageAr = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsRead = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Notifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Notifications_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Attendances",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StudentId = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    Date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    RecordedById = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Attendances", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Attendances_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Attendances_Students_StudentId",
                        column: x => x.StudentId,
                        principalTable: "Students",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Attendances_Users_RecordedById",
                        column: x => x.RecordedById,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Grades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StudentId = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    Score = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    MaxScore = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    GradeType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    RecordedById = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Grades", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Grades_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Grades_Students_StudentId",
                        column: x => x.StudentId,
                        principalTable: "Students",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Grades_Users_RecordedById",
                        column: x => x.RecordedById,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "StudentCourses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StudentId = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    EnrolledAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StudentCourses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StudentCourses_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_StudentCourses_Students_StudentId",
                        column: x => x.StudentId,
                        principalTable: "Students",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Tracks",
                columns: new[] { "Id", "CreatedAt", "Description", "IsActive", "Name", "NameAr" },
                values: new object[,]
                {
                    { 1, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Full Stack development with .NET and Angular", true, "Full Stack .NET", "مسار دوت نت المتكامل" },
                    { 2, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Full Stack development with Python and React", true, "Full Stack Python", "مسار بايثون المتكامل" },
                    { 3, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Mobile app development with Flutter and React Native", true, "Mobile Development", "تطوير تطبيقات الموبايل" },
                    { 4, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Data Science and Machine Learning", true, "Data Science", "علم البيانات" }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "CreatedAt", "Email", "FullName", "IsActive", "PasswordHash", "Role", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@studentaffairs.com", "System Administrator", true, "$2a$11$X4/DOXrQKDCKcjnfThYg1uBadhJ24R6lz7rwzuinPKNObCj38UKHC", "Admin", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ahmed@studentaffairs.com", "Ahmed Hassan", true, "$2a$11$.6y6uf2bf8uTFMOwcAnOGO.2QbcdUEkz.GDuSNVbdF3OJf5iDDsqi", "Employee", new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "Courses",
                columns: new[] { "Id", "CreatedAt", "Description", "IsActive", "MaxGrade", "Name", "NameAr", "TrackId" },
                values: new object[,]
                {
                    { 1, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Introduction to C# programming language", true, 100, "C# Fundamentals", "أساسيات سي شارب", 1 },
                    { 2, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Building web APIs with ASP.NET Core", true, 100, "ASP.NET Core", "إطار عمل ASP.NET Core", 1 },
                    { 3, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Frontend development with Angular", true, 100, "Angular", "أنجولار", 1 },
                    { 4, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Database management with SQL Server", true, 100, "SQL Server", "إس كيو إل سيرفر", 1 },
                    { 5, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Introduction to Python programming", true, 100, "Python Basics", "أساسيات بايثون", 2 },
                    { 6, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Web development with Django", true, 100, "Django Framework", "إطار عمل جانغو", 2 },
                    { 7, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Frontend development with React", true, 100, "React.js", "رياكت", 2 },
                    { 8, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cross-platform mobile development", true, 100, "Flutter Development", "تطوير فلاتر", 3 }
                });

            migrationBuilder.InsertData(
                table: "Students",
                columns: new[] { "Id", "Address", "CreatedAt", "Email", "EnrollmentDate", "FullName", "FullNameAr", "ImageUrl", "Phone", "Status", "TrackId", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, "Cairo, Egypt", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "mohamed.ali@student.com", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Mohamed Ali", "محمد علي", "", "01012345678", "Active", 1, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2, "Alexandria, Egypt", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "sara.ahmed@student.com", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Sara Ahmed", "سارة أحمد", "", "01098765432", "Active", 1, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 3, "Giza, Egypt", new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), "omar.khaled@student.com", new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Omar Khaled", "عمر خالد", "", "01155566677", "Active", 1, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 4, "Mansoura, Egypt", new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), "fatma.hassan@student.com", new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Fatma Hassan", "فاطمة حسن", "", "01233344455", "Active", 2, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 5, "Tanta, Egypt", new DateTime(2024, 2, 15, 0, 0, 0, 0, DateTimeKind.Utc), "youssef.ibrahim@student.com", new DateTime(2024, 2, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Youssef Ibrahim", "يوسف إبراهيم", "", "01011122233", "Active", 2, new DateTime(2024, 2, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 6, "Aswan, Egypt", new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc), "nour.eldin@student.com", new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Nour El-Din", "نور الدين", "", "01566677788", "Active", 3, new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 7, "Luxor, Egypt", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "layla.mostafa@student.com", new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Layla Mostafa", "ليلى مصطفى", "", "01288899900", "Inactive", 3, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 8, "Suez, Egypt", new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc), "hassan.mahmoud@student.com", new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hassan Mahmoud", "حسن محمود", "", "01144455566", "Active", 4, new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "Attendances",
                columns: new[] { "Id", "CourseId", "CreatedAt", "Date", "Notes", "RecordedById", "Status", "StudentId" },
                values: new object[,]
                {
                    { 1, 1, new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 1 },
                    { 2, 1, new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 3, 1, new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 3, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 4, 1, new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 1 },
                    { 5, 1, new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 6, 1, new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 4, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 7, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 1 },
                    { 8, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 9, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 10, 1, new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 1 },
                    { 11, 1, new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 12, 1, new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 6, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 13, 1, new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 1 },
                    { 14, 1, new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 15, 1, new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 7, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 16, 1, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 1 },
                    { 17, 1, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 18, 1, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 19, 1, new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Absent", 1 },
                    { 20, 1, new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 21, 1, new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 11, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 22, 1, new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 1 },
                    { 23, 1, new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 24, 1, new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 12, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 3 },
                    { 25, 1, new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Absent", 1 },
                    { 26, 1, new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 27, 1, new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 13, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 28, 1, new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 1 },
                    { 29, 1, new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 30, 1, new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 14, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Absent", 3 },
                    { 31, 1, new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 1 },
                    { 32, 1, new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 33, 1, new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 17, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 34, 1, new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 1 },
                    { 35, 1, new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 36, 1, new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 18, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 37, 1, new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Absent", 1 },
                    { 38, 1, new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 2 },
                    { 39, 1, new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 19, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 },
                    { 40, 1, new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Absent", 1 },
                    { 41, 1, new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Late", 2 },
                    { 42, 1, new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), "", 2, "Present", 3 }
                });

            migrationBuilder.InsertData(
                table: "Grades",
                columns: new[] { "Id", "CourseId", "CreatedAt", "GradeType", "MaxScore", "Notes", "RecordedById", "Score", "StudentId", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "Quiz", 100m, "", 2, 85m, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2, 1, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Midterm", 100m, "", 2, 78m, 1, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 3, 2, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "Assignment", 100m, "", 2, 92m, 1, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 4, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "Quiz", 100m, "", 2, 70m, 2, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 5, 1, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Midterm", 100m, "", 2, 65m, 2, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 6, 1, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "Quiz", 100m, "", 2, 45m, 3, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 7, 4, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Midterm", 100m, "", 2, 55m, 3, new DateTime(2024, 3, 15, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 8, 5, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "Quiz", 100m, "", 2, 88m, 4, new DateTime(2024, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 9, 5, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "Assignment", 100m, "", 2, 72m, 5, new DateTime(2024, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 10, 8, new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc), "Project", 100m, "", 2, 90m, 6, new DateTime(2024, 3, 20, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "StudentCourses",
                columns: new[] { "Id", "CourseId", "EnrolledAt", "StudentId" },
                values: new object[,]
                {
                    { 1, 1, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), 1 },
                    { 2, 2, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), 1 },
                    { 3, 3, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), 1 },
                    { 4, 1, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), 2 },
                    { 5, 2, new DateTime(2024, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), 2 },
                    { 6, 1, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), 3 },
                    { 7, 4, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), 3 },
                    { 8, 5, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), 4 },
                    { 9, 6, new DateTime(2024, 2, 1, 0, 0, 0, 0, DateTimeKind.Utc), 4 },
                    { 10, 5, new DateTime(2024, 2, 15, 0, 0, 0, 0, DateTimeKind.Utc), 5 },
                    { 11, 7, new DateTime(2024, 2, 15, 0, 0, 0, 0, DateTimeKind.Utc), 5 },
                    { 12, 8, new DateTime(2024, 3, 1, 0, 0, 0, 0, DateTimeKind.Utc), 6 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Attendances_CourseId",
                table: "Attendances",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_Attendances_RecordedById",
                table: "Attendances",
                column: "RecordedById");

            migrationBuilder.CreateIndex(
                name: "IX_Attendances_StudentId_CourseId_Date",
                table: "Attendances",
                columns: new[] { "StudentId", "CourseId", "Date" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Courses_TrackId",
                table: "Courses",
                column: "TrackId");

            migrationBuilder.CreateIndex(
                name: "IX_Grades_CourseId",
                table: "Grades",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_Grades_RecordedById",
                table: "Grades",
                column: "RecordedById");

            migrationBuilder.CreateIndex(
                name: "IX_Grades_StudentId",
                table: "Grades",
                column: "StudentId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_UserId",
                table: "Notifications",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentCourses_CourseId",
                table: "StudentCourses",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentCourses_StudentId_CourseId",
                table: "StudentCourses",
                columns: new[] { "StudentId", "CourseId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Students_Email",
                table: "Students",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Students_TrackId",
                table: "Students",
                column: "TrackId");

            migrationBuilder.CreateIndex(
                name: "IX_Tracks_Name",
                table: "Tracks",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Attendances");

            migrationBuilder.DropTable(
                name: "Grades");

            migrationBuilder.DropTable(
                name: "Notifications");

            migrationBuilder.DropTable(
                name: "StudentCourses");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Courses");

            migrationBuilder.DropTable(
                name: "Students");

            migrationBuilder.DropTable(
                name: "Tracks");
        }
    }
}
