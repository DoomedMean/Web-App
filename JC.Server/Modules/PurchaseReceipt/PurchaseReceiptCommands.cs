using JC.Server.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.PurchaseReceipts
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreateCommand
    {
        public string? SupplierInvoiceNo { get; set; }
        public int PurchaseOrderID { get; set; }
        public string PurchaseOrderNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public DateTime ReceiptDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? PurchaseReceiptID { get; set; }
        public string? PurchaseReceiptNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@PurchaseReceiptID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@PurchaseReceiptNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                 new SqlParameter("@SupplierInvoiceNo", SupplierInvoiceNo),
                 new SqlParameter("@PurchaseOrderID", PurchaseOrderID),
                 new SqlParameter("@PurchaseOrderNo", PurchaseOrderNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@SupplierID", SupplierID),
                 new SqlParameter("@SupplierCode", SupplierCode),
                 new SqlParameter("@SupplierName", SupplierName),
                 new SqlParameter("@ReceiptDate", ReceiptDate),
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
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseReceiptID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseReceiptNo");

            if (IdParam?.Value != null)
                PurchaseReceiptID = (int)IdParam.Value;

            if (NoParam?.Value != null)
                PurchaseReceiptNo = NoParam.Value.ToString();
        }
    }

    public class UpdateCommand
    {
        public int PurchaseReceiptID { get; set; }
        public string? SupplierInvoiceNo { get; set; }
        public int PurchaseOrderID { get; set; }
        public string PurchaseOrderNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public DateTime ReceiptDate { get; set; }
        public string Status { get; set; } = null!;
        public string UpdatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        public SqlParameter[] ToSqlParameters()
        {
            return new[]
            {
                 new SqlParameter("@PurchaseReceiptID", PurchaseReceiptID),
                 new SqlParameter("@SupplierInvoiceNo", SupplierInvoiceNo),
                 new SqlParameter("@PurchaseOrderID", PurchaseOrderID),
                 new SqlParameter("@PurchaseOrderNo", PurchaseOrderNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@SupplierID", SupplierID),
                 new SqlParameter("@SupplierCode", SupplierCode),
                 new SqlParameter("@SupplierName", SupplierName),
                 new SqlParameter("@ReceiptDate", ReceiptDate),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@UpdatedBy", UpdatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON)
             };
        }
    }
}
