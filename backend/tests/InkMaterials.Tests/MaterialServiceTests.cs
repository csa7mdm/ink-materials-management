using FluentAssertions;
using InkMaterials.DTOs;
using InkMaterials.Models;
using InkMaterials.Repositories;
using InkMaterials.Services;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace InkMaterials.Tests;

public class MaterialServiceTests
{
    private readonly Mock<IMaterialRepository> _mockRepo;
    private readonly Mock<ILogger<MaterialService>> _mockLogger;
    private readonly MaterialService _service;

    public MaterialServiceTests()
    {
        _mockRepo = new Mock<IMaterialRepository>();
        _mockLogger = new Mock<ILogger<MaterialService>>();
        _service = new MaterialService(_mockRepo.Object, _mockLogger.Object);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsPagedResults()
    {
        // Arrange
        var materials = new List<Material>
        {
            new() { Id = 1, Name = "Cyan", Color = "Cyan", CurrentStock = 100, MinimumRequiredStock = 50 },
            new() { Id = 2, Name = "Magenta", Color = "Magenta", CurrentStock = 80, MinimumRequiredStock = 50 }
        };
        _mockRepo.Setup(r => r.GetAllAsync(null, 1, 20, null))
                 .ReturnsAsync((materials.AsEnumerable(), 2));

        // Act
        var result = await _service.GetAllAsync(null, 1, 20);

        // Assert
        result.TotalCount.Should().Be(2);
        result.Items.Should().HaveCount(2);
        result.Page.Should().Be(1);
    }

    [Fact]
    public async Task GetByIdAsync_ExistingId_ReturnsMaterial()
    {
        // Arrange
        var material = new Material
        {
            Id = 1, Name = "Cyan", Color = "Cyan",
            CurrentStock = 100, MinimumRequiredStock = 50
        };
        _mockRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(material);

        // Act
        var result = await _service.GetByIdAsync(1);

        // Assert
        result.Should().NotBeNull();
        result!.Name.Should().Be("Cyan");
        result.IsLowStock.Should().BeFalse();
    }

    [Fact]
    public async Task GetByIdAsync_NonExistingId_ReturnsNull()
    {
        // Arrange
        _mockRepo.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((Material?)null);

        // Act
        var result = await _service.GetByIdAsync(999);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task CreateAsync_ValidRequest_CreatesMaterial()
    {
        // Arrange
        var request = new CreateMaterialRequest("UV Varnish", "Clear", 200, 30);
        _mockRepo.Setup(r => r.GetByNameAsync("UV Varnish")).ReturnsAsync((Material?)null);
        _mockRepo.Setup(r => r.CreateAsync(It.IsAny<Material>()))
                 .ReturnsAsync((Material m) => { m.Id = 1; return m; });

        // Act
        var result = await _service.CreateAsync(request);

        // Assert
        result.Name.Should().Be("UV Varnish");
        result.Color.Should().Be("Clear");
        result.CurrentStock.Should().Be(200);
    }

    [Fact]
    public async Task CreateAsync_DuplicateName_ThrowsInvalidOperationException()
    {
        // Arrange
        var existing = new Material { Id = 1, Name = "Cyan", Color = "Cyan" };
        _mockRepo.Setup(r => r.GetByNameAsync("Cyan")).ReturnsAsync(existing);

        // Act & Assert
        var act = async () => await _service.CreateAsync(
            new CreateMaterialRequest("Cyan", "Cyan", 100, 50));
        await act.Should().ThrowAsync<InvalidOperationException>()
                 .WithMessage("*already exists*");
    }

    [Fact]
    public async Task DeleteAsync_ExistingMaterial_SoftDeletes()
    {
        // Arrange
        var material = new Material { Id = 1, Name = "Cyan", IsActive = true };
        _mockRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(material);
        _mockRepo.Setup(r => r.UpdateAsync(It.IsAny<Material>()))
                 .ReturnsAsync((Material m) => m);

        // Act
        var result = await _service.DeleteAsync(1);

        // Assert
        result.Should().BeTrue();
        material.IsActive.Should().BeFalse();
    }

    [Fact]
    public async Task GetLowStockAsync_ReturnsOnlyLowStockMaterials()
    {
        // Arrange
        var lowStockMaterials = new List<Material>
        {
            new() { Id = 1, Name = "Black", CurrentStock = 20, MinimumRequiredStock = 50 }
        };
        _mockRepo.Setup(r => r.GetLowStockAsync()).ReturnsAsync(lowStockMaterials);

        // Act
        var result = await _service.GetLowStockAsync();

        // Assert
        result.Should().HaveCount(1);
        result.First().IsLowStock.Should().BeTrue();
    }
}
