using BinCoffee.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Data
{
    public static class DataSeeder
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            await SeedCategoriesAsync(context);
            await SeedMenuItemsAsync(context);
            await SeedTablesAsync(context);
            await SeedInventoryAsync(context);
            await SeedPromotionsAsync(context);
            await SeedPromotionUsagesAsync(context);
            await SeedLoyalCustomersAsync(context);
            await SeedSystemSettingsAsync(context);
            await SeedShiftReportsAsync(context);
        }

        private static async Task SeedCategoriesAsync(AppDbContext context)
        {
            if (await context.Categories.AnyAsync())
                return;

            var categories = new List<Category>
            {
                new Category
                {
                    CategoryName = "Cà phê",
                    Description = "Đồ uống cà phê"
                },
                new Category
                {
                    CategoryName = "Trà",
                    Description = "Các loại trà"
                },
                new Category
                {
                    CategoryName = "Bánh",
                    Description = "Bánh ngọt và bánh mặn"
                },
                new Category
                {
                    CategoryName = "Khác",
                    Description = "Danh mục khác"
                }
            };

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();
        }

        private static async Task SeedMenuItemsAsync(AppDbContext context)
        {
            if (await context.MenuItems.AnyAsync())
                return;

            var coffeeId = await context.Categories
                .Where(x => x.CategoryName == "Cà phê")
                .Select(x => x.CategoryId)
                .FirstOrDefaultAsync();

            var teaId = await context.Categories
                .Where(x => x.CategoryName == "Trà")
                .Select(x => x.CategoryId)
                .FirstOrDefaultAsync();

            var cakeId = await context.Categories
                .Where(x => x.CategoryName == "Bánh")
                .Select(x => x.CategoryId)
                .FirstOrDefaultAsync();

            var otherId = await context.Categories
                .Where(x => x.CategoryName == "Khác")
                .Select(x => x.CategoryId)
                .FirstOrDefaultAsync();

            var menuItems = new List<MenuItem>
            {
                new MenuItem
                {
                    ItemName = "Cà phê sữa đá",
                    Description = "Cà phê đậm vị, thêm sữa đặc",
                    Price = 29000,
                    CategoryId = coffeeId,
                    ImageUrl = "/images/ca-phe-sua-da.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Latte",
                    Description = "Espresso pha cùng sữa tươi mềm mịn",
                    Price = 42000,
                    CategoryId = coffeeId,
                    ImageUrl = "/images/latte.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Cappuccino",
                    Description = "Cà phê cappuccino với lớp foam bồng bềnh",
                    Price = 45000,
                    CategoryId = coffeeId,
                    ImageUrl = "/images/cappuccino.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Cold Brew",
                    Description = "Cà phê ủ lạnh thanh mát, ít chua",
                    Price = 39000,
                    CategoryId = coffeeId,
                    ImageUrl = "/images/cold-brew.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Trà đào",
                    Description = "Trà đào thơm mát",
                    Price = 35000,
                    CategoryId = teaId,
                    ImageUrl = "/images/tra-dao.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "7Up",
                    Description = "Nước ngọt có ga",
                    Price = 18000,
                    CategoryId = otherId,
                    ImageUrl = "/images/7up.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Bánh tráng cuốn",
                    Description = "Bánh tráng cuốn sốt đặc biệt",
                    Price = 25000,
                    CategoryId = cakeId,
                    ImageUrl = "/images/banh-trang-cuon.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Bánh tráng nướng",
                    Description = "Bánh tráng nướng giòn thơm",
                    Price = 30000,
                    CategoryId = cakeId,
                    ImageUrl = "/images/banh-trang-nuong.jpg",
                    Status = "available"
                },
                new MenuItem
                {
                    ItemName = "Bánh tráng phô mai",
                    Description = "Bánh tráng phô mai béo ngậy",
                    Price = 32000,
                    CategoryId = cakeId,
                    ImageUrl = "/images/banh-trang-pho-mai.jpg",
                    Status = "available"
                }
            };

            context.MenuItems.AddRange(menuItems);
            await context.SaveChangesAsync();
        }

        private static async Task SeedTablesAsync(AppDbContext context)
        {
            if (await context.Tables.AnyAsync())
                return;

            var tables = new List<Table>
            {
                // Tầng 1 - 4 bàn
                new Table
                {
                    TableName = "Bàn 1",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 1"
                },
                new Table
                {
                    TableName = "Bàn 2",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 1"
                },
                new Table
                {
                    TableName = "Bàn 3",
                    Capacity = 6,
                    Status = "available",
                    Area = "Tầng 1"
                },
                new Table
                {
                    TableName = "Bàn 4",
                    Capacity = 6,
                    Status = "available",
                    Area = "Tầng 1"
                },

                // Tầng 2 - 5 bàn
                new Table
                {
                    TableName = "Bàn 5",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 2"
                },
                new Table
                {
                    TableName = "Bàn 6",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 2"
                },
                new Table
                {
                    TableName = "Bàn 7",
                    Capacity = 6,
                    Status = "available",
                    Area = "Tầng 2"
                },
                new Table
                {
                    TableName = "Bàn 8",
                    Capacity = 6,
                    Status = "available",
                    Area = "Tầng 2"
                },
                new Table
                {
                    TableName = "Bàn 9",
                    Capacity = 8,
                    Status = "available",
                    Area = "Tầng 2"
                },

                // Tầng 3 - 4 bàn
                new Table
                {
                    TableName = "Bàn 10",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 3"
                },
                new Table
                {
                    TableName = "Bàn 11",
                    Capacity = 4,
                    Status = "available",
                    Area = "Tầng 3"
                },
                new Table
                {
                    TableName = "Bàn 12",
                    Capacity = 6,
                    Status = "available",
                    Area = "Tầng 3"
                },
                new Table
                {
                    TableName = "Bàn 13",
                    Capacity = 8,
                    Status = "available",
                    Area = "Tầng 3"
                }
            };

            context.Tables.AddRange(tables);
            await context.SaveChangesAsync();
        }

        private static async Task SeedInventoryAsync(AppDbContext context)
        {
            if (await context.InventoryItems.AnyAsync())
                return;

            var inventoryItems = new List<InventoryItem>
            {
                new InventoryItem
                {
                    ItemName = "Cà phê hạt Robusta",
                    Sku = "CF-001",
                    Category = "Cà phê",
                    StockQuantity = 45,
                    Unit = "kg",
                    MinStockLevel = 20,
                    MaxStockLevel = 100,
                    CostPrice = 120000,
                    StorageLocation = "Kho A - Kệ 1",
                    Status = "in_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Cà phê hạt Arabica",
                    Sku = "CF-002",
                    Category = "Cà phê",
                    StockQuantity = 15,
                    Unit = "kg",
                    MinStockLevel = 15,
                    MaxStockLevel = 50,
                    CostPrice = 180000,
                    StorageLocation = "Kho A - Kệ 2",
                    Status = "low_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Sữa đặc Ông Thọ",
                    Sku = "ML-001",
                    Category = "Sữa",
                    StockQuantity = 120,
                    Unit = "hộp",
                    MinStockLevel = 50,
                    MaxStockLevel = 200,
                    CostPrice = 25000,
                    StorageLocation = "Kho B - Tủ lạnh",
                    Status = "in_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Sữa tươi không đường",
                    Sku = "ML-002",
                    Category = "Sữa",
                    StockQuantity = 8,
                    Unit = "hộp",
                    MinStockLevel = 20,
                    MaxStockLevel = 100,
                    CostPrice = 18000,
                    StorageLocation = "Kho B - Tủ lạnh",
                    Status = "low_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Siro vanilla",
                    Sku = "SR-001",
                    Category = "Siro",
                    StockQuantity = 24,
                    Unit = "chai",
                    MinStockLevel = 10,
                    MaxStockLevel = 50,
                    CostPrice = 85000,
                    StorageLocation = "Kho C - Kệ 1",
                    Status = "in_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Trà đào túi lọc",
                    Sku = "TR-001",
                    Category = "Trà",
                    StockQuantity = 30,
                    Unit = "hộp",
                    MinStockLevel = 10,
                    MaxStockLevel = 60,
                    CostPrice = 55000,
                    StorageLocation = "Kho C - Kệ 2",
                    Status = "in_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Trân châu đen",
                    Sku = "TP-001",
                    Category = "Topping",
                    StockQuantity = 12,
                    Unit = "kg",
                    MinStockLevel = 8,
                    MaxStockLevel = 40,
                    CostPrice = 60000,
                    StorageLocation = "Kho D - Kệ 1",
                    Status = "in_stock",
                    CreatedAt = DateTime.Now
                },
                new InventoryItem
                {
                    ItemName = "Bột cacao",
                    Sku = "OT-001",
                    Category = "Khác",
                    StockQuantity = 0,
                    Unit = "kg",
                    MinStockLevel = 5,
                    MaxStockLevel = 20,
                    CostPrice = 140000,
                    StorageLocation = "Kho E - Kệ 1",
                    Status = "out_of_stock",
                    CreatedAt = DateTime.Now
                }
            };

            context.InventoryItems.AddRange(inventoryItems);
            await context.SaveChangesAsync();
        }

        private static async Task SeedPromotionsAsync(AppDbContext context)
        {
            if (await context.Promotions.AnyAsync())
                return;

            var promotions = new List<Promotion>
            {
                new Promotion
                {
                    Code = "WELCOME10",
                    Title = "Khuyến mãi chào mừng",
                    Description = "Giảm 10% cho hóa đơn đầu tiên",
                    PromotionType = "percent",
                    DiscountValue = 10,
                    MinOrderValue = 100000,
                    MaxDiscountValue = 50000,
                    BuyQuantity = 0,
                    FreeQuantity = 0,
                    StartDate = DateTime.Now.AddMonths(-1),
                    EndDate = DateTime.Now.AddMonths(2),
                    UsageCount = 245,
                    UsageLimit = 1000,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddDays(-20)
                },
                new Promotion
                {
                    Code = "FREEDRINK",
                    Title = "Mua 2 tặng 1",
                    Description = "Mua 2 đồ uống bất kỳ, tặng 1 đồ uống miễn phí",
                    PromotionType = "buy_x_get_y",
                    DiscountValue = 0,
                    MinOrderValue = 0,
                    MaxDiscountValue = 0,
                    BuyQuantity = 2,
                    FreeQuantity = 1,
                    StartDate = DateTime.Now.AddDays(-10),
                    EndDate = DateTime.Now.AddDays(40),
                    UsageCount = 128,
                    UsageLimit = 500,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddDays(-10)
                },
                new Promotion
                {
                    Code = "VIP20K",
                    Title = "Giảm 20K cho VIP",
                    Description = "Giảm 20.000đ cho khách hàng thân thiết",
                    PromotionType = "amount",
                    DiscountValue = 20000,
                    MinOrderValue = 150000,
                    MaxDiscountValue = 20000,
                    BuyQuantity = 0,
                    FreeQuantity = 0,
                    StartDate = DateTime.Now.AddMonths(-1),
                    EndDate = DateTime.Now.AddMonths(6),
                    UsageCount = 67,
                    UsageLimit = 100,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddDays(-30)
                },
                new Promotion
                {
                    Code = "HAPPYHOUR",
                    Title = "Happy Hour 50%",
                    Description = "Giảm 50% tất cả đồ uống từ 2PM - 5PM",
                    PromotionType = "percent",
                    DiscountValue = 50,
                    MinOrderValue = 0,
                    MaxDiscountValue = 100000,
                    BuyQuantity = 0,
                    FreeQuantity = 0,
                    StartDate = DateTime.Now.AddMonths(-3),
                    EndDate = DateTime.Now.AddDays(-1),
                    UsageCount = 1856,
                    UsageLimit = 2000,
                    IsActive = false,
                    CreatedAt = DateTime.Now.AddMonths(-3)
                }
            };

            context.Promotions.AddRange(promotions);
            await context.SaveChangesAsync();
        }

        private static async Task SeedPromotionUsagesAsync(AppDbContext context)
        {
            if (await context.PromotionUsages.AnyAsync())
                return;

            var welcomeId = await context.Promotions
                .Where(x => x.Code == "WELCOME10")
                .Select(x => x.PromotionId)
                .FirstOrDefaultAsync();

            var vipId = await context.Promotions
                .Where(x => x.Code == "VIP20K")
                .Select(x => x.PromotionId)
                .FirstOrDefaultAsync();

            var usages = new List<PromotionUsage>();

            if (welcomeId > 0)
            {
                usages.Add(new PromotionUsage
                {
                    PromotionId = welcomeId,
                    OrderId = null,
                    DiscountApplied = 30000,
                    CustomerName = "Nguyễn Văn A",
                    UsedAt = DateTime.Now.AddDays(-2)
                });
            }

            if (vipId > 0)
            {
                usages.Add(new PromotionUsage
                {
                    PromotionId = vipId,
                    OrderId = null,
                    DiscountApplied = 20000,
                    CustomerName = "Trần Thị B",
                    UsedAt = DateTime.Now.AddDays(-1)
                });
            }

            if (usages.Count > 0)
            {
                context.PromotionUsages.AddRange(usages);
                await context.SaveChangesAsync();
            }
        }

        private static async Task SeedLoyalCustomersAsync(AppDbContext context)
        {
            if (await context.LoyalCustomers.AnyAsync())
                return;

            var customers = new List<LoyalCustomer>
            {
                new LoyalCustomer
                {
                    CustomerCode = "KH001",
                    FullName = "Nguyễn Văn A",
                    PhoneNumber = "0901234567",
                    Email = "nguyenvana@gmail.com",
                    RewardPoints = 6750,
                    Tier = "Vàng",
                    TotalOrders = 45,
                    TotalSpent = 6750000,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddMonths(-6)
                },
                new LoyalCustomer
                {
                    CustomerCode = "KH002",
                    FullName = "Trần Thị B",
                    PhoneNumber = "0912345678",
                    Email = "tranthib@gmail.com",
                    RewardPoints = 3840,
                    Tier = "Bạc",
                    TotalOrders = 32,
                    TotalSpent = 3840000,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddMonths(-4)
                },
                new LoyalCustomer
                {
                    CustomerCode = "KH003",
                    FullName = "Lê Văn C",
                    PhoneNumber = "0923456789",
                    Email = "levanc@gmail.com",
                    RewardPoints = 12500,
                    Tier = "Bạch kim",
                    TotalOrders = 78,
                    TotalSpent = 12500000,
                    IsActive = true,
                    CreatedAt = DateTime.Now.AddMonths(-10)
                }
            };

            context.LoyalCustomers.AddRange(customers);
            await context.SaveChangesAsync();
        }

        private static async Task SeedSystemSettingsAsync(AppDbContext context)
        {
            if (await context.SystemSettings.AnyAsync())
                return;

            var settings = new List<SystemSetting>
            {
                new SystemSetting
                {
                    SettingGroup = "general",
                    SettingKey = "system_name",
                    SettingValue = "Bin Coffee Management",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "general",
                    SettingKey = "default_language",
                    SettingValue = "Tiếng Việt",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "general",
                    SettingKey = "timezone",
                    SettingValue = "GMT+7 (Hà Nội)",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "general",
                    SettingKey = "date_format",
                    SettingValue = "DD/MM/YYYY",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "store",
                    SettingKey = "store_name",
                    SettingValue = "Bin Coffee",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "store",
                    SettingKey = "address",
                    SettingValue = "TP.HCM",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "store",
                    SettingKey = "phone",
                    SettingValue = "0900000000",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "store",
                    SettingKey = "email",
                    SettingValue = "contact@bincoffee.com",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "notifications",
                    SettingKey = "email_notifications",
                    SettingValue = "true",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "notifications",
                    SettingKey = "low_stock_alert",
                    SettingValue = "true",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "notifications",
                    SettingKey = "daily_report",
                    SettingValue = "false",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "appearance",
                    SettingKey = "theme",
                    SettingValue = "dark",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "appearance",
                    SettingKey = "primary_color",
                    SettingValue = "#2ea8ff",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "working_hours",
                    SettingKey = "open_time",
                    SettingValue = "07:00",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "working_hours",
                    SettingKey = "close_time",
                    SettingValue = "22:00",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "payment",
                    SettingKey = "cash_enabled",
                    SettingValue = "true",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "payment",
                    SettingKey = "bank_enabled",
                    SettingValue = "true",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "payment",
                    SettingKey = "momo_enabled",
                    SettingValue = "false",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "social",
                    SettingKey = "facebook",
                    SettingValue = "https://facebook.com/bincoffee",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "social",
                    SettingKey = "instagram",
                    SettingValue = "https://instagram.com/bincoffee",
                    DataType = "string",
                    UpdatedAt = DateTime.Now
                },

                new SystemSetting
                {
                    SettingGroup = "data",
                    SettingKey = "auto_backup",
                    SettingValue = "false",
                    DataType = "boolean",
                    UpdatedAt = DateTime.Now
                },
                new SystemSetting
                {
                    SettingGroup = "data",
                    SettingKey = "retain_days",
                    SettingValue = "30",
                    DataType = "number",
                    UpdatedAt = DateTime.Now
                }
            };

            context.SystemSettings.AddRange(settings);
            await context.SaveChangesAsync();
        }

        private static async Task SeedShiftReportsAsync(AppDbContext context)
        {
            if (await context.ShiftReports.AnyAsync())
                return;

            var reports = new List<ShiftReport>
            {
                new ShiftReport
                {
                    ReportDate = DateTime.Today.AddDays(-2),
                    ShiftName = "Ca sáng",
                    StaffUsername = "staff",
                    StaffFullName = "Staff User",
                    Role = "staff",
                    Revenue = 2450000,
                    OrderCount = 32,
                    AvailableIngredients = "Cà phê hạt Robusta, Sữa đặc, Siro vanilla",
                    LowStockIngredients = "Sữa tươi không đường",
                    OutOfStockIngredients = "",
                    Notes = "Ca ổn định, đông khách buổi sáng.",
                    CreatedAt = DateTime.Now.AddDays(-2)
                },
                new ShiftReport
                {
                    ReportDate = DateTime.Today.AddDays(-1),
                    ShiftName = "Ca chiều",
                    StaffUsername = "manager",
                    StaffFullName = "Store Manager",
                    Role = "manager",
                    Revenue = 3180000,
                    OrderCount = 41,
                    AvailableIngredients = "Trà đào túi lọc, Siro vanilla",
                    LowStockIngredients = "Cà phê hạt Arabica",
                    OutOfStockIngredients = "Bột cacao",
                    Notes = "Thiếu cacao, cần nhập thêm ngày mai.",
                    CreatedAt = DateTime.Now.AddDays(-1)
                },
                new ShiftReport
                {
                    ReportDate = DateTime.Today,
                    ShiftName = "Ca tối",
                    StaffUsername = "staff",
                    StaffFullName = "Staff User",
                    Role = "staff",
                    Revenue = 2890000,
                    OrderCount = 37,
                    AvailableIngredients = "Cà phê hạt Robusta, Trân châu đen",
                    LowStockIngredients = "Sữa tươi không đường",
                    OutOfStockIngredients = "",
                    Notes = "Khách đông cuối ngày, đơn giao nhanh ổn định.",
                    CreatedAt = DateTime.Now
                }
            };

            context.ShiftReports.AddRange(reports);
            await context.SaveChangesAsync();
        }
    }
}