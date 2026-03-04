using Microsoft.Data.SqlClient;
using System.Data;

namespace JC.Server.Modules.StockAdjustments
{
    /// <summary>
    /// DTO for stored procedure parameters
    /// Makes it easier to maintain when parameters change
    /// </summary>
    public class CreateCommand
    {
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public string CreatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        // Output parameters
        public int? StockAdjustmentID { get; set; }
        public string? StockAdjustmentNo { get; set; }

        /// <summary>
        /// Convert to SqlParameter array for SP execution
        /// Centralized parameter mapping - easy to maintain!
        /// </summary>
        public SqlParameter[] ToSqlParameters()
        {
            var IdParam = new SqlParameter
            {
                ParameterName = "@StockAdjustmentID",
                SqlDbType = SqlDbType.Int,
                Direction = ParameterDirection.Output
            };

            var NoParam = new SqlParameter
            {
                ParameterName = "@StockAdjustmentNo",
                SqlDbType = SqlDbType.VarChar,
                Size = 20,
                Direction = ParameterDirection.Output
            };

            return new[]
            {
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@ReasonID", ReasonID),
                 new SqlParameter("@ReasonCode", ReasonCode),
                 new SqlParameter("@ReasonName", ReasonName),
                 new SqlParameter("@Description", Description),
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
            var IdParam = Array.Find(parameters, p => p.ParameterName == "@StockAdjustmentID");
            var NoParam = Array.Find(parameters, p => p.ParameterName == "@StockAdjustmentNo");

            if (IdParam?.Value != null)
                StockAdjustmentID = (int)IdParam.Value;

            if (NoParam?.Value != null)
                StockAdjustmentNo = NoParam.Value.ToString();
        }
    }

    public class UpdateCommand
    {
        public int StockAdjustmentID { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public DateTime CreatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
        public string DetailsJSON { get; set; } = null!;

        public SqlParameter[] ToSqlParameters()
        {
            return new[]
            {
                 new SqlParameter("@StockAdjustmentID", StockAdjustmentID),
                 new SqlParameter("@LocationID", LocationID),
                 new SqlParameter("@LocationCode", LocationCode),
                 new SqlParameter("@LocationName", LocationName),
                 new SqlParameter("@ReasonID", ReasonID),
                 new SqlParameter("@ReasonCode", ReasonCode),
                 new SqlParameter("@ReasonName", ReasonName),
                 new SqlParameter("@Description", Description),
                 new SqlParameter("@UpdatedBy", UpdatedBy),
                 new SqlParameter("@DetailsJSON", DetailsJSON)
             };
        }
    }
}
