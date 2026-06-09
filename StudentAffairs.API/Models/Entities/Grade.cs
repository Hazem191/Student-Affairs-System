using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using StudentAffairs.API.Models.Enums;

namespace StudentAffairs.API.Models.Entities
{
    public class Grade
    {
        public int Id { get; set; }

        public int StudentId { get; set; }
        public int CourseId { get; set; }

        public decimal Score { get; set; }
        public decimal MaxScore { get; set; } = 100;

        public GradeType GradeType { get; set; }

        [MaxLength(300)]
        public string Notes { get; set; } = string.Empty;

        public int RecordedById { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [ForeignKey("CourseId")]
        public Course Course { get; set; } = null!;

        [ForeignKey("RecordedById")]
        public User RecordedBy { get; set; } = null!;
    }
}
