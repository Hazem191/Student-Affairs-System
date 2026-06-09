using AutoMapper;
using Microsoft.EntityFrameworkCore;
using StudentAffairs.API.Data;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;
using StudentAffairs.API.Models.Enums;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Services
{
    public class NotificationService : INotificationService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public NotificationService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PagedResult<NotificationDto>> GetUserNotificationsAsync(int userId, PaginationParams p)
        {
            var query = _context.Notifications
                .Where(n => n.UserId == userId)
                .OrderByDescending(n => n.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((p.PageNumber - 1) * p.PageSize).Take(p.PageSize).ToListAsync();

            return new PagedResult<NotificationDto>
            {
                Items = items.Select(n => _mapper.Map<NotificationDto>(n)).ToList(),
                TotalCount = totalCount,
                PageNumber = p.PageNumber,
                PageSize = p.PageSize
            };
        }

        public async Task<ApiResponse<int>> GetUnreadCountAsync(int userId)
        {
            var count = await _context.Notifications.CountAsync(n => n.UserId == userId && !n.IsRead);
            return ApiResponse<int>.SuccessResponse(count);
        }

        public async Task<ApiResponse<bool>> MarkAsReadAsync(int notificationId, int userId)
        {
            var notification = await _context.Notifications
                .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);

            if (notification == null)
                return ApiResponse<bool>.ErrorResponse("Notification not found");

            notification.IsRead = true;
            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, "Notification marked as read");
        }

        public async Task<ApiResponse<bool>> MarkAllAsReadAsync(int userId)
        {
            var unread = await _context.Notifications
                .Where(n => n.UserId == userId && !n.IsRead)
                .ToListAsync();

            foreach (var n in unread)
                n.IsRead = true;

            await _context.SaveChangesAsync();

            return ApiResponse<bool>.SuccessResponse(true, $"{unread.Count} notifications marked as read");
        }

        public async Task CreateNotificationAsync(int userId, string title, string titleAr, string message, string messageAr, NotificationType type)
        {
            var notification = new Notification
            {
                UserId = userId,
                Title = title,
                TitleAr = titleAr,
                Message = message,
                MessageAr = messageAr,
                Type = type,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync();
        }

        public async Task CheckAndNotifyAtRiskStudentsAsync()
        {
            var admins = await _context.Users.Where(u => u.Role == UserRole.Admin && u.IsActive).ToListAsync();
            var employees = await _context.Users.Where(u => u.Role == UserRole.Employee && u.IsActive).ToListAsync();

            var students = await _context.Students
                .Include(s => s.Attendances)
                .Include(s => s.Grades)
                .Where(s => s.Status == StudentStatus.Active)
                .ToListAsync();

            foreach (var s in students)
            {
                var totalAtt = s.Attendances.Count;
                var presentCount = s.Attendances.Count(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late);
                var attRate = totalAtt > 0 ? (double)presentCount / totalAtt * 100 : 100;
                var avgGrade = s.Grades.Any() ? s.Grades.Average(g => g.MaxScore > 0 ? (double)(g.Score / g.MaxScore * 100) : 0) : 100;

                if (attRate < 75 || avgGrade < 60)
                {
                    var title = $"At-Risk Alert: {s.FullName}";
                    var allUsers = admins.Concat(employees);
                    foreach (var user in allUsers)
                    {
                        var exists = await _context.Notifications.AnyAsync(n => n.UserId == user.Id && n.Title == title && !n.IsRead);
                        if (!exists)
                        {
                            await CreateNotificationAsync(
                                user.Id,
                                title,
                                $"تنبيه خطر: {s.FullNameAr}",
                                $"Student {s.FullName} is at risk. Attendance: {attRate:F1}%, Avg Grade: {avgGrade:F1}%",
                                $"الطالب {s.FullNameAr} في خطر. الحضور: {attRate:F1}%، متوسط الدرجات: {avgGrade:F1}%",
                                NotificationType.AtRisk
                            );
                        }
                    }
                }
            }
        }
    }
}
