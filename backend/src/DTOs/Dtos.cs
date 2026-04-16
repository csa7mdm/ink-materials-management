namespace InkMaterials.DTOs;

// === Auth ===
public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string Username, string Role, DateTime ExpiresAt);
public record UserProfile(int Id, string Username, string Role, DateTime CreatedAt);

// === Materials ===
public record CreateMaterialRequest(string Name, string Color, int CurrentStock, int MinimumRequiredStock);
public record UpdateMaterialRequest(string Name, string Color, int MinimumRequiredStock);

public record MaterialResponse(
    int Id,
    string Name,
    string Color,
    int CurrentStock,
    int MinimumRequiredStock,
    bool IsLowStock,
    bool IsActive,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record MaterialListResponse(
    IEnumerable<MaterialResponse> Items,
    int TotalCount,
    int Page,
    int PageSize
);

// === Transactions ===
public record CreateTransactionRequest(int MaterialId, int Quantity, string TransactionType, string? Notes);

public record TransactionResponse(
    int Id,
    int MaterialId,
    string MaterialName,
    string MaterialColor,
    int Quantity,
    string TransactionType,
    DateTime TransactionDate,
    string? Notes
);

public record TransactionListResponse(
    IEnumerable<TransactionResponse> Items,
    int TotalCount,
    int Page,
    int PageSize
);

// === Common ===
public record ErrorResponse(string Message, IDictionary<string, string[]>? Errors = null);
