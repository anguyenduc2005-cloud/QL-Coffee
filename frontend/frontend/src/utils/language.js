export const LANGUAGE_OPTIONS = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
];

export const normalizeLanguage = (language) => {
  const value = String(language || "vi").toLowerCase().trim();
  return LANGUAGE_OPTIONS.some((x) => x.value === value) ? value : "vi";
};

export const getCurrentLanguage = () => {
  return normalizeLanguage(localStorage.getItem("app_language") || "vi");
};

export const translations = {
  vi: {
    dashboard: "Tổng quan",
    tables: "Quản lý bàn",
    menu: "Thực đơn",
    orders: "Đơn hàng",
    bills: "Hóa đơn",
    inventory: "Quản lý kho",
    promotions: "Khuyến mãi",
    customers: "Khách hàng",
    reports: "Thống kê báo cáo",
    settings: "Cài đặt",
    users: "Người dùng",
    changePassword: "Đổi mật khẩu",
    logout: "Đăng xuất",
    systemSubtitle: "Hệ thống quản lý",
    administrator: "Administrator",
    user: "User",

    refresh: "Làm mới",
    action: "Thao tác",
    status: "Trạng thái",
    time: "Thời gian",
    date: "Ngày",
    revenue: "Doanh thu",
    total: "Tổng",
    active: "Hoạt động",
    locked: "Khóa",
    paid: "Đã thanh toán",
    completed: "Hoàn tất",
    pending: "Chờ thanh toán",
    cancel: "Hủy",
    delete: "Xóa",
    edit: "Sửa",
    history: "Lịch sử",
    all: "Tất cả",

    dashboardSubtitle: "Thống kê từ dữ liệu backend thật.",
    totalTables: "Tổng số bàn",
    todayRevenue: "Doanh thu hôm nay",
    todayOrders: "Đơn hôm nay",
    todayInvoices: "Hóa đơn hôm nay",
    revenue7Days: "Doanh thu 7 ngày gần nhất",
    bestSellingItems: "Top món bán chạy",
    recentActivities: "Hoạt động gần đây",
    item: "Món",
    quantitySold: "SL bán",

    tableManagementTitle: "Quản lý bàn",
    tableManagementSubtitle:
      "Chọn bàn theo tầng, thao tác nhanh như giao diện POS.",
    floor: "Tầng",
    table: "Bàn",
    using: "Đang dùng",
    empty: "Trống",
    capacity: "Sức chứa",
    guests: "khách",
    chooseTable: "Chọn bàn",
    selectedTable: "Đã chọn bàn này",
    noTableSelected: "Chưa chọn bàn",
    chooseTableToStart: "Bạn hãy chọn một bàn để bắt đầu tạo đơn.",
    tableNoOpenOrder: "Bàn này chưa có đơn mở.",
    chooseItem: "Chọn món",
    searchItemOrCategory: "Tìm món theo tên hoặc danh mục...",
    itemCount: "{count} món",
    addItem: "Thêm món",
    preparedCart: "Giỏ món chuẩn bị tạo mới",
    noItemSelected: "Chưa chọn món nào.",
    temporaryTotal: "Tổng tạm tính",
    createOrderForTable: "Tạo đơn hàng cho bàn",
    softDrink: "Nước giải khát",
    snack: "Ăn vặt",
    cake: "Bánh ngọt",
    coffee: "Cà phê",
    milkTea: "Trà sữa",
    tea: "Trà",

    menuManagementTitle: "Quản lý thực đơn",
    menuManagementSubtitle: "Dữ liệu món ăn đang lấy từ backend mới.",
    addNewItem: "Thêm món mới",
    itemName: "Tên món",
    description: "Mô tả",
    price: "Đơn giá",
    category: "Danh mục",
    chooseCategory: "Chọn danh mục",
    imageUrl: "Đường dẫn ảnh",
    available: "Còn bán",
    unavailable: "Ngừng bán",
    allCategories: "Tất cả danh mục",
    searchMenu: "Tìm theo tên món hoặc mô tả...",

    orderTitle: "Đơn hàng",
    orderSubtitle: "Danh sách đơn hàng đang lấy từ backend thật.",
    orderCode: "Đơn",
    orderDate: "Ngày",
    createdAt: "Thời gian tạo",
    noItemsInOrder: "Không có món trong đơn hàng này.",

    invoiceTitle: "Hóa đơn",
    invoiceSubtitle: "Tạo và thanh toán hóa đơn từ đơn hàng thật.",
    createInvoiceFromOrder: "Tạo hóa đơn từ đơn hàng",
    chooseOrder: "Chọn đơn hàng",
    createInvoice: "Tạo hóa đơn",
    payInvoice: "Thanh toán hóa đơn",
    selectedInvoice: "Hóa đơn đang chọn",
    paymentMethod: "Phương thức thanh toán",
    suitableVoucher: "Voucher phù hợp",
    noVoucher: "Không áp dụng voucher",
    invoiceList: "Danh sách hóa đơn",
    invoiceCode: "Mã hóa đơn",
    order: "Đơn hàng",
    totalAmount: "Tổng tiền",
    payment: "Thanh toán",
    cash: "Tiền mặt",
    bank: "Chuyển khoản",
    card: "Thẻ",
    noInvoiceSelected: "Chưa chọn hóa đơn",
    noInvoiceToPay: "Chưa chọn hóa đơn để thanh toán.",

    inventoryTitle: "Quản lý kho",
    inventorySubtitle: "Quản lý nguyên liệu và tồn kho",
    addStockOrIngredient: "+ Nhập kho / Thêm nguyên liệu",
    totalIngredients: "Tổng nguyên liệu",
    inStock: "Đủ hàng",
    lowOrOutStock: "Sắp hết / Hết",
    inventoryValue: "Giá trị kho",
    searchSkuPlaceholder: "Tìm tên hoặc mã SKU...",
    allStatus: "Tất cả trạng thái",
    importStock: "↑ Nhập kho",
    sku: "SKU",
    stock: "Tồn kho",
    costPrice: "Giá vốn",
    warehouse: "Kho",
    stockLevel: "Mức tồn",

    promotionManagementTitle: "Quản lý khuyến mãi",
    promotionManagementSubtitle: "Tạo và quản lý các chương trình ưu đãi",
    createPromotion: "+ Tạo khuyến mãi",
    totalPromotions: "Tổng khuyến mãi",
    activePromotions: "Đang hoạt động",
    usageHistory: "Lượt sử dụng",
    totalDiscount: "Tổng ưu đãi",
    searchPromotionPlaceholder: "Tìm tên hoặc mã khuyến mãi...",
    paused: "Tạm dừng",
    expired: "Hết hạn",
    percentDiscount: "Giảm %",
    amountDiscount: "Giảm tiền",
    buyXGetY: "Mua X tặng Y",
    voucher: "Voucher",
    typePercent: "Loại: Giảm %",
    typeAmount: "Loại: Giảm tiền",
    typeBuyXGetY: "Loại: Mua X tặng Y",
    minimum: "Tối thiểu",
    maxDiscount: "Giảm tối đa",
    discountValue: "Giá trị giảm",
    used: "Lượt sử dụng",
    remaining: "Còn lại",

    customerTitle: "Khách hàng thân thiết",
    customerSubtitle: "Quản lý hội viên và điểm thưởng",
    addCustomer: "+ Thêm khách hàng",
    totalCustomers: "Tổng khách hàng",
    rewardPoints: "Điểm thưởng",
    customerCode: "Mã KH",
    name: "Tên",
    phone: "SĐT",
    tier: "Hạng",
    points: "Điểm",

    reportTitle: "Thống kê báo cáo",
    reportSubtitle: "Tổng hợp báo cáo từ staff và manager",
    viewStatistics: "Xem thống kê",
    totalReports: "Tổng báo cáo",
    totalRevenue: "Tổng doanh thu",
    totalOrders: "Tổng đơn hàng",
    lowStockShift: "Ca có cảnh báo hết hàng",
    revenueByDay: "Doanh thu theo ngày",
    missingIngredients: "Nguyên liệu thường bị thiếu / hết",
    allShiftReports: "Toàn bộ báo cáo ca",
    shift: "Ca",
    employee: "Nhân viên",
    role: "Vai trò",
    lowStock: "Sắp hết",
    outOfStock: "Hết",
    note: "Ghi chú",

    userTitle: "Người dùng",
    userSubtitle: "Quản lý tài khoản từ backend mới.",
    id: "Mã",
    username: "Tên đăng nhập",
    fullName: "Họ tên",
    phoneNumber: "Phone Number",
    activeStatus: "Hoạt động",

    changePasswordTitle: "Đổi mật khẩu",
    changePasswordSubtitle: "Cập nhật mật khẩu cho tài khoản hiện tại.",
    currentPassword: "Mật khẩu hiện tại",
    newPassword: "Mật khẩu mới",
    confirmNewPassword: "Xác nhận mật khẩu mới",
    enterCurrentPassword: "Nhập mật khẩu hiện tại",
    enterNewPassword: "Nhập mật khẩu mới",
    reEnterNewPassword: "Nhập lại mật khẩu mới",

    settingsTitle: "Cài đặt hệ thống",
    settingsSubtitle: "Quản lý cấu hình và tùy chỉnh hệ thống",
    saveChanges: "Lưu thay đổi",
    saving: "Đang lưu...",
    loadingSettings: "Đang tải cài đặt...",
    saveSuccess: "Lưu cài đặt thành công.",
    general: "Chung",
    store: "Cửa hàng",
    notifications: "Thông báo",
    appearance: "Giao diện",
    workingHours: "Giờ làm",
    social: "Mạng xã hội",
    data: "Dữ liệu",
    systemName: "Tên hệ thống",
    defaultLanguage: "Ngôn ngữ mặc định",
    timezone: "Múi giờ",
    dateFormat: "Định dạng ngày",
    storeName: "Tên cửa hàng",
    email: "Email",
    address: "Địa chỉ",
    emailNotifications: "Bật thông báo email",
    lowStockAlert: "Cảnh báo sắp hết hàng",
    dailyReport: "Báo cáo cuối ngày",
    theme: "Giao diện",
    dark: "Tối",
    light: "Sáng",
    primaryColor: "Màu chính",
    openTime: "Giờ mở cửa",
    closeTime: "Giờ đóng cửa",
    cashPayment: "Thanh toán tiền mặt",
    bankPayment: "Chuyển khoản ngân hàng",
    momoPayment: "Ví MoMo",
    autoBackup: "Tự động sao lưu",
    retainDays: "Số ngày lưu dữ liệu",
  },

  en: {
    dashboard: "Dashboard",
    tables: "Tables",
    menu: "Menu",
    orders: "Orders",
    bills: "Invoices",
    inventory: "Inventory",
    promotions: "Promotions",
    customers: "Customers",
    reports: "Reports",
    settings: "Settings",
    users: "Users",
    changePassword: "Change Password",
    logout: "Logout",
    systemSubtitle: "Management System",
    administrator: "Administrator",
    user: "User",

    refresh: "Refresh",
    action: "Action",
    status: "Status",
    time: "Time",
    date: "Date",
    revenue: "Revenue",
    total: "Total",
    active: "Active",
    locked: "Lock",
    paid: "Paid",
    completed: "Completed",
    pending: "Pending",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    history: "History",
    all: "All",

    dashboardSubtitle: "Statistics from real backend data.",
    totalTables: "Total tables",
    todayRevenue: "Today's revenue",
    todayOrders: "Today's orders",
    todayInvoices: "Today's invoices",
    revenue7Days: "Revenue in last 7 days",
    bestSellingItems: "Top selling items",
    recentActivities: "Recent activities",
    item: "Item",
    quantitySold: "Sold qty",

    tableManagementTitle: "Table Management",
    tableManagementSubtitle:
      "Select tables by floor and operate quickly like a POS interface.",
    floor: "Floor",
    table: "Table",
    using: "Occupied",
    empty: "Available",
    capacity: "Capacity",
    guests: "guests",
    chooseTable: "Choose table",
    selectedTable: "Selected table",
    noTableSelected: "No table selected",
    chooseTableToStart: "Please choose a table to start creating an order.",
    tableNoOpenOrder: "This table has no open order.",
    chooseItem: "Choose items",
    searchItemOrCategory: "Search by item name or category...",
    itemCount: "{count} items",
    addItem: "Add Item",
    preparedCart: "New order cart",
    noItemSelected: "No items selected.",
    temporaryTotal: "Temporary total",
    createOrderForTable: "Create order for table",
    softDrink: "Soft drinks",
    snack: "Snacks",
    cake: "Cakes",
    coffee: "Coffee",
    milkTea: "Milk tea",
    tea: "Tea",

    menuManagementTitle: "Menu Management",
    menuManagementSubtitle: "Menu data is loaded from the new backend.",
    addNewItem: "Add new item",
    itemName: "Item name",
    description: "Description",
    price: "Unit price",
    category: "Category",
    chooseCategory: "Choose category",
    imageUrl: "Image URL",
    available: "Available",
    unavailable: "Unavailable",
    allCategories: "All categories",
    searchMenu: "Search by item name or description...",

    orderTitle: "Orders",
    orderSubtitle: "Order list is loaded from the real backend.",
    orderCode: "Order",
    orderDate: "Date",
    createdAt: "Created at",
    noItemsInOrder: "No items in this order.",

    invoiceTitle: "Invoices",
    invoiceSubtitle: "Create and pay invoices from real orders.",
    createInvoiceFromOrder: "Create invoice from order",
    chooseOrder: "Choose order",
    createInvoice: "Create invoice",
    payInvoice: "Pay invoice",
    selectedInvoice: "Selected invoice",
    paymentMethod: "Payment method",
    suitableVoucher: "Suitable voucher",
    noVoucher: "No voucher",
    invoiceList: "Invoice list",
    invoiceCode: "Invoice code",
    order: "Order",
    totalAmount: "Total amount",
    payment: "Payment",
    cash: "Cash",
    bank: "Bank transfer",
    card: "Card",
    noInvoiceSelected: "No invoice selected",
    noInvoiceToPay: "No invoice selected for payment.",

    inventoryTitle: "Inventory Management",
    inventorySubtitle: "Manage ingredients and inventory",
    addStockOrIngredient: "+ Import stock / Add ingredient",
    totalIngredients: "Total ingredients",
    inStock: "In stock",
    lowOrOutStock: "Low / Out",
    inventoryValue: "Inventory value",
    searchSkuPlaceholder: "Search name or SKU...",
    allStatus: "All status",
    importStock: "↑ Import stock",
    sku: "SKU",
    stock: "Stock",
    costPrice: "Cost price",
    warehouse: "Warehouse",
    stockLevel: "Stock level",

    promotionManagementTitle: "Promotion Management",
    promotionManagementSubtitle: "Create and manage discount campaigns",
    createPromotion: "+ Create promotion",
    totalPromotions: "Total promotions",
    activePromotions: "Active",
    usageHistory: "Usage history",
    totalDiscount: "Total discount",
    searchPromotionPlaceholder: "Search by promotion name or code...",
    paused: "Paused",
    expired: "Expired",
    percentDiscount: "Percent discount",
    amountDiscount: "Amount discount",
    buyXGetY: "Buy X get Y",
    voucher: "Voucher",
    typePercent: "Type: Percent discount",
    typeAmount: "Type: Amount discount",
    typeBuyXGetY: "Type: Buy X get Y",
    minimum: "Minimum",
    maxDiscount: "Max discount",
    discountValue: "Discount value",
    used: "Used",
    remaining: "Remaining",

    customerTitle: "Loyal Customers",
    customerSubtitle: "Manage members and reward points",
    addCustomer: "+ Add customer",
    totalCustomers: "Total customers",
    rewardPoints: "Reward points",
    customerCode: "Customer code",
    name: "Name",
    phone: "Phone",
    tier: "Tier",
    points: "Points",

    reportTitle: "Reports",
    reportSubtitle: "Summary reports from staff and managers",
    viewStatistics: "View statistics",
    totalReports: "Total reports",
    totalRevenue: "Total revenue",
    totalOrders: "Total orders",
    lowStockShift: "Shifts with stock warnings",
    revenueByDay: "Revenue by day",
    missingIngredients: "Frequently missing/out ingredients",
    allShiftReports: "All shift reports",
    shift: "Shift",
    employee: "Employee",
    role: "Role",
    lowStock: "Low stock",
    outOfStock: "Out of stock",
    note: "Note",

    userTitle: "Users",
    userSubtitle: "Manage accounts from the new backend.",
    id: "ID",
    username: "Username",
    fullName: "Full name",
    phoneNumber: "Phone number",
    activeStatus: "Active",

    changePasswordTitle: "Change Password",
    changePasswordSubtitle: "Update the password for the current account.",
    currentPassword: "Current password",
    newPassword: "New password",
    confirmNewPassword: "Confirm new password",
    enterCurrentPassword: "Enter current password",
    enterNewPassword: "Enter new password",
    reEnterNewPassword: "Re-enter new password",

    settingsTitle: "System Settings",
    settingsSubtitle: "Manage configuration and customize the system",
    saveChanges: "Save Changes",
    saving: "Saving...",
    loadingSettings: "Loading settings...",
    saveSuccess: "Settings saved successfully.",
    general: "General",
    store: "Store",
    notifications: "Notifications",
    appearance: "Appearance",
    workingHours: "Working Hours",
    social: "Social Media",
    data: "Data",
    systemName: "System Name",
    defaultLanguage: "Default Language",
    timezone: "Time Zone",
    dateFormat: "Date Format",
    storeName: "Store Name",
    email: "Email",
    address: "Address",
    emailNotifications: "Enable Email Notifications",
    lowStockAlert: "Low Stock Alert",
    dailyReport: "Daily Report",
    theme: "Theme",
    dark: "Dark",
    light: "Light",
    primaryColor: "Primary Color",
    openTime: "Open Time",
    closeTime: "Close Time",
    cashPayment: "Cash Payment",
    bankPayment: "Bank Transfer",
    momoPayment: "MoMo Wallet",
    autoBackup: "Auto Backup",
    retainDays: "Data Retention Days",
  },
};

function buildTextKeyMap() {
  const map = {};

  Object.values(translations).forEach((pack) => {
    Object.entries(pack).forEach(([key, value]) => {
      if (typeof value === "string" && value.trim()) {
        map[value.trim()] = key;
      }
    });
  });

  const manualMap = {
    "Chọn danh mục": "chooseCategory",
    "Chọn Danh Mục": "chooseCategory",
    "Tất cả danh mục": "allCategories",
    "Đường dẫn ảnh, ví dụ /images/latte.jpg": "imageUrl",
  };

  Object.assign(map, manualMap);

  return map;
}

const textKeyMap = buildTextKeyMap();

export const t = (key, params = {}, language = getCurrentLanguage()) => {
  const lang = normalizeLanguage(language);

  let text =
    translations[lang]?.[key] ||
    translations.en?.[key] ||
    translations.vi?.[key] ||
    key;

  Object.entries(params || {}).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });

  return text;
};

function translateDynamicText(text, lang) {
  let result = text;

  result = result.replace(/Tầng\s+(\d+)/g, `${t("floor", {}, lang)} $1`);
  result = result.replace(/Bàn\s+(\d+)/g, `${t("table", {}, lang)} $1`);
  result = result.replace(/Bàn:\s*/g, `${t("table", {}, lang)}: `);
  result = result.replace(/Đơn\s+#/g, `${t("orderCode", {}, lang)} #`);
  result = result.replace(/Hóa đơn\s+#/g, `${t("invoiceTitle", {}, lang)} #`);
  result = result.replace(/(\d+)\s+khách/g, `$1 ${t("guests", {}, lang)}`);
  result = result.replace(/(\d+)\s+bàn/g, `$1 ${t("tables", {}, lang)}`);
  result = result.replace(/(\d+)\s+món/g, `$1 items`);
  result = result.replace(/Đang dùng:\s*(\d+)/g, `${t("using", {}, lang)}: $1`);
  result = result.replace(/Trống:\s*(\d+)/g, `${t("empty", {}, lang)}: $1`);
  result = result.replace(/Trạng thái:\s*/g, `${t("status", {}, lang)}: `);
  result = result.replace(
    /Thời gian tạo:\s*/g,
    `${t("createdAt", {}, lang)}: `
  );
  result = result.replace(/Loại:\s*/g, `Type: `);
  result = result.replace(/Tối thiểu:\s*/g, `${t("minimum", {}, lang)}: `);
  result = result.replace(/Giảm tối đa:\s*/g, `${t("maxDiscount", {}, lang)}: `);
  result = result.replace(
    /Giá trị giảm:\s*/g,
    `${t("discountValue", {}, lang)}: `
  );
  result = result.replace(/Lượt sử dụng:\s*/g, `${t("used", {}, lang)}: `);
  result = result.replace(/Còn lại:\s*/g, `${t("remaining", {}, lang)}: `);
  result = result.replace(/Tồn kho:\s*/g, `${t("stock", {}, lang)}: `);
  result = result.replace(/Giá vốn:\s*/g, `${t("costPrice", {}, lang)}: `);
  result = result.replace(/Kho:\s*/g, `${t("warehouse", {}, lang)}: `);

  return result;
}

export const applyLanguageToDocument = (language) => {
  const lang = normalizeLanguage(language);

  localStorage.setItem("app_language", lang);
  document.documentElement.setAttribute("lang", lang);

  translateDomNode(document.body, lang);
};

export const translateDomNode = (
  root = document.body,
  language = getCurrentLanguage()
) => {
  if (!root) return;

  const lang = normalizeLanguage(language);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  nodes.forEach((node) => {
    const parent = node.parentElement;
    if (!parent) return;
    if (parent.closest("[data-no-translate='true']")) return;

    const original = node.nodeValue;
    const trimmed = original.trim();
    if (!trimmed) return;

    const key = textKeyMap[trimmed];

    if (key) {
      node.nodeValue = original.replace(trimmed, t(key, {}, lang));
      return;
    }

    const dynamicTranslated = translateDynamicText(trimmed, lang);

    if (dynamicTranslated !== trimmed) {
      node.nodeValue = original.replace(trimmed, dynamicTranslated);
    }
  });

  const fields = root.querySelectorAll(
    "input[placeholder], textarea[placeholder], option"
  );

  fields.forEach((el) => {
    const original = el.getAttribute("placeholder") || el.textContent?.trim() || "";
    const key = textKeyMap[original];

    if (!key) return;

    if (el.hasAttribute("placeholder")) {
      el.setAttribute("placeholder", t(key, {}, lang));
    } else {
      el.textContent = t(key, {}, lang);
    }
  });
};