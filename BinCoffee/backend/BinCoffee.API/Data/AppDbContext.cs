using BinCoffee.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<MenuItem> MenuItems => Set<MenuItem>();
        public DbSet<Table> Tables => Set<Table>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();
        public DbSet<Invoice> Invoices => Set<Invoice>();

        public DbSet<InventoryItem> InventoryItems => Set<InventoryItem>();
        public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();

        public DbSet<Promotion> Promotions => Set<Promotion>();
        public DbSet<PromotionUsage> PromotionUsages => Set<PromotionUsage>();

        public DbSet<LoyalCustomer> LoyalCustomers => Set<LoyalCustomer>();
        public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();
        public DbSet<ShiftReport> ShiftReports => Set<ShiftReport>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // =========================
            // PRIMARY KEYS
            // =========================
            modelBuilder.Entity<User>().HasKey(x => x.UserId);
            modelBuilder.Entity<Category>().HasKey(x => x.CategoryId);
            modelBuilder.Entity<MenuItem>().HasKey(x => x.MenuItemId);
            modelBuilder.Entity<Table>().HasKey(x => x.TableId);
            modelBuilder.Entity<Order>().HasKey(x => x.OrderId);
            modelBuilder.Entity<OrderItem>().HasKey(x => x.OrderItemId);
            modelBuilder.Entity<Invoice>().HasKey(x => x.InvoiceId);

            modelBuilder.Entity<InventoryItem>().HasKey(x => x.InventoryItemId);
            modelBuilder.Entity<InventoryTransaction>().HasKey(x => x.InventoryTransactionId);

            modelBuilder.Entity<Promotion>().HasKey(x => x.PromotionId);
            modelBuilder.Entity<PromotionUsage>().HasKey(x => x.PromotionUsageId);

            modelBuilder.Entity<LoyalCustomer>().HasKey(x => x.LoyalCustomerId);
            modelBuilder.Entity<SystemSetting>().HasKey(x => x.SystemSettingId);
            modelBuilder.Entity<ShiftReport>().HasKey(x => x.ShiftReportId);

            // =========================
            // UNIQUE INDEXES
            // =========================
            modelBuilder.Entity<User>()
                .HasIndex(x => x.Username)
                .IsUnique();

            modelBuilder.Entity<InventoryItem>()
                .HasIndex(x => x.Sku)
                .IsUnique();

            modelBuilder.Entity<Promotion>()
                .HasIndex(x => x.Code)
                .IsUnique();

            modelBuilder.Entity<LoyalCustomer>()
                .HasIndex(x => x.CustomerCode)
                .IsUnique();

            modelBuilder.Entity<LoyalCustomer>()
                .HasIndex(x => x.PhoneNumber)
                .IsUnique();

            modelBuilder.Entity<SystemSetting>()
                .HasIndex(x => new { x.SettingGroup, x.SettingKey })
                .IsUnique();

            // =========================
            // USER
            // =========================
            modelBuilder.Entity<User>()
                .Property(x => x.Username)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<User>()
                .Property(x => x.PasswordHash)
                .HasMaxLength(500)
                .IsRequired();

            modelBuilder.Entity<User>()
                .Property(x => x.Role)
                .HasMaxLength(50)
                .IsRequired();

            modelBuilder.Entity<User>()
                .Property(x => x.FullName)
                .HasMaxLength(200);

            modelBuilder.Entity<User>()
                .Property(x => x.Email)
                .HasMaxLength(200);

            modelBuilder.Entity<User>()
                .Property(x => x.PhoneNumber)
                .HasMaxLength(20);

            modelBuilder.Entity<User>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("active");

            // =========================
            // CATEGORY
            // =========================
            modelBuilder.Entity<Category>()
                .Property(x => x.CategoryName)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<Category>()
                .Property(x => x.Description)
                .HasMaxLength(500);

            // =========================
            // MENU ITEM
            // =========================
            modelBuilder.Entity<MenuItem>()
                .Property(x => x.ItemName)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<MenuItem>()
                .Property(x => x.Description)
                .HasMaxLength(500);

            modelBuilder.Entity<MenuItem>()
                .Property(x => x.Price)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<MenuItem>()
                .Property(x => x.ImageUrl)
                .HasMaxLength(500);

            modelBuilder.Entity<MenuItem>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("available");

            modelBuilder.Entity<MenuItem>()
                .HasOne(x => x.Category)
                .WithMany()
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // =========================
            // TABLE
            // =========================
            modelBuilder.Entity<Table>()
                .Property(x => x.TableName)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<Table>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("available");

            modelBuilder.Entity<Table>()
                .Property(x => x.Area)
                .HasMaxLength(100);

            modelBuilder.Entity<Table>()
                .HasOne(x => x.CurrentOrder)
                .WithMany()
                .HasForeignKey(x => x.CurrentOrderId)
                .OnDelete(DeleteBehavior.SetNull);

            // =========================
            // ORDER
            // =========================
            modelBuilder.Entity<Order>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("open");

            modelBuilder.Entity<Order>()
                .Property(x => x.TotalAmount)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Order>()
                .HasOne(x => x.Table)
                .WithMany()
                .HasForeignKey(x => x.TableId)
                .OnDelete(DeleteBehavior.Restrict);

            // =========================
            // ORDER ITEM
            // =========================
            modelBuilder.Entity<OrderItem>()
                .Property(x => x.UnitPrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<OrderItem>()
                .Property(x => x.LineTotal)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<OrderItem>()
                .HasOne(x => x.Order)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(x => x.MenuItem)
                .WithMany()
                .HasForeignKey(x => x.MenuItemId)
                .OnDelete(DeleteBehavior.Restrict);

            // =========================
            // INVOICE
            // =========================
            modelBuilder.Entity<Invoice>()
                .Property(x => x.TotalAmount)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Invoice>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("unpaid");

            modelBuilder.Entity<Invoice>()
                .Property(x => x.PaymentMethod)
                .HasMaxLength(50)
                .HasDefaultValue("cash");

            modelBuilder.Entity<Invoice>()
                .HasOne(x => x.Order)
                .WithOne(x => x.Invoice)
                .HasForeignKey<Invoice>(x => x.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // INVENTORY ITEM
            // =========================
            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.ItemName)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.Sku)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.Category)
                .HasMaxLength(100)
                .HasDefaultValue("Khác");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.Unit)
                .HasMaxLength(50)
                .HasDefaultValue("kg");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.StockQuantity)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.MinStockLevel)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.MaxStockLevel)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.CostPrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.StorageLocation)
                .HasMaxLength(200);

            modelBuilder.Entity<InventoryItem>()
                .Property(x => x.Status)
                .HasMaxLength(50)
                .HasDefaultValue("in_stock");

            // =========================
            // INVENTORY TRANSACTION
            // =========================
            modelBuilder.Entity<InventoryTransaction>()
                .Property(x => x.TransactionType)
                .HasMaxLength(50)
                .HasDefaultValue("import");

            modelBuilder.Entity<InventoryTransaction>()
                .Property(x => x.Quantity)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryTransaction>()
                .Property(x => x.UnitCost)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<InventoryTransaction>()
                .Property(x => x.Note)
                .HasMaxLength(500)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<InventoryTransaction>()
                .HasOne(x => x.InventoryItem)
                .WithMany(x => x.Transactions)
                .HasForeignKey(x => x.InventoryItemId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // PROMOTION
            // =========================
            modelBuilder.Entity<Promotion>()
                .Property(x => x.Code)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<Promotion>()
                .Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<Promotion>()
                .Property(x => x.Description)
                .HasMaxLength(500)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<Promotion>()
                .Property(x => x.PromotionType)
                .HasMaxLength(50)
                .HasDefaultValue("percent");

            modelBuilder.Entity<Promotion>()
                .Property(x => x.DiscountValue)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Promotion>()
                .Property(x => x.MinOrderValue)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Promotion>()
                .Property(x => x.MaxDiscountValue)
                .HasColumnType("decimal(18,2)");

            // =========================
            // PROMOTION USAGE
            // =========================
            modelBuilder.Entity<PromotionUsage>()
                .Property(x => x.DiscountApplied)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<PromotionUsage>()
                .Property(x => x.CustomerName)
                .HasMaxLength(200)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<PromotionUsage>()
                .HasOne(x => x.Promotion)
                .WithMany(x => x.Usages)
                .HasForeignKey(x => x.PromotionId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // LOYAL CUSTOMER
            // =========================
            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.CustomerCode)
                .HasMaxLength(50)
                .IsRequired();

            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.FullName)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.PhoneNumber)
                .HasMaxLength(20)
                .IsRequired();

            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.Email)
                .HasMaxLength(200);

            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.Tier)
                .HasMaxLength(50)
                .HasDefaultValue("Bạc");

            modelBuilder.Entity<LoyalCustomer>()
                .Property(x => x.TotalSpent)
                .HasColumnType("decimal(18,2)");

            // =========================
            // SYSTEM SETTING
            // =========================
            modelBuilder.Entity<SystemSetting>()
                .Property(x => x.SettingGroup)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<SystemSetting>()
                .Property(x => x.SettingKey)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<SystemSetting>()
                .Property(x => x.SettingValue)
                .HasMaxLength(1000)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<SystemSetting>()
                .Property(x => x.DataType)
                .HasMaxLength(50)
                .HasDefaultValue("string");

            // =========================
            // SHIFT REPORT
            // =========================
            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.ShiftName)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.StaffUsername)
                .HasMaxLength(100)
                .IsRequired();

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.StaffFullName)
                .HasMaxLength(200)
                .IsRequired();

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.Role)
                .HasMaxLength(50)
                .IsRequired();

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.Revenue)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.AvailableIngredients)
                .HasMaxLength(2000)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.LowStockIngredients)
                .HasMaxLength(2000)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.OutOfStockIngredients)
                .HasMaxLength(2000)
                .HasDefaultValue(string.Empty);

            modelBuilder.Entity<ShiftReport>()
                .Property(x => x.Notes)
                .HasMaxLength(3000)
                .HasDefaultValue(string.Empty);
        }
    }
}