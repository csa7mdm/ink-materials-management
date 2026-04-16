using InkMaterials.Data;
using InkMaterials.Models;
using Microsoft.EntityFrameworkCore;

namespace InkMaterials.Repositories;

// === Interfaces ===

public interface IMaterialRepository
{
    Task<(IEnumerable<Material> Items, int TotalCount)> GetAllAsync(
        string? search, int page, int pageSize, bool? lowStockOnly = null);
    Task<Material?> GetByIdAsync(int id);
    Task<Material?> GetByNameAsync(string name);
    Task<Material> CreateAsync(Material material);
    Task<Material> UpdateAsync(Material material);
    Task<IEnumerable<Material>> GetLowStockAsync();
}

public interface IStockTransactionRepository
{
    Task<(IEnumerable<StockTransaction> Items, int TotalCount)> GetAllAsync(
        int? materialId, TransactionType? type, int page, int pageSize);
    Task<StockTransaction> CreateAsync(StockTransaction transaction);
    Task<IEnumerable<StockTransaction>> GetByMaterialIdAsync(int materialId, int page, int pageSize);
}

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByIdAsync(int id);
}

// === Implementations ===

public class MaterialRepository : IMaterialRepository
{
    private readonly AppDbContext _context;

    public MaterialRepository(AppDbContext context) => _context = context;

    public async Task<(IEnumerable<Material> Items, int TotalCount)> GetAllAsync(
        string? search, int page, int pageSize, bool? lowStockOnly = null)
    {
        var query = _context.Materials.Where(m => m.IsActive);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.ToLower();
            query = query.Where(m =>
                m.Name.ToLower().Contains(term) ||
                m.Color.ToLower().Contains(term));
        }

        if (lowStockOnly == true)
        {
            query = query.Where(m => m.CurrentStock < m.MinimumRequiredStock);
        }

        var totalCount = await query.CountAsync();
        var items = await query
            .OrderBy(m => m.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Material?> GetByIdAsync(int id)
        => await _context.Materials.FirstOrDefaultAsync(m => m.Id == id && m.IsActive);

    public async Task<Material?> GetByNameAsync(string name)
        => await _context.Materials.FirstOrDefaultAsync(m => m.Name.ToLower() == name.ToLower() && m.IsActive);

    public async Task<Material> CreateAsync(Material material)
    {
        _context.Materials.Add(material);
        await _context.SaveChangesAsync();
        return material;
    }

    public async Task<Material> UpdateAsync(Material material)
    {
        material.UpdatedAt = DateTime.UtcNow;
        _context.Materials.Update(material);
        await _context.SaveChangesAsync();
        return material;
    }

    public async Task<IEnumerable<Material>> GetLowStockAsync()
        => await _context.Materials
            .Where(m => m.IsActive && m.CurrentStock < m.MinimumRequiredStock)
            .OrderBy(m => m.CurrentStock)
            .ToListAsync();
}

public class StockTransactionRepository : IStockTransactionRepository
{
    private readonly AppDbContext _context;

    public StockTransactionRepository(AppDbContext context) => _context = context;

    public async Task<(IEnumerable<StockTransaction> Items, int TotalCount)> GetAllAsync(
        int? materialId, TransactionType? type, int page, int pageSize)
    {
        var query = _context.StockTransactions
            .Include(t => t.Material)
            .AsQueryable();

        if (materialId.HasValue)
            query = query.Where(t => t.MaterialId == materialId.Value);

        if (type.HasValue)
            query = query.Where(t => t.TransactionType == type.Value);

        var totalCount = await query.CountAsync();
        var items = await query
            .OrderByDescending(t => t.TransactionDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<StockTransaction> CreateAsync(StockTransaction transaction)
    {
        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();
        return transaction;
    }

    public async Task<IEnumerable<StockTransaction>> GetByMaterialIdAsync(
        int materialId, int page, int pageSize)
        => await _context.StockTransactions
            .Include(t => t.Material)
            .Where(t => t.MaterialId == materialId)
            .OrderByDescending(t => t.TransactionDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
}

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context) => _context = context;

    public async Task<User?> GetByUsernameAsync(string username)
        => await _context.Users.FirstOrDefaultAsync(u => u.Username.ToLower() == username.ToLower());

    public async Task<User?> GetByIdAsync(int id)
        => await _context.Users.FindAsync(id);
}
