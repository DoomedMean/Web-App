using JC.Server.Attributes;
using JC.Server.Modules.Master.Categories;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Store
{
    [ApiController]
    [Route("api/store/[controller]")]
    [EnableCors("AllowPublic")]  // Use public CORS policy for customer apps
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryService _service;

        public CategoryController(ICategoryService service)
        {
            _service = service;
        }

        // GET: api/store/Category
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var categories = await _service.GetAllAsync(isMasterPage);
            return Ok(categories);
        }
    }
}
