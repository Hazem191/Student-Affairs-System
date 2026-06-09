using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentAffairs.API.Services.Interfaces;

namespace StudentAffairs.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Employee,Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly IReportService _reportService;

        public ReportsController(IReportService reportService)
        {
            _reportService = reportService;
        }

        [HttpGet("attendance")]
        public async Task<IActionResult> GetAttendanceReport([FromQuery] int? studentId, [FromQuery] int? courseId)
        {
            var result = await _reportService.GetAttendanceReportAsync(studentId, courseId);
            return Ok(result);
        }

        [HttpGet("grades")]
        public async Task<IActionResult> GetGradeReport([FromQuery] int? studentId, [FromQuery] int? courseId)
        {
            var result = await _reportService.GetGradeReportAsync(studentId, courseId);
            return Ok(result);
        }

        [HttpGet("at-risk")]
        public async Task<IActionResult> GetAtRiskStudents()
        {
            var result = await _reportService.GetAtRiskStudentsAsync();
            return Ok(result);
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            var result = await _reportService.GetDashboardAsync();
            return Ok(result);
        }
    }
}
