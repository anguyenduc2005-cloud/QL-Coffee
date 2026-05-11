export const STORAGE_KEYS = {
  CURRENT_USER: "bincoffee_current_user",
  INVENTORY: "bincoffee_inventory",
  PROMOTIONS: "bincoffee_promotions",
  CUSTOMERS: "bincoffee_customers",
};

export const getStorage = (key, fallback = []) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (error) {
    console.error("Lỗi đọc localStorage:", error);
    return fallback;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Lỗi ghi localStorage:", error);
  }
};

export const generateId = (prefix = "ID") => {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

export const formatCurrency = (value) => {
  return Number(value || 0).toLocaleString("vi-VN") + "đ";
};

export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleDateString("vi-VN");
};

export const seedAdminData = () => {
  const inventory = getStorage(STORAGE_KEYS.INVENTORY, []);
  const promotions = getStorage(STORAGE_KEYS.PROMOTIONS, []);
  const customers = getStorage(STORAGE_KEYS.CUSTOMERS, []);

  if (!inventory.length) {
    setStorage(STORAGE_KEYS.INVENTORY, [
      {
        id: "NL001",
        name: "Cà phê hạt Arabica",
        category: "Cà phê",
        unit: "kg",
        stock: 18,
        minStock: 5,
        costPrice: 280000,
        supplier: "Nhà cung cấp A",
        status: "active",
        notes: "Nguyên liệu pha espresso",
        lastUpdated: new Date().toISOString(),
      },
      {
        id: "NL002",
        name: "Sữa tươi không đường",
        category: "Sữa",
        unit: "lít",
        stock: 9,
        minStock: 6,
        costPrice: 32000,
        supplier: "Vinamilk",
        status: "active",
        notes: "",
        lastUpdated: new Date().toISOString(),
      },
      {
        id: "NL003",
        name: "Đường trắng",
        category: "Gia vị",
        unit: "kg",
        stock: 25,
        minStock: 8,
        costPrice: 22000,
        supplier: "Nhà cung cấp B",
        status: "active",
        notes: "",
        lastUpdated: new Date().toISOString(),
      },
    ]);
  }

  if (!promotions.length) {
    setStorage(STORAGE_KEYS.PROMOTIONS, [
      {
        id: "KM001",
        code: "WELCOME10",
        name: "Khuyến mãi khách mới",
        type: "percent",
        value: 10,
        minOrder: 50000,
        maxDiscount: 30000,
        startDate: "2026-03-01",
        endDate: "2026-12-31",
        appliesTo: "all",
        status: "active",
        description: "Giảm 10% cho hóa đơn đầu tiên",
      },
      {
        id: "KM002",
        code: "COFFEE20K",
        name: "Giảm 20.000đ đồ uống cà phê",
        type: "fixed",
        value: 20000,
        minOrder: 80000,
        maxDiscount: 20000,
        startDate: "2026-03-20",
        endDate: "2026-04-30",
        appliesTo: "coffee",
        status: "active",
        description: "Áp dụng cho nhóm cà phê",
      },
    ]);
  }

  if (!customers.length) {
    setStorage(STORAGE_KEYS.CUSTOMERS, [
      {
        id: "KH001",
        fullName: "Nguyễn Văn An",
        phone: "0901234567",
        email: "an@gmail.com",
        tier: "Silver",
        points: 120,
        totalSpent: 2400000,
        visits: 18,
        birthday: "2002-09-15",
        status: "active",
        note: "Khách quen buổi sáng",
      },
      {
        id: "KH002",
        fullName: "Trần Thị Bình",
        phone: "0912345678",
        email: "binh@gmail.com",
        tier: "Gold",
        points: 350,
        totalSpent: 6200000,
        visits: 36,
        birthday: "2001-03-08",
        status: "active",
        note: "Thường đặt mang đi",
      },
    ]);
  }
};