using DocumentFormat.OpenXml.Wordprocessing;
using JC.Server.Modules.Master.Products;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Store
{
    [Route("api/store/[controller]")]
    [ApiController]
    [EnableCors("AllowPublic")]  // Use public CORS policy for customer apps
    public class ProductController : ControllerBase
    {
        private readonly IProductService _service;
        private readonly ILogger<ProductController> _logger;

        public ProductController(IProductService service, ILogger<ProductController> logger)
        {
            _service = service;
            _logger = logger;
        }

        /// <summary>
        /// Test endpoint to verify CORS is working
        /// </summary>
        [HttpGet("test")]
        public IActionResult Test()
        {
            _logger.LogInformation("Store/Product/Test endpoint called from {Origin}", 
                Request.Headers["Origin"].ToString());

            return Ok(new 
            { 
                message = "CORS is working!", 
                timestamp = DateTime.UtcNow,
                origin = Request.Headers["Origin"].ToString()
            });
        }

        /// <summary>
        /// Public endpoint for customer-facing applications (e.g., Next.js)
        /// Returns only product name and selling price for active products
        /// No authentication required
        /// </summary>
        [HttpGet("all-list")]
        public async Task<IActionResult> GetAll()
        {
            _logger.LogInformation("Store/Product GetAll called from {Origin}", 
                Request.Headers["Origin"].ToString());

            var products = await _service.GetAllPublicAsync();
            return Ok(products);
        }

        // GET: api/store/Product/{ProductCode}
        [HttpGet("{ProductCode}")]
        public async Task<IActionResult> GetById(string ProductCode)
        {
            var product = await _service.GetPublicByCodeAsync(ProductCode);
            if (product == null) return NotFound();
            return Ok(product);
        }

        // GET: api/store/Product/search?q=keyword&category=Electronics
        [HttpGet]
        public async Task<IActionResult> GetProductByFilter([FromQuery] int pageNumber, [FromQuery] int pageSize,[FromQuery] string? search, [FromQuery] int? category)
        {
            var products = await _service.GetProductByPageAsync(pageNumber, pageSize, search, category);
            return Ok(products);
        }
    }
}
