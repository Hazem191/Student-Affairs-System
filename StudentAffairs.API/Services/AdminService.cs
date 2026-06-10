using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class AdminService : IAdminService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        private readonly IReportService _reportService;

        public AdminService(AppDbContext context, IMapper mapper, IReportService reportService)
        {
            _context = context;
            _mapper = mapper;
            _reportService = reportService;
        }

        public async Task<PagedResult<UserDto>> GetAllUsersAsync(PaginationParams p)
        {
            var query = _context.Users.AsQueryable();

            if (!string.IsNullOrEmpty(p.SearchTerm))
            {
                var search = p.SearchTerm.ToLower();
                query = query.Where(u => u.FullName.ToLower().Contains(search) || u.Email.ToLower().Contains(search));
            }

            query = p.SortBy?.ToLower() switch
            {
                "name" => p.SortDescending ? query.OrderByDescending(u => u.FullName) : query.OrderBy(u => u.FullName),
                "email" => p.SortDescending ? query.OrderByDescending(u => u.Email) : query.OrderBy(u => u.Email),
                "role" => p.SortDescending ? query.OrderByDescending(u => u.Role) : query.OrderBy(u => u.Role),
                _ => query.OrderByDescending(u => u.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<UserDto>
            {
                Items = items.Select(u => _mapper.Map<UserDto>(u)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<UserDto>> GetUserByIdAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return ApiResponse<UserDto>.ErrorResponse("User not found");

            return ApiResponse<UserDto>.SuccessResponse(_mapper.Map<UserDto>(user));
        }

        public async Task<ApiResponse<UserDto>> CreateEmployeeAsync(CreateEmployeeDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return ApiResponse<UserDto>.ErrorResponse("Email already exists");

            var role = UserRole.Employee;
            if (!string.IsNullOrEmpty(dto.Role) && Enum.TryParse<UserRole>(dto.Role, true, out var parsedRole))
                role = parsedRole;

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return ApiResponse<UserDto>.SuccessResponse(_mapper.Map<UserDto>(user), "Employee created successfully");
        }

        public async Task<ApiResponse<UserDto>> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return ApiResponse<UserDto>.ErrorResponse("User not found");

            if (await _context.Users.AnyAsync(u => u.Email == dto.Email && u.Id != id))
                return ApiResponse<UserDto>.ErrorResponse("Email already exists");

            user.FullName = dto.FullName;
            user.Email = dto.Email;
            user.IsActive = dto.IsActive;
            user.UpdatedAt = DateTime.UtcNow;

            if (!string.IsNullOrEmpty(dto.Role) && Enum.TryParse<UserRole>(dto.Role, true, out var role))
                user.Role = role;

            await _context.SaveChangesAsync();
            return ApiResponse<UserDto>.SuccessResponse(_mapper.Map<UserDto>(user), "User updated successfully");
        }

        public async Task<ApiResponse<bool>> DeleteUserAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return ApiResponse<bool>.ErrorResponse("User not found");

            if (user.Role == UserRole.Admin)
            {
                var adminCount = await _context.Users.CountAsync(u => u.Role == UserRole.Admin);
                if (adminCount <= 1)
                    return ApiResponse<bool>.ErrorResponse("Cannot delete the last admin user");
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "User deleted successfully");
        }

        public async Task<ApiResponse<DashboardDto>> GetDashboardAsync()
        {
            return await _reportService.GetDashboardAsync();
        }
    }
}
