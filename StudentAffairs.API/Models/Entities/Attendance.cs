using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using StudentAffairs.API.Models.Enums;

namespace StudentAffairs.API.Models.Entities
{
    public class Attendance
    {
        public int Id { get; set; }

        public int StudentId { get; set; }
        public int CourseId { get; set; }

        public DateTime Date { get; set; }

        public AttendanceStatus Status { get; set; }

        [MaxLength(300)]
        public string Notes { get; set; } = string.Empty;

        public int RecordedById { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [ForeignKey("CourseId")]
        public Course Course { get; set; } = null!;

        [ForeignKey("RecordedById")]
        public User RecordedBy { get; set; } = null!;
    }
}
