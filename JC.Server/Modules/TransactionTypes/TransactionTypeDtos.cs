using System;

namespace JC.Server.Modules.TransactionTypes
{
    public class TransactionTypeDto
    {
        public int TransactionTypeID { get; set; }
        public string TransactionTypeCode { get; set; } = null!;
        public string TransactionTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool AffectStock { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateTransactionTypeDto
    {
        public string TransactionTypeCode { get; set; } = null!;
        public string TransactionTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool AffectStock { get; set; }
    }

    public class UpdateTransactionTypeDto
    {
        public string TransactionTypeCode { get; set; } = null!;
        public string TransactionTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool AffectStock { get; set; }
    }
}
