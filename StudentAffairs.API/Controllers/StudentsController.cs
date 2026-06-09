using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentAffairs.API.Models.DTOs;
using StudentAffairs.API.Services.Interfaces;
using System.Security.Claims;

namespace StudentAffairs.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StudentsController : ControllerBase
    {
        private readonly IStudentService _studentService;

        public StudentsController(IStudentService studentService)
        {
            _studentService = studentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] PaginationParams p, [FromQuery] int? trackId, [FromQuery] string? status)
        {
            var result = await _studentService.GetAllAsync(p, trackId, status);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _studentService.GetByIdAsync(id);
            if (!result.Success) return NotFound(result);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Employee,Admin")]
        public async Task<IActionResult> Create([FromBody] CreateStudentDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _studentService.CreateAsync(dto);
            if (!result.Success) return BadRequest(result);
            return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Employee,Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var result = await _studentService.UpdateAsync(id, dto);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Employee,Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _studentService.DeleteAsync(id);
            if (!result.Success) return NotFound(result);
            return Ok(result);
        }

        [HttpPost("{studentId}/courses/{courseId}")]
        [Authorize(Roles = "Employee,Admin")]
        public async Task<IActionResult> AssignCourse(int studentId, int courseId)
        {
            var result = await _studentService.AssignCourseAsync(studentId, courseId);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("{studentId}/courses/{courseId}")]
        [Authorize(Roles = "Employee,Admin")]
        public async Task<IActionResult> RemoveCourse(int studentId, int courseId)
        {
            var result = await _studentService.RemoveCourseAsync(studentId, courseId);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }
    }
}
