namespace BinCoffee.API.DTOs
{
    public class SystemSettingItemDto
    {
        public int SystemSettingId { get; set; }
        public string SettingGroup { get; set; } = string.Empty;
        public string SettingKey { get; set; } = string.Empty;
        public string? SettingValue { get; set; }
        public string DataType { get; set; } = "string";
        public DateTime UpdatedAt { get; set; }
    }

    public class SystemSettingGroupDto
    {
        public string SettingGroup { get; set; } = string.Empty;
        public List<SystemSettingItemDto> Items { get; set; } = new();
    }

    public class UpdateSystemSettingItemDto
    {
        public string SettingGroup { get; set; } = string.Empty;
        public string SettingKey { get; set; } = string.Empty;
        public string? SettingValue { get; set; }
        public string DataType { get; set; } = "string";
    }

    public class UpdateSystemSettingsRequest
    {
        public List<UpdateSystemSettingItemDto> Items { get; set; } = new();
    }

    public class UpdateSystemSettingGroupRequest
    {
        public List<UpdateSystemSettingItemDto> Items { get; set; } = new();
    }
}