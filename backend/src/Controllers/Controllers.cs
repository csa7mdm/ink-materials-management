using System.Security.Claims;
using InkMaterials.DTOs;
using InkMaterials.Models;
using InkMaterials.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InkMaterials.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponse), 200)]
    [ProducesResponseType(typeof(ErrorResponse), 401)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);
        if (result is null)
            return Unauthorized(new ErrorResponse("Invalid username or password."));

        return Ok(result);
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserProfile), 200)]
    public async Task<IActionResult> GetProfile()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var profile = await _authService.GetProfileAsync(userId);
        return profile is null ? NotFound() : Ok(profile);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MaterialsController : ControllerBase
{
    private readonly IMaterialService _materialService;

    public MaterialsController(IMaterialService materialService)
        => _materialService = materialService;

    [HttpGet]
    [ProducesResponseType(typeof(MaterialListResponse), 200)]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] bool? lowStockOnly = null)
    {
        var result = await _materialService.GetAllAsync(search, page, pageSize, lowStockOnly);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(MaterialResponse), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _materialService.GetByIdAsync(id);
        return result is null ? NotFound(new ErrorResponse($"Material with ID {id} not found.")) : Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(MaterialResponse), 201)]
    [ProducesResponseType(typeof(ErrorResponse), 400)]
    [ProducesResponseType(typeof(ErrorResponse), 409)]
    public async Task<IActionResult> Create([FromBody] CreateMaterialRequest request)
    {
        var result = await _materialService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(MaterialResponse), 200)]
    [ProducesResponseType(404)]
    [ProducesResponseType(typeof(ErrorResponse), 409)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMaterialRequest request)
    {
        var result = await _materialService.UpdateAsync(id, request);
        return result is null ? NotFound(new ErrorResponse($"Material with ID {id} not found.")) : Ok(result);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _materialService.DeleteAsync(id);
        return success ? NoContent() : NotFound(new ErrorResponse($"Material with ID {id} not found."));
    }

    [HttpGet("low-stock")]
    [ProducesResponseType(typeof(IEnumerable<MaterialResponse>), 200)]
    public async Task<IActionResult> GetLowStock()
    {
        var result = await _materialService.GetLowStockAsync();
        return Ok(result);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly IStockTransactionService _transactionService;

    public TransactionsController(IStockTransactionService transactionService)
        => _transactionService = transactionService;

    [HttpGet]
    [ProducesResponseType(typeof(TransactionListResponse), 200)]
    public async Task<IActionResult> GetAll(
        [FromQuery] int? materialId,
        [FromQuery] string? type,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _transactionService.GetAllAsync(materialId, type, page, pageSize);
        return Ok(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(TransactionResponse), 201)]
    [ProducesResponseType(typeof(ErrorResponse), 400)]
    [ProducesResponseType(typeof(ErrorResponse), 404)]
    [ProducesResponseType(typeof(ErrorResponse), 409)]
    public async Task<IActionResult> Create([FromBody] CreateTransactionRequest request)
    {
        var result = await _transactionService.CreateAsync(request);
        return result is null
            ? BadRequest(new ErrorResponse("Failed to create transaction."))
            : CreatedAtAction(nameof(GetAll), result);
    }

    [HttpGet("material/{materialId:int}")]
    [ProducesResponseType(typeof(TransactionListResponse), 200)]
    public async Task<IActionResult> GetByMaterial(
        int materialId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _transactionService.GetByMaterialIdAsync(materialId, page, pageSize);
        return Ok(result);
    }
}
