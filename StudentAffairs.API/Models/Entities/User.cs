using System.ComponentModel.DataAnnotations;
using StudentAffairs.API.Models.Enums;

namespace StudentAffairs.API.Models.Entities
{
    public class User
    {
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        public UserRole Role { get; set; } = UserRole.Employee;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public ICollection<Attendance> RecordedAttendances { get; set; } = new List<Attendance>();
        public ICollection<Grade> RecordedGrades { get; set; } = new List<Grade>();
        public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    }
}
