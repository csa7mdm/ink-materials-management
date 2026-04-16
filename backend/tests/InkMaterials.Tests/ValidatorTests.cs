using FluentAssertions;
using FluentValidation.TestHelper;
using InkMaterials.DTOs;
using InkMaterials.Validators;
using Xunit;

namespace InkMaterials.Tests;

public class ValidatorTests
{
    [Fact]
    public void CreateMaterialRequest_EmptyName_HasValidationError()
    {
        var validator = new CreateMaterialRequestValidator();
        var model = new CreateMaterialRequest("", "Cyan", 100, 50);
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.Name);
    }

    [Fact]
    public void CreateMaterialRequest_NegativeStock_HasValidationError()
    {
        var validator = new CreateMaterialRequestValidator();
        var model = new CreateMaterialRequest("Cyan", "Cyan", -1, 50);
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.CurrentStock);
    }

    [Fact]
    public void CreateMaterialRequest_ZeroMinimumStock_HasValidationError()
    {
        var validator = new CreateMaterialRequestValidator();
        var model = new CreateMaterialRequest("Cyan", "Cyan", 100, 0);
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.MinimumRequiredStock);
    }

    [Fact]
    public void CreateMaterialRequest_ValidRequest_NoErrors()
    {
        var validator = new CreateMaterialRequestValidator();
        var model = new CreateMaterialRequest("Cyan Ink", "Cyan", 100, 50);
        var result = validator.TestValidate(model);
        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void CreateTransactionRequest_InvalidType_HasValidationError()
    {
        var validator = new CreateTransactionRequestValidator();
        var model = new CreateTransactionRequest(1, 10, "Remove", null);
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.TransactionType);
    }

    [Fact]
    public void CreateTransactionRequest_ZeroQuantity_HasValidationError()
    {
        var validator = new CreateTransactionRequestValidator();
        var model = new CreateTransactionRequest(1, 0, "Add", null);
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.Quantity);
    }

    [Fact]
    public void CreateTransactionRequest_ValidRequest_NoErrors()
    {
        var validator = new CreateTransactionRequestValidator();
        var model = new CreateTransactionRequest(1, 50, "Consume", "Daily usage");
        var result = validator.TestValidate(model);
        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void LoginRequest_EmptyUsername_HasValidationError()
    {
        var validator = new LoginRequestValidator();
        var model = new LoginRequest("", "password");
        var result = validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.Username);
    }
}
