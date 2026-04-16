using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using InkMaterials.Data;
using InkMaterials.DTOs;
using InkMaterials.Models;
using InkMaterials.Repositories;
using Microsoft.IdentityModel.Tokens;

namespace InkMaterials.Services;

// === Interfaces ===

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
    Task<UserProfile?> GetProfileAsync(int userId);
}

public interface IMaterialService
{
    Task<MaterialListResponse> GetAllAsync(string? search, int page, int pageSize, bool? lowStockOnly = null);
    Task<MaterialResponse?> GetByIdAsync(int id);
    Task<MaterialResponse> CreateAsync(CreateMaterialRequest request);
    Task<MaterialResponse?> UpdateAsync(int id, UpdateMaterialRequest request);
    Task<bool> DeleteAsync(int id);
    Task<IEnumerable<MaterialResponse>> GetLowStockAsync();
}

public interface IStockTransactionService
{
    Task<TransactionListResponse> GetAllAsync(int? materialId, string? type, int page, int pageSize);
    Task<TransactionResponse?> CreateAsync(CreateTransactionRequest request);
    Task<TransactionListResponse> GetByMaterialIdAsync(int materialId, int page, int pageSize);
}

// === Implementations ===

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _config;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IUserRepository userRepository, IConfiguration config, ILogger<AuthService> logger)
    {
        _userRepository = userRepository;
        _config = config;
        _logger = logger;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _userRepository.GetByUsernameAsync(request.Username);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            _logger.LogWarning("Failed login attempt for username: {Username}", request.Username);
            return null;
        }

        var expiresAt = DateTime.UtcNow.AddHours(8);
        var token = GenerateJwtToken(user, expiresAt);

        _logger.LogInformation("User {Username} logged in successfully", user.Username);
        return new LoginResponse(token, user.Username, user.Role, expiresAt);
    }

    public async Task<UserProfile?> GetProfileAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user is null) return null;
        return new UserProfile(user.Id, user.Username, user.Role, user.CreatedAt);
    }

    private string GenerateJwtToken(User user, DateTime expiresAt)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key not configured")));

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: expiresAt,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

public class MaterialService : IMaterialService
{
    private readonly IMaterialRepository _repository;
    private readonly ILogger<MaterialService> _logger;

    public MaterialService(IMaterialRepository repository, ILogger<MaterialService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<MaterialListResponse> GetAllAsync(
        string? search, int page, int pageSize, bool? lowStockOnly = null)
    {
        var (items, totalCount) = await _repository.GetAllAsync(search, page, pageSize, lowStockOnly);
        return new MaterialListResponse(items.Select(MapToResponse), totalCount, page, pageSize);
    }

    public async Task<MaterialResponse?> GetByIdAsync(int id)
    {
        var material = await _repository.GetByIdAsync(id);
        return material is null ? null : MapToResponse(material);
    }

    public async Task<MaterialResponse> CreateAsync(CreateMaterialRequest request)
    {
        // Check for duplicate name
        var existing = await _repository.GetByNameAsync(request.Name);
        if (existing is not null)
            throw new InvalidOperationException($"A material with name '{request.Name}' already exists.");

        var material = new Material
        {
            Name = request.Name,
            Color = request.Color,
            CurrentStock = request.CurrentStock,
            MinimumRequiredStock = request.MinimumRequiredStock
        };

        var created = await _repository.CreateAsync(material);
        _logger.LogInformation("Material created: {Name} (ID: {Id})", created.Name, created.Id);
        return MapToResponse(created);
    }

    public async Task<MaterialResponse?> UpdateAsync(int id, UpdateMaterialRequest request)
    {
        var material = await _repository.GetByIdAsync(id);
        if (material is null) return null;

        // Check for duplicate name (excluding current)
        var existing = await _repository.GetByNameAsync(request.Name);
        if (existing is not null && existing.Id != id)
            throw new InvalidOperationException($"A material with name '{request.Name}' already exists.");

        material.Name = request.Name;
        material.Color = request.Color;
        material.MinimumRequiredStock = request.MinimumRequiredStock;

        var updated = await _repository.UpdateAsync(material);
        _logger.LogInformation("Material updated: {Name} (ID: {Id})", updated.Name, updated.Id);
        return MapToResponse(updated);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var material = await _repository.GetByIdAsync(id);
        if (material is null) return false;

        material.IsActive = false;
        await _repository.UpdateAsync(material);
        _logger.LogInformation("Material soft-deleted: {Name} (ID: {Id})", material.Name, material.Id);
        return true;
    }

    public async Task<IEnumerable<MaterialResponse>> GetLowStockAsync()
    {
        var materials = await _repository.GetLowStockAsync();
        return materials.Select(MapToResponse);
    }

    private static MaterialResponse MapToResponse(Material m) => new(
        m.Id, m.Name, m.Color, m.CurrentStock, m.MinimumRequiredStock,
        m.CurrentStock < m.MinimumRequiredStock, m.IsActive, m.CreatedAt, m.UpdatedAt);
}

public class StockTransactionService : IStockTransactionService
{
    private readonly IStockTransactionRepository _transactionRepository;
    private readonly IMaterialRepository _materialRepository;
    private readonly AppDbContext _context;
    private readonly ILogger<StockTransactionService> _logger;

    public StockTransactionService(
        IStockTransactionRepository transactionRepository,
        IMaterialRepository materialRepository,
        AppDbContext context,
        ILogger<StockTransactionService> logger)
    {
        _transactionRepository = transactionRepository;
        _materialRepository = materialRepository;
        _context = context;
        _logger = logger;
    }

    public async Task<TransactionListResponse> GetAllAsync(
        int? materialId, string? type, int page, int pageSize)
    {
        TransactionType? transactionType = type?.ToLower() switch
        {
            "add" => TransactionType.Add,
            "consume" => TransactionType.Consume,
            _ => null
        };

        var (items, totalCount) = await _transactionRepository.GetAllAsync(
            materialId, transactionType, page, pageSize);

        return new TransactionListResponse(items.Select(MapToResponse), totalCount, page, pageSize);
    }

    public async Task<TransactionResponse?> CreateAsync(CreateTransactionRequest request)
    {
        var material = await _materialRepository.GetByIdAsync(request.MaterialId);
        if (material is null)
            throw new KeyNotFoundException($"Material with ID {request.MaterialId} not found.");

        if (!Enum.TryParse<TransactionType>(request.TransactionType, true, out var transactionType))
            throw new ArgumentException($"Invalid transaction type: '{request.TransactionType}'. Use 'Add' or 'Consume'.");

        // Business rule: stock cannot go negative
        if (transactionType == TransactionType.Consume && material.CurrentStock < request.Quantity)
            throw new InvalidOperationException(
                $"Insufficient stock. Current: {material.CurrentStock}, Requested: {request.Quantity}");

        // Use a transaction for atomicity
        await using var dbTransaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // Update stock
            material.CurrentStock = transactionType == TransactionType.Add
                ? material.CurrentStock + request.Quantity
                : material.CurrentStock - request.Quantity;

            await _materialRepository.UpdateAsync(material);

            // Record transaction
            var transaction = new StockTransaction
            {
                MaterialId = request.MaterialId,
                Quantity = request.Quantity,
                TransactionType = transactionType,
                Notes = request.Notes
            };

            var created = await _transactionRepository.CreateAsync(transaction);
            await dbTransaction.CommitAsync();

            // Warn about low stock
            if (material.CurrentStock < material.MinimumRequiredStock)
            {
                _logger.LogWarning(
                    "LOW STOCK ALERT: {MaterialName} is at {CurrentStock} units (minimum: {MinRequired})",
                    material.Name, material.CurrentStock, material.MinimumRequiredStock);
            }

            _logger.LogInformation(
                "Stock transaction recorded: {Type} {Quantity} units of {Material}. New stock: {NewStock}",
                transactionType, request.Quantity, material.Name, material.CurrentStock);

            created.Material = material;
            return MapToResponse(created);
        }
        catch
        {
            await dbTransaction.RollbackAsync();
            throw;
        }
    }

    public async Task<TransactionListResponse> GetByMaterialIdAsync(
        int materialId, int page, int pageSize)
    {
        var items = await _transactionRepository.GetByMaterialIdAsync(materialId, page, pageSize);
        var list = items.ToList();
        return new TransactionListResponse(list.Select(MapToResponse), list.Count, page, pageSize);
    }

    private static TransactionResponse MapToResponse(StockTransaction t) => new(
        t.Id, t.MaterialId, t.Material.Name, t.Material.Color,
        t.Quantity, t.TransactionType.ToString(), t.TransactionDate, t.Notes);
}
