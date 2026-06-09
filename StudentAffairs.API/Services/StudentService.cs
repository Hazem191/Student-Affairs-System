using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class StudentService : IStudentService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public StudentService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<StudentDto>> GetAllAsync(PaginationParams p, int? trackId = null, string? status = null)
        {
            var query = _context.Students
                .Include(s => s.Track)
                .Include(s => s.Attendances)
                .Include(s => s.Grades)
                .AsQueryable();

            if (trackId.HasValue)
                query = query.Where(s => s.TrackId == trackId.Value);

            if (!string.IsNullOrEmpty(status) && Enum.TryParse<StudentStatus>(status, true, out var statusEnum))
                query = query.Where(s => s.Status == statusEnum);

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(s =>
                    s.FullName.ToLower().Contains(search) ||
                    s.FullNameAr.Contains(search) ||
                    s.Email.ToLower().Contains(search) ||
                    s.Phone.Contains(search));
            }

            query = p.SortBy?.ToLower() switch
            {
                "name" => p.SortDescending ? query.OrderByDescending(s => s.FullName) : query.OrderBy(s => s.FullName),
                "email" => p.SortDescending ? query.OrderByDescending(s => s.Email) : query.OrderBy(s => s.Email),
                "enrollmentdate" => p.SortDescending ? query.OrderByDescending(s => s.EnrollmentDate) : query.OrderBy(s => s.EnrollmentDate),
                "track" => p.SortDescending ? query.OrderByDescending(s => s.Track.Name) : query.OrderBy(s => s.Track.Name),
                _ => query.OrderByDescending(s => s.CreatedAt)
            };

            var totalCount = await query.CountAsync();

            var items = await query
                .Skip((p.PageNumber - 1) * p.PageSize)
                .Take(p.PageSize)
                .ToListAsync();

            var dtos = items.Select(s =>
            {
                var dto = _mapper.Map<StudentDto>(s);
                var totalAttendance = s.Attendances.Count;
                var presentCount = s.Attendances.Count(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late);
                dto.AttendanceRate = totalAttendance > 0 ? Math.Round((double)presentCount / totalAttendance * 100, 1) : 0;
                dto.AverageGrade = s.Grades.Any() ? Math.Round((double)s.Grades.Average(g => (double)(g.Score / g.MaxScore * 100)), 1) : 0;
                dto.IsAtRisk = dto.AttendanceRate < 75 || dto.AverageGrade < 60;
                return dto;
            }).ToList();

            return new PagedResult<StudentDto>
            {
                Items = dtos,
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<StudentDetailDto>> GetByIdAsync(int id)
        {
            var student = await _context.Students
                .Include(s => s.Track)
                .Include(s => s.StudentCourses).ThenInclude(sc => sc.Course).ThenInclude(c => c.Track)
                .Include(s => s.Attendances).ThenInclude(a => a.Course)
                .Include(s => s.Attendances).ThenInclude(a => a.RecordedBy)
                .Include(s => s.Grades).ThenInclude(g => g.Course)
                .Include(s => s.Grades).ThenInclude(g => g.RecordedBy)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (student == null)
                return ApiResponse<StudentDetailDto>.ErrorResponse("Student not found");

            var detail = new StudentDetailDto
            {
                Id = student.Id,
                FullName = student.FullName,
                FullNameAr = student.FullNameAr,
                Email = student.Email,
                Phone = student.Phone,
                Address = student.Address,
                TrackId = student.TrackId,
                TrackName = student.Track.Name,
                Status = student.Status.ToString(),
                EnrollmentDate = student.EnrollmentDate,
                ImageUrl = student.ImageUrl,
                CreatedAt = student.CreatedAt,
                Courses = student.StudentCourses.Select(sc => _mapper.Map<CourseDto>(sc.Course)).ToList(),
                RecentAttendance = student.Attendances
                    .OrderByDescending(a => a.Date)
                    .Take(30)
                    .Select(a => _mapper.Map<AttendanceDto>(a))
                    .ToList(),
                Grades = student.Grades
                    .OrderByDescending(g => g.CreatedAt)
                    .Select(g => _mapper.Map<GradeDto>(g))
                    .ToList()
            };

            var totalAttendance = student.Attendances.Count;
            var presentCount = student.Attendances.Count(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late);
            detail.AttendanceRate = totalAttendance > 0 ? Math.Round((double)presentCount / totalAttendance * 100, 1) : 0;
            detail.AverageGrade = student.Grades.Any() ? Math.Round((double)student.Grades.Average(g => (double)(g.Score / g.MaxScore * 100)), 1) : 0;
            detail.IsAtRisk = detail.AttendanceRate < 75 || detail.AverageGrade < 60;

            return ApiResponse<StudentDetailDto>.SuccessResponse(detail);
        }

        public async Task<ApiResponse<StudentDto>> CreateAsync(CreateStudentDto dto)
        {
            if (await _context.Students.AnyAsync(s => s.Email == dto.Email))
                return ApiResponse<StudentDto>.ErrorResponse("Email already exists");

            if (!await _context.Tracks.AnyAsync(t => t.Id == dto.TrackId))
                return ApiResponse<StudentDto>.ErrorResponse("Track not found");

            var student = _mapper.Map<Student>(dto);
            student.Status = StudentStatus.Active;
            student.EnrollmentDate = DateTime.UtcNow;
            student.CreatedAt = DateTime.UtcNow;
            student.UpdatedAt = DateTime.UtcNow;

            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            await _context.Entry(student).Reference(s => s.Track).LoadAsync();
            return ApiResponse<StudentDto>.SuccessResponse(_mapper.Map<StudentDto>(student), "Student created successfully");
        }

        public async Task<ApiResponse<StudentDto>> UpdateAsync(int id, UpdateStudentDto dto)
        {
            var student = await _context.Students.Include(s => s.Track).FirstOrDefaultAsync(s => s.Id == id);
            if (student == null)
                return ApiResponse<StudentDto>.ErrorResponse("Student not found");

            if (await _context.Students.AnyAsync(s => s.Email == dto.Email && s.Id != id))
                return ApiResponse<StudentDto>.ErrorResponse("Email already exists");

            if (!await _context.Tracks.AnyAsync(t => t.Id == dto.TrackId))
                return ApiResponse<StudentDto>.ErrorResponse("Track not found");

            student.FullName = dto.FullName;
            student.FullNameAr = dto.FullNameAr;
            student.Email = dto.Email;
            student.Phone = dto.Phone;
            student.Address = dto.Address;
            student.TrackId = dto.TrackId;
            student.ImageUrl = dto.ImageUrl;
            student.UpdatedAt = DateTime.UtcNow;

            if (!string.IsNullOrEmpty(dto.Status) && Enum.TryParse<StudentStatus>(dto.Status, true, out var status))
                student.Status = status;

            await _context.SaveChangesAsync();
            await _context.Entry(student).Reference(s => s.Track).LoadAsync();

            return ApiResponse<StudentDto>.SuccessResponse(_mapper.Map<StudentDto>(student), "Student updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteAsync(int id)
        {
            var student = await _context.Students.FindAsync(id);
            if (student == null)
                return ApiResponse<bool>.ErrorResponse("Student not found");

            _context.Students.Remove(student);
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Student deleted successfully");
        }

        public async Task<ApiResponse<bool>> AssignCourseAsync(int studentId, int courseId)
        {
            if (!await _context.Students.AnyAsync(s => s.Id == studentId))
                return ApiResponse<bool>.ErrorResponse("Student not found");

            if (!await _context.Courses.AnyAsync(c => c.Id == courseId))
                return ApiResponse<bool>.ErrorResponse("Course not found");

            if (await _context.StudentCourses.AnyAsync(sc => sc.StudentId == studentId && sc.CourseId == courseId))
                return ApiResponse<bool>.ErrorResponse("Student is already enrolled in this course");

            _context.StudentCourses.Add(new StudentCourse
            {
                StudentId = studentId,
                CourseId = courseId,
                EnrolledAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return ApiResponse<bool>.SuccessResponse(true, "Course assigned successfully");
        }

        public async Task<ApiResponse<bool>> RemoveCourseAsync(int studentId, int courseId)
        {
            var enrollment = await _context.StudentCourses
                .FirstOrDefaultAsync(sc => sc.StudentId == studentId && sc.CourseId == courseId);

            if (enrollment == null)
                return ApiResponse<bool>.ErrorResponse("Enrollment not found");

            _context.StudentCourses.Remove(enrollment);
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Course removed successfully");
        }
    }
}
