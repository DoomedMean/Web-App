using JC.Server.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.SalesDeliveries
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreateCommand
    {
        public int? SalesOrderID { get; set; }
        public string? SalesOrderNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public DateTime DeliveryDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? SalesDeliveryID { get; set; }
        public string? SalesDeliveryNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@SalesDeliveryID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@SalesDeliveryNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                 new SqlParameter("@SalesOrderID", SalesOrderID),
                 new SqlParameter("@SalesOrderNo", SalesOrderNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@CustomerID", CustomerID),
                 new SqlParameter("@CustomerCode", CustomerCode),
                 new SqlParameter("@CustomerName", CustomerName),
                 new SqlParameter("@DeliveryDate", DeliveryDate),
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
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@SalesDeliveryID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@SalesDeliveryNo");

            if (IdParam?.Value != null)
                SalesDeliveryID = (int)IdParam.Value;

            if (NoParam?.Value != null)
                SalesDeliveryNo = NoParam.Value.ToString();
        }
    }

    public class UpdateCommand
    {
        public string SalesDeliveryNo { get; set; } = null!;
        public int? SalesOrderID { get; set; }
        public string? SalesOrderNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public DateTime DeliveryDate { get; set; }
        public string Status { get; set; } = null!;
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        public SqlParameter[] ToSqlParameters()
        {
            return new[]
            {
                 new SqlParameter("@SalesDeliveryNo", SalesDeliveryNo),
                 new SqlParameter("@SalesOrderID", SalesOrderID),
                 new SqlParameter("@SalesOrderNo", SalesOrderNo),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@CustomerID", CustomerID),
                 new SqlParameter("@CustomerCode", CustomerCode),
                 new SqlParameter("@CustomerName", CustomerName),
                 new SqlParameter("@DeliveryDate", DeliveryDate),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@CreatedBy", CreatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON),
             };
        }
    }
}
