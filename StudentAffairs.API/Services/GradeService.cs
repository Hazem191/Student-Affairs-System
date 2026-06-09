using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class GradeService : IGradeService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GradeService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<GradeDto>> GetAllAsync(PaginationParams p, int? studentId = null, int? courseId = null)
        {
            var query = _context.Grades
                .Include(g => g.Student)
                .Include(g => g.Course)
                .Include(g => g.RecordedBy)
                .AsQueryable();

            if (studentId.HasValue) query = query.Where(g => g.StudentId == studentId.Value);
            if (courseId.HasValue) query = query.Where(g => g.CourseId == courseId.Value);

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(g => g.Student.FullName.ToLower().Contains(search) || g.Course.Name.ToLower().Contains(search));
            }

            query = p.SortBy?.ToLower() switch
            {
                "score" => p.SortDescending ? query.OrderByDescending(g => g.Score) : query.OrderBy(g => g.Score),
                "student" => p.SortDescending ? query.OrderByDescending(g => g.Student.FullName) : query.OrderBy(g => g.Student.FullName),
                _ => query.OrderByDescending(g => g.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<GradeDto>
            {
                Items = items.Select(g => _mapper.Map<GradeDto>(g)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<GradeDto>> CreateAsync(CreateGradeDto dto, int recordedById)
        {
            if (!await _context.Students.AnyAsync(s => s.Id == dto.StudentId))
                return ApiResponse<GradeDto>.ErrorResponse("Student not found");

            if (!await _context.Courses.AnyAsync(c => c.Id == dto.CourseId))
                return ApiResponse<GradeDto>.ErrorResponse("Course not found");

            if (dto.Score > dto.MaxScore)
                return ApiResponse<GradeDto>.ErrorResponse("Score cannot be greater than max score");

            if (!Enum.TryParse<GradeType>(dto.GradeType, true, out var gradeType))
                return ApiResponse<GradeDto>.ErrorResponse("Invalid grade type");

            var grade = new Grade
            {
                StudentId = dto.StudentId,
                CourseId = dto.CourseId,
                Score = dto.Score,
                MaxScore = dto.MaxScore,
                GradeType = gradeType,
                Notes = dto.Notes,
                RecordedById = recordedById,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Grades.Add(grade);
            await _context.SaveChangesAsync();

            await _context.Entry(grade).Reference(g => g.Student).LoadAsync();
            await _context.Entry(grade).Reference(g => g.Course).LoadAsync();
            await _context.Entry(grade).Reference(g => g.RecordedBy).LoadAsync();

            return ApiResponse<GradeDto>.SuccessResponse(_mapper.Map<GradeDto>(grade), "Grade recorded successfully");
        }

        public async Task<ApiResponse<GradeDto>> UpdateAsync(int id, UpdateGradeDto dto)
        {
            var grade = await _context.Grades
                .Include(g => g.Student).Include(g => g.Course).Include(g => g.RecordedBy)
                .FirstOrDefaultAsync(g => g.Id == id);

            if (grade == null)
                return ApiResponse<GradeDto>.ErrorResponse("Grade not found");

            if (dto.Score > dto.MaxScore)
                return ApiResponse<GradeDto>.ErrorResponse("Score cannot be greater than max score");

            grade.Score = dto.Score;
            grade.MaxScore = dto.MaxScore;
            grade.Notes = dto.Notes;
            grade.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return ApiResponse<GradeDto>.SuccessResponse(_mapper.Map<GradeDto>(grade), "Grade updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteAsync(int id)
        {
            var grade = await _context.Grades.FindAsync(id);
            if (grade == null)
                return ApiResponse<bool>.ErrorResponse("Grade not found");

            _context.Grades.Remove(grade);
            await _context.SaveChangesAsync();
            return ApiResponse<bool>.SuccessResponse(true, "Grade deleted successfully");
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
                .Select(g => new
                {
                    g.Key.FullName,
                    CourseName = g.Key.Name,
                    Grades = g.OrderBy(x => x.CreatedAt).ToList()
                })
                .ToListAsync();

            var reports = grouped.Select(g =>
            {
                var scores = g.Grades.Select(x => x.MaxScore > 0 ? x.Score / x.MaxScore * 100 : 0).ToList();
                var trend = "Stable";
                if (scores.Count >= 2)
                {
                    var firstHalf = scores.Take(scores.Count / 2).Average();
                    var secondHalf = scores.Skip(scores.Count / 2).Average();
                    trend = secondHalf > firstHalf + 5 ? "Improving" : secondHalf < firstHalf - 5 ? "Declining" : "Stable";
                }

                return new GradeReportDto
                {
                    StudentName = g.FullName,
                    CourseName = g.CourseName,
                    AverageScore = g.Grades.Any() ? Math.Round(g.Grades.Average(x => x.Score), 2) : 0,
                    HighestScore = g.Grades.Any() ? g.Grades.Max(x => x.Score) : 0,
                    LowestScore = g.Grades.Any() ? g.Grades.Min(x => x.Score) : 0,
                    Trend = trend,
                    GradeHistory = g.Grades.Select(x => new GradeDto
                    {
                        Id = x.Id,
                        Score = x.Score,
                        MaxScore = x.MaxScore,
                        Percentage = x.MaxScore > 0 ? (double)(x.Score / x.MaxScore * 100) : 0,
                        GradeType = x.GradeType.ToString(),
                        CreatedAt = x.CreatedAt
                    }).ToList()
                };
            }).ToList();

            return ApiResponse<List<GradeReportDto>>.SuccessResponse(reports);
        }
    }
}
