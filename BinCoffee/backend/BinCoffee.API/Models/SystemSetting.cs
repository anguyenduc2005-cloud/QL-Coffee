using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BinCoffee.API.Models
{
    [Table("SystemSettings")]
    public class SystemSetting
    {
        [Key]
        public int SystemSettingId { get; set; }

        [Required]
        [MaxLength(100)]
        public string SettingGroup { get; set; } = string.Empty;

        [Required]
        [MaxLength(150)]
        public string SettingKey { get; set; } = string.Empty;

        public string? SettingValue { get; set; }

        [Required]
        [MaxLength(30)]
        public string DataType { get; set; } = "string";

        public DateTime UpdatedAt { get; set; } = DateTime.Now;
    }
}