using JC.Server.Attributes;
using JC.Server.Modules.Purchase.PurchaseOrders;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Purchase
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PurchaseOrderController : ControllerBase
    {
        private readonly IPurchaseOrderService _service;

        public PurchaseOrderController(IPurchaseOrderService service)
        {
            _service = service;
        }

        // GET: api/PurchaseOrder/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var purchaseOrders = await _service.GetAllAsync();
            return Ok(purchaseOrders);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] PurchaseOrderFilterRequest request)
        {
            var purchaseOrders = await _service.GetByPageAsync(request);
            return Ok(purchaseOrders);
        }

        // GET: api/PurchaseOrder/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var purchaseOrder = await _service.GetByIdAsync(id);
            if (purchaseOrder == null) 
                return NotFound();
            
            return Ok(purchaseOrder);
        }

        // POST: api/PurchaseOrder
        [HttpPost]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.PurchaseOrderID }, created);
        }

        // PUT: api/PurchaseOrder/{id}
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePurchaseOrderDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // POST: api/PurchaseOrder/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }

        [HttpGet("excel-template")]
        public async Task<IActionResult> DownloadItemsTemplate()
        {
            var fileBytes = await _service.GenerateProductTemplateAsync();
            var fileName = $"Items_Template_{DateTime.Now:yyyyMMddHHmmss}.xlsx";
            return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
        }

        // GET: api/PurchaseOrder/available-pos
        [RequirePermission(AppEnum.Module.PurchaseOrder, AppEnum.Permission.View)]
        [HttpGet("available-pos")]
        public async Task<IActionResult> GetAvailablePOs()
        {
            var result = await _service.GetAvailablePOsAsync();
            return Ok(result);
        }
    }
}