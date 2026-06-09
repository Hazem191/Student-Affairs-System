using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class AttendanceService : IAttendanceService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public AttendanceService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<AttendanceDto>> GetAllAsync(PaginationParams p, int? studentId = null, int? courseId = null, DateTime? date = null)
        {
            var query = _context.Attendances
                .Include(a => a.Student)
                .Include(a => a.Course)
                .Include(a => a.RecordedBy)
                .AsQueryable();

            if (studentId.HasValue) query = query.Where(a => a.StudentId == studentId.Value);
            if (courseId.HasValue) query = query.Where(a => a.CourseId == courseId.Value);
            if (date.HasValue) query = query.Where(a => a.Date.Date == date.Value.Date);

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(a => a.Student.FullName.ToLower().Contains(search) || a.Course.Name.ToLower().Contains(search));
            }

            query = query.OrderByDescending(a => a.Date).ThenBy(a => a.Student.FullName);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<AttendanceDto>
            {
                Items = items.Select(a => _mapper.Map<AttendanceDto>(a)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<AttendanceDto>> CreateAsync(CreateAttendanceDto dto, int recordedById)
        {
            if (!await _context.Students.AnyAsync(s => s.Id == dto.StudentId))
                return ApiResponse<AttendanceDto>.ErrorResponse("Student not found");

            if (!await _context.Courses.AnyAsync(c => c.Id == dto.CourseId))
                return ApiResponse<AttendanceDto>.ErrorResponse("Course not found");

            if (!Enum.TryParse<AttendanceStatus>(dto.Status, true, out var status))
                return ApiResponse<AttendanceDto>.ErrorResponse("Invalid attendance status. Use: Present, Absent, or Late");

            // Check duplicate
            if (await _context.Attendances.AnyAsync(a => a.StudentId == dto.StudentId && a.CourseId == dto.CourseId && a.Date.Date == dto.Date.Date))
                return ApiResponse<AttendanceDto>.ErrorResponse("Attendance already recorded for this student on this date");

            var attendance = new Attendance
            {
                StudentId = dto.StudentId,
                CourseId = dto.CourseId,
                Date = dto.Date,
                Status = status,
                Notes = dto.Notes,
                RecordedById = recordedById,
                CreatedAt = DateTime.UtcNow
            };

            _context.Attendances.Add(attendance);
            await _context.SaveChangesAsync();

            await _context.Entry(attendance).Reference(a => a.Student).LoadAsync();
            await _context.Entry(attendance).Reference(a => a.Course).LoadAsync();
            await _context.Entry(attendance).Reference(a => a.RecordedBy).LoadAsync();

            return ApiResponse<AttendanceDto>.SuccessResponse(_mapper.Map<AttendanceDto>(attendance), "Attendance recorded successfully");
        }

        public async Task<ApiResponse<List<AttendanceDto>>> BulkCreateAsync(BulkAttendanceDto dto, int recordedById)
        {
            if (!await _context.Courses.AnyAsync(c => c.Id == dto.CourseId))
                return ApiResponse<List<AttendanceDto>>.ErrorResponse("Course not found");

            var results = new List<Attendance>();

            foreach (var entry in dto.Entries)
            {
                if (!Enum.TryParse<AttendanceStatus>(entry.Status, true, out var status))
                    continue;

                var existing = await _context.Attendances
                    .FirstOrDefaultAsync(a => a.StudentId == entry.StudentId && a.CourseId == dto.CourseId && a.Date.Date == dto.Date.Date);

                if (existing != null)
                {
                    existing.Status = status;
                    existing.Notes = entry.Notes;
                    existing.RecordedById = recordedById;
                }
                else
                {
                    var attendance = new Attendance
                    {
                        StudentId = entry.StudentId,
                        CourseId = dto.CourseId,
                        Date = dto.Date,
                        Status = status,
                        Notes = entry.Notes,
                        RecordedById = recordedById,
                        CreatedAt = DateTime.UtcNow
                    };
                    _context.Attendances.Add(attendance);
                    results.Add(attendance);
                }
            }

            await _context.SaveChangesAsync();

            return ApiResponse<List<AttendanceDto>>.SuccessResponse(new List<AttendanceDto>(), $"Attendance recorded for {dto.Entries.Count} students");
        }

        public async Task<ApiResponse<AttendanceDto>> UpdateAsync(int id, CreateAttendanceDto dto, int recordedById)
        {
            var attendance = await _context.Attendances
                .Include(a => a.Student).Include(a => a.Course).Include(a => a.RecordedBy)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (attendance == null)
                return ApiResponse<AttendanceDto>.ErrorResponse("Attendance record not found");

            if (!Enum.TryParse<AttendanceStatus>(dto.Status, true, out var status))
                return ApiResponse<AttendanceDto>.ErrorResponse("Invalid attendance status");

            attendance.Status = status;
            attendance.Notes = dto.Notes;
            attendance.RecordedById = recordedById;

            await _context.SaveChangesAsync();
            return ApiResponse<AttendanceDto>.SuccessResponse(_mapper.Map<AttendanceDto>(attendance), "Attendance updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteAsync(int id)
        {
            var attendance = await _context.Attendances.FindAsync(id);
            if (attendance == null)
                return ApiResponse<bool>.ErrorResponse("Attendance record not found");

            _context.Attendances.Remove(attendance);
            await _context.SaveChangesAsync();
            return ApiResponse<bool>.SuccessResponse(true, "Attendance deleted successfully");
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
                    AttendanceRate = g.Count() > 0 ? Math.Round((double)(g.Count(a => a.Status == AttendanceStatus.Present) + g.Count(a => a.Status == AttendanceStatus.Late)) / g.Count() * 100, 1) : 0
                })
                .ToListAsync();

            return ApiResponse<List<AttendanceReportDto>>.SuccessResponse(grouped);
        }
    }
}
