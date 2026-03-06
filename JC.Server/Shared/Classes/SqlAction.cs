using JC.Server.Data;
using JC.Server.Modules.Master.Reasons;
using JC.Server.Services;
using JC.Server.Shared.DTOs;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Shared.Classes
{
    public class SqlAction
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<SqlAction> _logger;
        private readonly ICurrentUserService _currentUser;
        private readonly IReasonRepository _reasonRepo;

        public SqlAction(AppDbContext context, ILogger<SqlAction> logger, ICurrentUserService currentUser, IReasonRepository reasonRepo)
        {
            _context = context;
            _logger = logger;
            _currentUser = currentUser;
            _reasonRepo = reasonRepo;
        }
        public class VoidCommand
        {
            public int ID { get; set; }
            public int ReasonID { get; set; }
            public string ReasonCode { get; set; } = null!;
            public string ReasonName { get; set; } = null!;
            public string? Description { get; set; }
            public string VoidBy { get; set; } = null!;

            public SqlParameter[] ToSqlParameters()
            {
                return new[]
                {
                 new SqlParameter("@ID", ID),
                 new SqlParameter("@ReasonID", ReasonID),
                 new SqlParameter("@ReasonCode", ReasonCode),
                 new SqlParameter("@ReasonName", ReasonName),
                 new SqlParameter("@Description", (object?)Description ?? DBNull.Value),
                 new SqlParameter("@VoidBy", VoidBy),
             };
            }
        }

        public async Task VoidAsync(string module, string spName, int id, VoidRequest dto)
        {
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var currentUserName = _currentUser.GetCurrentUserName();

            var reason = await _reasonRepo.GetByIdAsync(dto.ReasonId);
            if (reason == null)
                throw new KeyNotFoundException($"Reason {dto.ReasonId} not found");

            string? description = string.IsNullOrWhiteSpace(dto.Description?.Trim()) ? null : dto.Description.Trim();

            // BETTER: Use Command DTO for maintainability

            // Create command with type-safe properties
            var command = new VoidCommand
            {
                ID = id,
                ReasonID = dto.ReasonId,
                ReasonCode = reason.ReasonCode,
                ReasonName = reason.ReasonName,
                Description = description,
                VoidBy = currentUserName
            };

            try
            {
                // Execute stored procedure
                var sql = "EXEC " + spName + " @ID, @ReasonID, @ReasonCode, @ReasonName, @Description, @VoidBy";

                await _context.Database.ExecuteSqlRawAsync(
                    sql,
                    command.ToSqlParameters()
                );
            }
            catch (Exception ex)
            {
                // IMPORTANT: Log to application log (MongoDB/file) for technical debugging
                // This is DIFFERENT from DocumentCreationAudit table (business audit)

                // Application log captures:
                // - Full stack trace
                // - Exception details
                // - Request context
                // - For developer debugging
                _logger.LogError(ex,
                    "Failed to void {Module}. ID: {ID}, ReasonID: {ReasonID}, ReasonCode: {ReasonCode}, ReasonName: {ReasonName}, Description: {Description}, VoidBy: {VoidBy}",
                    module, id, dto.ReasonId, reason.ReasonCode, reason.ReasonName, description, currentUserName
                );

                // DocumentCreationAudit table already logged (by SP):
                // - Business audit trail
                // - Who/When/What
                // - For compliance/finance

                // Both logs serve different purposes:
                // - Application log: Technical debugging (developers)
                // - Audit table: Business compliance (auditors)

                throw new InvalidOperationException($"Failed to void {module}. {ex.Message}");
            }
        }
    }
}
