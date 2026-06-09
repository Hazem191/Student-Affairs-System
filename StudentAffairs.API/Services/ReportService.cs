using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class ReportService : IReportService
    {
        private readonly AppDbContext _context;

        public ReportService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<List<AttendanceReportDto>>> GetAttendanceReportAsync(int? studentId = null, int? courseId = null)
        {
            var query = _context.Attendances
                .Include(a => a.Student)
                .Include(a => a.Course)
                .AsQueryable();

            if (studentId.HasValue) query = query.Where(a => a.StudentId == studentId.Value);
            if (courseId.HasValue) query = query.Where(a => a.CourseId == courseId.Value);

            var grouped = await query
                .GroupBy(a => new { a.StudentId, a.Student.FullName, a.CourseId, a.Course.Name })
                .Select(g => new AttendanceReportDto
                {
                    StudentName = g.Key.FullName,
                    CourseName = g.Key.Name,
                    TotalDays = g.Count(),
                    PresentDays = g.Count(a => a.Status == AttendanceStatus.Present),
                    AbsentDays = g.Count(a => a.Status == AttendanceStatus.Absent),
                    LateDays = g.Count(a => a.Status == AttendanceStatus.Late),
                    AttendanceRate = g.Count() > 0
                        ? Math.Round((double)(g.Count(a => a.Status == AttendanceStatus.Present) + g.Count(a => a.Status == AttendanceStatus.Late)) / g.Count() * 100, 1)
                        : 0
                })
                .OrderBy(r => r.AttendanceRate)
                .ToListAsync();

            return ApiResponse<List<AttendanceReportDto>>.SuccessResponse(grouped);
        }

        public async Task<ApiResponse<List<GradeReportDto>>> GetGradeReportAsync(int? studentId = null, int? courseId = null)
        {
            var query = _context.Grades
                .Include(g => g.Student)
                .Include(g => g.Course)
                .AsQueryable();

            if (studentId.HasValue) query = query.Where(g => g.StudentId == studentId.Value);
            if (courseId.HasValue) query = query.Where(g => g.CourseId == courseId.Value);

            var grouped = await query
                .GroupBy(g => new { g.StudentId, g.Student.FullName, g.CourseId, g.Course.Name })
                .Select(g => new GradeReportDto
                {
                    StudentName = g.Key.FullName,
                    CourseName = g.Key.Name,
                    AverageScore = g.Any() ? Math.Round(g.Average(x => x.Score), 2) : 0,
                    HighestScore = g.Any() ? g.Max(x => x.Score) : 0,
                    LowestScore = g.Any() ? g.Min(x => x.Score) : 0,
                    Trend = "Stable"
                })
                .OrderBy(r => r.AverageScore)
                .ToListAsync();

            return ApiResponse<List<GradeReportDto>>.SuccessResponse(grouped);
        }

        public async Task<ApiResponse<List<AtRiskStudentDto>>> GetAtRiskStudentsAsync()
        {
            var students = await _context.Students
                .Include(s => s.Track)
                .Include(s => s.Attendances)
                .Include(s => s.Grades)
                .Where(s => s.Status == StudentStatus.Active)
                .ToListAsync();

            var atRisk = students
                .Select(s =>
                {
                    var totalAttendance = s.Attendances.Count;
                    var presentCount = s.Attendances.Count(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late);
                    var attendanceRate = totalAttendance > 0 ? Math.Round((double)presentCount / totalAttendance * 100, 1) : 100;
                    var avgGrade = s.Grades.Any() ? Math.Round((double)s.Grades.Average(g => g.MaxScore > 0 ? (double)(g.Score / g.MaxScore * 100) : 0), 1) : 100;

                    var reasons = new List<string>();
                    if (attendanceRate < 75) reasons.Add($"Low attendance: {attendanceRate}%");
                    if (avgGrade < 60) reasons.Add($"Low grades: {avgGrade}%");

                    return new AtRiskStudentDto
                    {
                        StudentId = s.Id,
                        StudentName = s.FullName,
                        TrackName = s.Track.Name,
                        AttendanceRate = attendanceRate,
                        AverageGrade = avgGrade,
                        RiskReasons = reasons
                    };
                })
                .Where(s => s.RiskReasons.Any())
                .OrderBy(s => s.AverageGrade)
                .ToList();

            return ApiResponse<List<AtRiskStudentDto>>.SuccessResponse(atRisk);
        }

        public async Task<ApiResponse<DashboardDto>> GetDashboardAsync()
        {
            var totalStudents = await _context.Students.CountAsync();
            var activeStudents = await _context.Students.CountAsync(s => s.Status == StudentStatus.Active);
            var totalCourses = await _context.Courses.CountAsync();
            var totalTracks = await _context.Tracks.CountAsync();

            // Calculate at-risk
            var atRiskResult = await GetAtRiskStudentsAsync();
            var atRiskStudents = atRiskResult.Data?.Count ?? 0;

            // Overall attendance rate
            var totalAttendance = await _context.Attendances.CountAsync();
            var presentCount = await _context.Attendances.CountAsync(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late);
            var overallAttendanceRate = totalAttendance > 0 ? Math.Round((double)presentCount / totalAttendance * 100, 1) : 0;

            // Overall average grade
            var grades = await _context.Grades.ToListAsync();
            var overallAvgGrade = grades.Any() ? Math.Round(grades.Average(g => g.MaxScore > 0 ? (double)(g.Score / g.MaxScore * 100) : 0), 1) : 0;

            // Attendance by day of week
            var attendanceList = await _context.Attendances.ToListAsync();
            var attendanceByDay = attendanceList
                .GroupBy(a => a.Date.DayOfWeek)
                .Select(g => new { Day = g.Key.ToString(), Count = g.Count() })
                .ToDictionary(x => x.Day, x => x.Count);

            // Grades by track
            var gradesList = await _context.Grades
                .Include(g => g.Student).ThenInclude(s => s.Track)
                .ToListAsync();
            var gradesByTrack = gradesList
                .GroupBy(g => g.Student.Track.Name)
                .Select(g => new { Track = g.Key, Avg = g.Average(x => x.MaxScore > 0 ? (double)(x.Score / x.MaxScore * 100) : 0) })
                .ToDictionary(x => x.Track, x => Math.Round(x.Avg, 1));

            var dashboard = new DashboardDto
            {
                TotalStudents = totalStudents,
                ActiveStudents = activeStudents,
                TotalCourses = totalCourses,
                TotalTracks = totalTracks,
                AtRiskStudents = atRiskStudents,
                OverallAttendanceRate = overallAttendanceRate,
                OverallAverageGrade = overallAvgGrade,
                TopAtRiskStudents = atRiskResult.Data?.Take(5).ToList() ?? new(),
                AttendanceByDay = attendanceByDay,
                GradesByTrack = gradesByTrack
            };

            return ApiResponse<DashboardDto>.SuccessResponse(dashboard);
        }
    }
}
