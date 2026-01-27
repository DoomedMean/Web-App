using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers
{
    public class UserController : Controller
    {
        public IActionResult Index()
        {
            return Ok();
        }
    }
}
