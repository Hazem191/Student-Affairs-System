using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class CourseService : ICourseService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public CourseService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<CourseDto>> GetAllAsync(PaginationParams p, int? trackId = null)
        {
            var query = _context.Courses
                .Include(c => c.Track)
                .Include(c => c.StudentCourses)
                .AsQueryable();

            if (trackId.HasValue)
                query = query.Where(c => c.TrackId == trackId.Value);

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(c =>
                    c.Name.ToLower().Contains(search) ||
                    c.NameAr.Contains(search) ||
                    c.Description.ToLower().Contains(search));
            }

            query = p.SortBy?.ToLower() switch
            {
                "name" => p.SortDescending ? query.OrderByDescending(c => c.Name) : query.OrderBy(c => c.Name),
                "track" => p.SortDescending ? query.OrderByDescending(c => c.Track.Name) : query.OrderBy(c => c.Track.Name),
                _ => query.OrderByDescending(c => c.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<CourseDto>
            {
                Items = items.Select(c => _mapper.Map<CourseDto>(c)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<CourseDto>> GetByIdAsync(int id)
        {
            var course = await _context.Courses
                .Include(c => c.Track)
                .Include(c => c.StudentCourses)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (course == null)
                return ApiResponse<CourseDto>.ErrorResponse("Course not found");

            return ApiResponse<CourseDto>.SuccessResponse(_mapper.Map<CourseDto>(course));
        }

        public async Task<ApiResponse<CourseDto>> CreateAsync(CreateCourseDto dto)
        {
            if (!await _context.Tracks.AnyAsync(t => t.Id == dto.TrackId))
                return ApiResponse<CourseDto>.ErrorResponse("Track not found");

            var course = _mapper.Map<Course>(dto);
            course.IsActive = true;
            course.CreatedAt = DateTime.UtcNow;

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            await _context.Entry(course).Reference(c => c.Track).LoadAsync();
            return ApiResponse<CourseDto>.SuccessResponse(_mapper.Map<CourseDto>(course), "Course created successfully");
        }

        public async Task<ApiResponse<CourseDto>> UpdateAsync(int id, UpdateCourseDto dto)
        {
            var course = await _context.Courses.Include(c => c.Track).FirstOrDefaultAsync(c => c.Id == id);
            if (course == null)
                return ApiResponse<CourseDto>.ErrorResponse("Course not found");

            if (!await _context.Tracks.AnyAsync(t => t.Id == dto.TrackId))
                return ApiResponse<CourseDto>.ErrorResponse("Track not found");

            course.Name = dto.Name;
            course.NameAr = dto.NameAr;
            course.Description = dto.Description;
            course.MaxGrade = dto.MaxGrade;
            course.TrackId = dto.TrackId;
            course.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();
            return ApiResponse<CourseDto>.SuccessResponse(_mapper.Map<CourseDto>(course), "Course updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteAsync(int id)
        {
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
                return ApiResponse<bool>.ErrorResponse("Course not found");

            _context.Courses.Remove(course);
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Course deleted successfully");
        }
    }
}
