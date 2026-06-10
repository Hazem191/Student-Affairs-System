using StudentAffairs.API.Models.DTOs;

namespace StudentAffairs.API.Services.Interfaces
{
    public interface IAuthService
    {
        Task<ApiResponse<AuthResponseDto>> LoginAsync(LoginDto dto);
        Task<ApiResponse<AuthResponseDto>> RegisterAsync(RegisterDto dto);
        Task<ApiResponse<AuthResponseDto>> RefreshTokenAsync(string refreshToken);
    }

    public interface IStudentService
    {
        Task<PagedResult<StudentDto>> GetAllAsync(PaginationParams paginationParams, int? trackId = null, string? status = null);
        Task<ApiResponse<StudentDetailDto>> GetByIdAsync(int id);
        Task<ApiResponse<StudentDto>> CreateAsync(CreateStudentDto dto);
        Task<ApiResponse<StudentDto>> UpdateAsync(int id, UpdateStudentDto dto);
        Task<ApiResponse<bool>> DeleteAsync(int id);
        Task<ApiResponse<bool>> AssignCourseAsync(int studentId, int courseId);
        Task<ApiResponse<bool>> RemoveCourseAsync(int studentId, int courseId);
    }

    public interface ICourseService
    {
        Task<PagedResult<CourseDto>> GetAllAsync(PaginationParams paginationParams, int? trackId = null);
        Task<ApiResponse<CourseDto>> GetByIdAsync(int id);
        Task<ApiResponse<CourseDto>> CreateAsync(CreateCourseDto dto);
        Task<ApiResponse<CourseDto>> UpdateAsync(int id, UpdateCourseDto dto);
        Task<ApiResponse<bool>> DeleteAsync(int id);
    }

    public interface ITrackService
    {
        Task<PagedResult<TrackDto>> GetAllAsync(PaginationParams paginationParams);
        Task<ApiResponse<TrackDto>> GetByIdAsync(int id);
        Task<ApiResponse<TrackDto>> CreateAsync(CreateTrackDto dto);
        Task<ApiResponse<TrackDto>> UpdateAsync(int id, UpdateTrackDto dto);
        Task<ApiResponse<bool>> DeleteAsync(int id);
    }

    public interface IAttendanceService
    {
        Task<PagedResult<AttendanceDto>> GetAllAsync(PaginationParams paginationParams, int? studentId = null, int? courseId = null, DateTime? date = null);
        Task<ApiResponse<AttendanceDto>> CreateAsync(CreateAttendanceDto dto, int recordedById);
        Task<ApiResponse<List<AttendanceDto>>> BulkCreateAsync(BulkAttendanceDto dto, int recordedById);
        Task<ApiResponse<AttendanceDto>> UpdateAsync(int id, CreateAttendanceDto dto, int recordedById);
        Task<ApiResponse<bool>> DeleteAsync(int id);
        Task<ApiResponse<List<AttendanceReportDto>>> GetAttendanceReportAsync(int? studentId = null, int? courseId = null);
    }

    public interface IGradeService
    {
        Task<PagedResult<GradeDto>> GetAllAsync(PaginationParams paginationParams, int? studentId = null, int? courseId = null);
        Task<ApiResponse<GradeDto>> CreateAsync(CreateGradeDto dto, int recordedById);
        Task<ApiResponse<GradeDto>> UpdateAsync(int id, UpdateGradeDto dto);
        Task<ApiResponse<bool>> DeleteAsync(int id);
        Task<ApiResponse<List<GradeReportDto>>> GetGradeReportAsync(int? studentId = null, int? courseId = null);
    }

    public interface IReportService
    {
        Task<ApiResponse<List<AttendanceReportDto>>> GetAttendanceReportAsync(int? studentId = null, int? courseId = null);
        Task<ApiResponse<List<GradeReportDto>>> GetGradeReportAsync(int? studentId = null, int? courseId = null);
        Task<ApiResponse<List<AtRiskStudentDto>>> GetAtRiskStudentsAsync();
        Task<ApiResponse<DashboardDto>> GetDashboardAsync();
    }

    public interface INotificationService
    {
        Task<PagedResult<NotificationDto>> GetUserNotificationsAsync(int userId, PaginationParams paginationParams);
        Task<ApiResponse<int>> GetUnreadCountAsync(int userId);
        Task<ApiResponse<bool>> MarkAsReadAsync(int notificationId, int userId);
        Task<ApiResponse<bool>> MarkAllAsReadAsync(int userId);
        Task CreateNotificationAsync(int userId, string title, string titleAr, string message, string messageAr, Models.Enums.NotificationType type);
        Task CheckAndNotifyAtRiskStudentsAsync();
    }

    public interface IAdminService
    {
        Task<PagedResult<UserDto>> GetAllUsersAsync(PaginationParams paginationParams);
        Task<ApiResponse<UserDto>> GetUserByIdAsync(int id);
        Task<ApiResponse<UserDto>> CreateEmployeeAsync(CreateEmployeeDto dto);
        Task<ApiResponse<UserDto>> UpdateUserAsync(int id, UpdateUserDto dto);
        Task<ApiResponse<bool>> DeleteUserAsync(int id);
        Task<ApiResponse<DashboardDto>> GetDashboardAsync();
    }
}
