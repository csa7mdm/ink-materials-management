using FluentAssertions;
using InkMaterials.Data;
using InkMaterials.DTOs;
using InkMaterials.Models;
using InkMaterials.Repositories;
using InkMaterials.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace InkMaterials.Tests;

public class StockTransactionServiceTests
{
    private readonly AppDbContext _context;
    private readonly Mock<IStockTransactionRepository> _mockTransRepo;
    private readonly Mock<IMaterialRepository> _mockMatRepo;
    private readonly Mock<ILogger<StockTransactionService>> _mockLogger;
    private readonly StockTransactionService _service;

    public StockTransactionServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _context = new AppDbContext(options);

        _mockTransRepo = new Mock<IStockTransactionRepository>();
        _mockMatRepo = new Mock<IMaterialRepository>();
        _mockLogger = new Mock<ILogger<StockTransactionService>>();
        _service = new StockTransactionService(
            _mockTransRepo.Object, _mockMatRepo.Object, _context, _mockLogger.Object);
    }

    [Fact]
    public async Task CreateAsync_ConsumeExceedsStock_ThrowsInvalidOperationException()
    {
        // Arrange
        var material = new Material
        {
            Id = 1, Name = "Cyan", CurrentStock = 10, MinimumRequiredStock = 50
        };
        _mockMatRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(material);

        var request = new CreateTransactionRequest(1, 20, "Consume", null);

        // Act & Assert
        var act = async () => await _service.CreateAsync(request);
        await act.Should().ThrowAsync<InvalidOperationException>()
                 .WithMessage("*Insufficient stock*");
    }

    [Fact]
    public async Task CreateAsync_NonExistingMaterial_ThrowsKeyNotFoundException()
    {
        // Arrange
        _mockMatRepo.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((Material?)null);

        var request = new CreateTransactionRequest(999, 10, "Add", null);

        // Act & Assert
        var act = async () => await _service.CreateAsync(request);
        await act.Should().ThrowAsync<KeyNotFoundException>();
    }

    [Fact]
    public async Task CreateAsync_InvalidTransactionType_ThrowsArgumentException()
    {
        // Arrange
        var material = new Material { Id = 1, Name = "Cyan", CurrentStock = 100 };
        _mockMatRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(material);

        var request = new CreateTransactionRequest(1, 10, "InvalidType", null);

        // Act & Assert
        var act = async () => await _service.CreateAsync(request);
        await act.Should().ThrowAsync<ArgumentException>()
                 .WithMessage("*Invalid transaction type*");
    }

    [Fact]
    public async Task GetAllAsync_WithTypeFilter_ParsesCorrectly()
    {
        // Arrange
        var transactions = new List<StockTransaction>();
        _mockTransRepo.Setup(r => r.GetAllAsync(null, TransactionType.Add, 1, 20))
                      .ReturnsAsync((transactions.AsEnumerable(), 0));

        // Act
        var result = await _service.GetAllAsync(null, "add", 1, 20);

        // Assert
        result.TotalCount.Should().Be(0);
        _mockTransRepo.Verify(r => r.GetAllAsync(null, TransactionType.Add, 1, 20), Times.Once);
    }
}
