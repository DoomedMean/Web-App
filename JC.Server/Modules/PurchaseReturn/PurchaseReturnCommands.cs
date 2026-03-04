using JC.Server.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.PurchaseReturns
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreateCommand
    {
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
        public string? Description { get; set; }
        public int PurchaseReceiptID { get; set; }
        public string PurchaseReceiptNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? PurchaseReturnID { get; set; }
        public string? PurchaseReturnNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@PurchaseReturnID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@PurchaseReturnNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                 new SqlParameter("@TaxAmount", TaxAmount),
                 new SqlParameter("@TaxAmountInPercent", TaxAmountInPercent),
                 new SqlParameter("@ShippingCost", ShippingCost),
                 new SqlParameter("@OtherCost", OtherCost),
                 new SqlParameter("@Description", Description),
                 new SqlParameter("@PurchaseReceiptID", PurchaseReceiptID),
                 new SqlParameter("@PurchaseReceiptNo", PurchaseReceiptNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@SupplierID", SupplierID),
                 new SqlParameter("@SupplierCode", SupplierCode),
                 new SqlParameter("@SupplierName", SupplierName),
                 new SqlParameter("@ReturnDate", ReturnDate),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@CreatedBy", CreatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON),
                 IdParam,
                 NoParam
             };
        }

        /// <summary>
        /// Update DTO with output parameter values
        /// </summary>
        public void SetOutputValues(SqlParameter[] parameters)
        {
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseReturnID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseReturnNo");

            if (IdParam?.Value != null)
                PurchaseReturnID = (int)IdParam.Value;
            if (NoParam?.Value != null)
                PurchaseReturnNo = NoParam.Value.ToString();
        }
    }

    public class UpdateCommand
    {
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
        public string? Description { get; set; }
        public int PurchaseReturnID { get; set; }
        public int PurchaseReceiptID { get; set; }
        public string PurchaseReceiptNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = null!;
        public string UpdatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        public SqlParameter[] ToSqlParameters()
        {
            return new[]
            {
                 new SqlParameter("@TaxAmount", TaxAmount),
                 new SqlParameter("@TaxAmountInPercent", TaxAmountInPercent),
                 new SqlParameter("@ShippingCost", ShippingCost),
                 new SqlParameter("@OtherCost", OtherCost),
                 new SqlParameter("@Description", Description),
                 new SqlParameter("@PurchaseReturnID", PurchaseReturnID),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@SupplierID", SupplierID),
                 new SqlParameter("@SupplierCode", SupplierCode),
                 new SqlParameter("@SupplierName", SupplierName),
                 new SqlParameter("@ReturnDate", ReturnDate),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@UpdatedBy", UpdatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON)
             };
        }
    }
}
