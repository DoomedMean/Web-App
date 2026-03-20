using ClosedXML.Excel;
using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.UoMs
{
    public class UoMService : IUoMService
    {
        private readonly IUoMRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public UoMService(IUoMRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<UoMDto>> GetAllAsync(bool isMasterPage = false)
        {
            var uoms = await _repo.GetAllAsync(isMasterPage);

            return uoms.Select(MapToDto);
        }

        public async Task<UoMDto?> GetByIdAsync(int id)
        {
            var uom = await _repo.GetByIdAsync(id);
            if (uom == null) return null;
            return MapToDto(uom);
        }

        public async Task<UoMDto> CreateAsync(CreateUoMDto dto)
        {
            var uomCode = dto.UomCode?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(uomCode))
                throw new ValidationException("UoM Code cannot be empty.");

            // Check if UOM code already exists
            if (await _repo.ExistsByCodeAsync(uomCode))
            {
                throw new InvalidOperationException($"UoM code '{uomCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var uom = new UoM
            {
                UomCode = uomCode,
                UomName = dto.UomName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
            };

            await _repo.AddAsync(uom);

            return MapToDto(uom);
        }

        public async Task UpdateAsync(int id, UpdateCategoryDto dto)
        {
            var uom = await _repo.GetByIdAsync(id);
            if (uom == null) throw new KeyNotFoundException("UoM not found");

            // Check if the new UoM code already exists (excluding current UoM)
            if (dto.UomCode != null)
            {
                var newUomCode = dto.UomCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newUomCode))
                    throw new ValidationException("UoM Code cannot be empty.");

                if (newUomCode != uom.UomCode && await _repo.ExistsByCodeAsync(newUomCode, id))
                {
                    throw new InvalidOperationException($"UoM code '{newUomCode}' already exists");
                }
                uom.UomCode = newUomCode;
            }

            uom.UomName = dto.UomName?.Trim() ?? uom.UomName;
            uom.Description = dto.Description?.Trim() ?? uom.Description;
            uom.isActive = dto.IsActive ?? uom.isActive;
            uom.UpdatedAt = DateTime.UtcNow;
            uom.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(uom);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("UoM not found");

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("UoM not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static UoMDto MapToDto(UoM u)
        {
            return new UoMDto
            {
                UomID = u.UomID,
                UomCode = u.UomCode,
                UomName = u.UomName,
                Description = u.Description,
                IsActive = u.isActive
            };
        }

        public async Task BulkUpdateAsync(Stream fileStream)
        {
            var list = new List<UpdateCategoryDto>();

            using var workbook = new XLWorkbook(fileStream);

            // Check if UoM sheet exists
            if (!workbook.Worksheets.Contains("UoM"))
            {
                throw new InvalidOperationException("Excel file does not contain 'UoM' sheet");
            }

            var worksheet = workbook.Worksheet("UoM");
            var range = worksheet.RangeUsed();

            // Check if the worksheet has any used cells
            if (range == null)
            {
                throw new InvalidOperationException("UoM sheet is empty");
            }

            var rows = range.RowsUsed().Skip(1); // Skip header row

            foreach (var row in rows)
            {
                // Read cell values
                var code = row.Cell(1).GetString().Trim();
                var name = row.Cell(2).GetString().Trim();
                var description = row.Cell(3).GetString().Trim();
                var isActiveValue = row.Cell(4).GetString().Trim();

                // Skip empty rows
                if (string.IsNullOrWhiteSpace(code))
                    continue;

                // Parse isActive (1 = true, 0 = false)
                bool? isActive = null;
                if (!string.IsNullOrWhiteSpace(isActiveValue))
                {
                    if (int.TryParse(isActiveValue, out int activeInt))
                    {
                        isActive = activeInt == 1;
                    }
                }

                // Create DTO
                var dto = new UpdateCategoryDto
                {
                    UomCode = code,
                    UomName = string.IsNullOrWhiteSpace(name) ? null : name,
                    Description = string.IsNullOrWhiteSpace(description) ? null : description,
                    IsActive = isActive
                };

                list.Add(dto);
            }

            var duplicates = list
                                .GroupBy(x => x.UomCode?.Trim().ToUpperInvariant())
                                .Where(g => !string.IsNullOrWhiteSpace(g.Key) && g.Count() > 1)
                                .Select(g => g.Key)
                                .ToList();

            if (duplicates.Any())
            {
                throw new InvalidOperationException(
                    $"Duplicate UoM codes found in Excel file: {string.Join(", ", duplicates)}");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            foreach (var row in list)
            {
                var code = row.UomCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(code)) continue;

                var entity = await _repo.GetByCodeAsync(code);

                if (entity != null)
                {
                    entity.UomName = row.UomName ?? entity.UomName;
                    entity.Description = row.Description ?? entity.Description;
                    entity.isActive = row.IsActive ?? entity.isActive;
                    entity.UpdatedBy = currentUserName;
                    entity.UpdatedAt = now;

                    await _repo.UpdateAsync(entity);
                }
                else
                {
                    var newUom = new UoM()
                    {
                        UomCode = code,
                        UomName = row.UomName ?? string.Empty,
                        Description = row.Description,
                        isActive = row.IsActive ?? true,
                        CreatedAt = now,
                        CreatedBy = currentUserName,
                        UpdatedAt = now,
                        UpdatedBy = currentUserName
                    };

                    await _repo.AddAsync(newUom);
                }
            }
        }
    }
}
