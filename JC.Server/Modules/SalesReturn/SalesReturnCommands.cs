using JC.Server.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.SalesReturns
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
        public int? SalesDeliveryID { get; set; }
        public string? SalesDeliveryNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? SalesReturnID { get; set; }
        public string? SalesReturnNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@SalesReturnID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@SalesReturnNo",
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
                 new SqlParameter("@SalesDeliveryID", SalesDeliveryID),
                 new SqlParameter("@SalesDeliveryNo", SalesDeliveryNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@CustomerID", CustomerID),
                 new SqlParameter("@CustomerCode", CustomerCode),
                 new SqlParameter("@CustomerName", CustomerName),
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
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@SalesReturnID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@SalesReturnNo");

            if (IdParam?.Value != null)
                SalesReturnID = (int)IdParam.Value;
            if (NoParam?.Value != null)
                SalesReturnNo = NoParam.Value.ToString();
        }
    }

    public class UpdateCommand
    {
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
        public string? Description { get; set; }
        public int SalesReturnID { get; set; }
        public int? SalesDeliveryID { get; set; }
        public string? SalesDeliveryNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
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
                 new SqlParameter("@SalesReturnID", SalesReturnID),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@CustomerID", CustomerID),
                 new SqlParameter("@CustomerCode", CustomerCode),
                 new SqlParameter("@CustomerName", CustomerName),
                 new SqlParameter("@ReturnDate", ReturnDate),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@UpdatedBy", UpdatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON)
             };
        }
    }
}
