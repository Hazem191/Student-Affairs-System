using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class TrackService : ITrackService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public TrackService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<TrackDto>> GetAllAsync(PaginationParams p)
        {
            var query = _context.Tracks
                .Include(t => t.Students)
                .Include(t => t.Courses)
                .AsQueryable();

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(t =>
                    t.Name.ToLower().Contains(search) ||
                    t.NameAr.Contains(search));
            }

            query = p.SortBy?.ToLower() switch
            {
                "name" => p.SortDescending ? query.OrderByDescending(t => t.Name) : query.OrderBy(t => t.Name),
                "students" => p.SortDescending ? query.OrderByDescending(t => t.Students.Count) : query.OrderBy(t => t.Students.Count),
                _ => query.OrderByDescending(t => t.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<TrackDto>
            {
                Items = items.Select(t => _mapper.Map<TrackDto>(t)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<TrackDto>> GetByIdAsync(int id)
        {
            var track = await _context.Tracks
                .Include(t => t.Students)
                .Include(t => t.Courses)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (track == null)
                return ApiResponse<TrackDto>.ErrorResponse("Track not found");

            return ApiResponse<TrackDto>.SuccessResponse(_mapper.Map<TrackDto>(track));
        }

        public async Task<ApiResponse<TrackDto>> CreateAsync(CreateTrackDto dto)
        {
            if (await _context.Tracks.AnyAsync(t => t.Name == dto.Name))
                return ApiResponse<TrackDto>.ErrorResponse("Track name already exists");

            var track = _mapper.Map<Track>(dto);
            track.IsActive = true;
            track.CreatedAt = DateTime.UtcNow;

            _context.Tracks.Add(track);
            await _context.SaveChangesAsync();

            return ApiResponse<TrackDto>.SuccessResponse(_mapper.Map<TrackDto>(track), "Track created successfully");
        }

        public async Task<ApiResponse<TrackDto>> UpdateAsync(int id, UpdateTrackDto dto)
        {
            var track = await _context.Tracks
                .Include(t => t.Students)
                .Include(t => t.Courses)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (track == null)
                return ApiResponse<TrackDto>.ErrorResponse("Track not found");

            if (await _context.Tracks.AnyAsync(t => t.Name == dto.Name && t.Id != id))
                return ApiResponse<TrackDto>.ErrorResponse("Track name already exists");

            track.Name = dto.Name;
            track.NameAr = dto.NameAr;
            track.Description = dto.Description;
            track.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();
            return ApiResponse<TrackDto>.SuccessResponse(_mapper.Map<TrackDto>(track), "Track updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteAsync(int id)
        {
            var track = await _context.Tracks
                .Include(t => t.Students)
                .Include(t => t.Courses)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (track == null)
                return ApiResponse<bool>.ErrorResponse("Track not found");

            if (track.Students.Any() || track.Courses.Any())
                return ApiResponse<bool>.ErrorResponse("Cannot delete track with existing students or courses");

            _context.Tracks.Remove(track);
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Track deleted successfully");
        }
    }
}
