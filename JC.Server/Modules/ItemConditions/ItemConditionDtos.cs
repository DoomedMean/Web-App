using System;

namespace JC.Server.Modules.ItemConditions
{
    public class ItemConditionDto
    {
        public int ItemConditionID { get; set; }
        public string ItemConditionCode { get; set; } = null!;
        public string ItemConditionName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateItemConditionDto
    {
        public string ItemConditionCode { get; set; } = null!;
        public string ItemConditionName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; } = true;
    }

    public class UpdateItemConditionDto
    {
        public string ItemConditionCode { get; set; } = null!;
        public string ItemConditionName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }
}
