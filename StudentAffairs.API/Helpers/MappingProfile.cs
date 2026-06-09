using AutoMapper;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Models.Entities;

namespace StudentAffairs.API.Helpers
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // User
            CreateMap<User, UserDto>()
                .ForMember(d => d.Role, o => o.MapFrom(s => s.Role.ToString()));
            CreateMap<RegisterDto, User>();
            CreateMap<UpdateUserDto, User>();

            // Track
            CreateMap<Track, TrackDto>()
                .ForMember(d => d.StudentCount, o => o.MapFrom(s => s.Students.Count))
                .ForMember(d => d.CourseCount, o => o.MapFrom(s => s.Courses.Count));
            CreateMap<CreateTrackDto, Track>();
            CreateMap<UpdateTrackDto, Track>();

            // Course
            CreateMap<Course, CourseDto>()
                .ForMember(d => d.TrackName, o => o.MapFrom(s => s.Track.Name))
                .ForMember(d => d.StudentCount, o => o.MapFrom(s => s.StudentCourses.Count));
            CreateMap<CreateCourseDto, Course>();
            CreateMap<UpdateCourseDto, Course>();

            // Student
            CreateMap<Student, StudentDto>()
                .ForMember(d => d.TrackName, o => o.MapFrom(s => s.Track.Name))
                .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()));
            CreateMap<CreateStudentDto, Student>();
            CreateMap<UpdateStudentDto, Student>();

            // Attendance
            CreateMap<Attendance, AttendanceDto>()
                .ForMember(d => d.StudentName, o => o.MapFrom(s => s.Student.FullName))
                .ForMember(d => d.CourseName, o => o.MapFrom(s => s.Course.Name))
                .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()))
                .ForMember(d => d.RecordedBy, o => o.MapFrom(s => s.RecordedBy.FullName));

            // Grade
            CreateMap<Grade, GradeDto>()
                .ForMember(d => d.StudentName, o => o.MapFrom(s => s.Student.FullName))
                .ForMember(d => d.CourseName, o => o.MapFrom(s => s.Course.Name))
                .ForMember(d => d.GradeType, o => o.MapFrom(s => s.GradeType.ToString()))
                .ForMember(d => d.RecordedBy, o => o.MapFrom(s => s.RecordedBy.FullName))
                .ForMember(d => d.Percentage, o => o.MapFrom(s => s.MaxScore > 0 ? (double)(s.Score / s.MaxScore * 100) : 0));

            // Notification
            CreateMap<Notification, NotificationDto>()
                .ForMember(d => d.Type, o => o.MapFrom(s => s.Type.ToString()));
        }
    }
}
