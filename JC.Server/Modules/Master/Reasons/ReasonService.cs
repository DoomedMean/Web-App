using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Reasons
{
    public class ReasonService : IReasonService
    {
        private readonly IReasonRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public ReasonService(IReasonRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<ReasonDto>> GetAllAsync(bool isMasterPage = false)
        {
            var reasons = await _repo.GetAllAsync(isMasterPage);
            return reasons.Select(MapToDto);
        }

        public async Task<ReasonDto?> GetByIdAsync(int id)
        {
            var reason = await _repo.GetByIdAsync(id);
            if (reason == null) return null;
            return MapToDto(reason);
        }

        public async Task<ReasonDto> CreateAsync(CreateReasonDto dto)
        {
            var reasonCode = dto.ReasonCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(reasonCode))
                throw new ValidationException("Reason Code cannot be empty.");

            // Check if reason code already exists
            if (await _repo.ExistsByCodeAsync(reasonCode))
            {
                throw new InvalidOperationException($"Reason with code '{reasonCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var reason = new Reason
            {
                ReasonCode = reasonCode,
                ReasonName = dto.ReasonName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(reason);

            return MapToDto(reason);
        }

        public async Task UpdateAsync(int id, UpdateReasonDto dto)
        {
            var reason = await _repo.GetByIdAsync(id);
            if (reason == null) throw new KeyNotFoundException("Reason not found");

            if(dto.ReasonCode != null)
            {
                // Check if the new reason code already exists (excluding current reason)
                var newReasonCode = dto.ReasonCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newReasonCode))
                    throw new ValidationException("Reason Code cannot be empty.");

                if (newReasonCode != reason.ReasonCode && await _repo.ExistsByCodeAsync(newReasonCode, id))
                {
                    throw new InvalidOperationException($"Reason with code '{newReasonCode}' already exists");
                }
                reason.ReasonCode = newReasonCode;
            }

            reason.ReasonName = dto.ReasonName.Trim();
            reason.Description = dto.Description?.Trim();
            reason.isActive = dto.IsActive;
            reason.UpdatedAt = DateTime.UtcNow;
            reason.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(reason);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("Reason not found");

            await _repo.DeleteAsync(entity);
        }

        private static ReasonDto MapToDto(Reason r)
        {
            return new ReasonDto
            {
                ReasonID = r.ReasonID,
                ReasonCode = r.ReasonCode,
                ReasonName = r.ReasonName,
                Description = r.Description,
                isActive = r.isActive
            };
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Reason not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }
    }
}
