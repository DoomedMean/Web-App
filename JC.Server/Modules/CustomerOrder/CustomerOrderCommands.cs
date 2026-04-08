using JC.Server.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore.Metadata;
using System.Data;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreateCommand
    {
        public int StoreCustomerID { get; set; }
        public Guid StoreCustomerAccountID { get; set; }
        public string ReceiverName { get; set; } = null!;
        public decimal TotalDiscount { get; set; }
        public decimal TotalPrice { get; set; }
        public decimal FinalPrice { get; set; }
        public int StoreCustomerAddressID { get; set; }
        public string Address { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public string PaymentMethod { get; set; } = null!;
        public string? Note { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? StoreCustomerOrderID { get; set; }
        public string? StoreCustomerOrderNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@StoreCustomerOrderID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@StoreCustomerOrderNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                 new SqlParameter("@StoreCustomerID", StoreCustomerID),
                 new SqlParameter("@StoreCustomerAccountID", StoreCustomerAccountID),
                 new SqlParameter("@ReceiverName", ReceiverName),
                 new SqlParameter("@TotalDiscount", TotalDiscount),
                 new SqlParameter("@TotalPrice", TotalPrice),
                 new SqlParameter("@FinalPrice", FinalPrice),
                 new SqlParameter("@StoreCustomerAddressID", StoreCustomerAddressID),
                 new SqlParameter("@Address", Address),
                 new SqlParameter("@PhoneNumber", PhoneNumber),
                 new SqlParameter("@PaymentMethod", PaymentMethod),
                 new SqlParameter("@Note", Note ?? (object)DBNull.Value),
                 new SqlParameter("@Status", Status),
                 new SqlParameter("@CreatedAt", CreatedAt),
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
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@StoreCustomerOrderID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@StoreCustomerOrderNo");

            if (IdParam?.Value != null)
                StoreCustomerOrderID = (int)IdParam.Value;
            if (NoParam?.Value != null)
                StoreCustomerOrderNo = NoParam.Value.ToString();
        }
    }

    public class DeductStockCommand
    {
        public int StoreCustomerOrderID { get; set; }
        public int LocationID { get; set; }
        public string UpdatedBy { get; set; } = null!;

        // Output parameters
        public bool? Success { get; set; }
        public string? InsufficientItemsJSON { get; set; }

        public SqlParameter[] ToSqlParameters()
        {
            var successParam = new SqlParameter
            {
                ParameterName = "@Success",
                SqlDbType = SqlDbType.Bit,
                Direction = ParameterDirection.Output
            };

            var insufficientParam = new SqlParameter
            {
                ParameterName = "@InsufficientItemsJSON",
                SqlDbType = SqlDbType.NVarChar,
                Size = -1,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                new SqlParameter("@StoreCustomerOrderID", StoreCustomerOrderID),
                new SqlParameter("@LocationID", LocationID),
                new SqlParameter("@UpdatedBy", UpdatedBy),
                successParam,
                insufficientParam
            };
        }

        public void SetOutputValues(SqlParameter[] parameters)
        {
            var successParam = Array.Find(parameters, p => p.ParameterName == "@Success");
            var insufficientParam = Array.Find(parameters, p => p.ParameterName == "@InsufficientItemsJSON");

            if (successParam?.Value != null && successParam.Value != DBNull.Value)
                Success = (bool)successParam.Value;

            if (insufficientParam?.Value != null && insufficientParam.Value != DBNull.Value)
                InsufficientItemsJSON = insufficientParam.Value.ToString();
        }
    }
}
