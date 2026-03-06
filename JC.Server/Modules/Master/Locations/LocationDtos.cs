using System;

namespace JC.Server.Modules.Master.Locations
{
    public class LocationDto
    {
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateLocationDto
    {
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateLocationDto
    {
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }
}
