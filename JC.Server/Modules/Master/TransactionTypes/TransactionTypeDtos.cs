using System;

namespace JC.Server.Modules.Master.TransactionTypes
{
    public class TransactionTypeDto
    {
        public int TransactionTypeID { get; set; }
        public string TransactionTypeCode { get; set; } = null!;
        public string TransactionTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool AffectStock { get; set; }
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
