using JC.Server.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.PurchaseOrders
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreatePurchaseOrderCommand
    {
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public int PurchaseOrderTypeID { get; set; }
        public string PurchaseOrderTypeCode { get; set; } = null!;
        public string PurchaseOrderTypeName { get; set; } = null!;
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;
        
        // Output parameters
        public int? PurchaseOrderID { get; set; }
        public string? PurchaseOrderNo { get; set; }
        
        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var poIdParam = new SqlParameter
            {
                ParameterName = "@PurchaseOrderID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };
            
            var poNoParam = new SqlParameter
            {
                ParameterName = "@PurchaseOrderNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };
            
            return new[]
            {
                new SqlParameter("@SupplierID", SupplierID),
                new SqlParameter("@SupplierCode", SupplierCode),
                new SqlParameter("@SupplierName", SupplierName),
                new SqlParameter("@PurchaseOrderTypeID", PurchaseOrderTypeID),
                new SqlParameter("@PurchaseOrderTypeCode", PurchaseOrderTypeCode),
                new SqlParameter("@PurchaseOrderTypeName", PurchaseOrderTypeName),
                new SqlParameter("@OrderDate", OrderDate),
                new SqlParameter("@Status", Status),
                new SqlParameter("@CreatedBy", CreatedBy),
                new SqlParameter("@DetailsJSON", DetailsJSON),
                poIdParam,
                poNoParam
            };
        }
        
        /// <summary>
        /// Update DTO with output parameter values
        /// </summary>
        public void SetOutputValues(SqlParameter[] parameters)
        {
            var poIdParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseOrderID");
            var poNoParam = Array.Find(parameters, p => p.ParameterName == "@PurchaseOrderNo");
            
            if (poIdParam?.Value != null)
                PurchaseOrderID = (int)poIdParam.Value;
                
            if (poNoParam?.Value != null)
                PurchaseOrderNo = poNoParam.Value.ToString();
        }
    }
    
    public class UpdatePurchaseOrderCommand
    {
        public int PurchaseOrderID { get; set; }
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public int PurchaseOrderTypeID { get; set; }
        public string PurchaseOrderTypeCode { get; set; } = null!;
        public string PurchaseOrderTypeName { get; set; } = null!;
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public string UpdatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;
        
        public SqlParameter[] ToSqlParameters()
        {
            return new[]
            {
                new SqlParameter("@PurchaseOrderID", PurchaseOrderID),
                new SqlParameter("@SupplierID", SupplierID),
                new SqlParameter("@SupplierCode", SupplierCode),
                new SqlParameter("@SupplierName", SupplierName),
                new SqlParameter("@PurchaseOrderTypeID", PurchaseOrderTypeID),
                new SqlParameter("@PurchaseOrderTypeCode", PurchaseOrderTypeCode),
                new SqlParameter("@PurchaseOrderTypeName", PurchaseOrderTypeName),
                new SqlParameter("@OrderDate", OrderDate),
                new SqlParameter("@Status", Status),
                new SqlParameter("@UpdatedBy", UpdatedBy),
                new SqlParameter("@DetailsJSON", DetailsJSON)
            };
        }
    }
}
