using System;

namespace JC.Server.Modules.Master.Bins
{
    public class BinDto
    {
        public int BinID { get; set; }
        public string BinName { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }

    public class CreateBinDto
    {
        public int LocationID { get; set; }
        public string BinName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateBinDto
    {
        public int LocationID { get; set; }
        public string BinName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }
}
