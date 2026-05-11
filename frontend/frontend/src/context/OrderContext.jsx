import React, { createContext, useContext, useMemo, useState } from "react";

const OrderContext = createContext();

export const useOrder = () => useContext(OrderContext);

const STORAGE_ASSIGNMENTS = "bincoffee_table_assignments";
const STORAGE_BILLS = "bincoffee_bills";

const DEFAULT_TABLES = [
  { id: 1, name: "Bàn 1", capacity: 4, area: "Tầng 1" },
  { id: 2, name: "Bàn 2", capacity: 2, area: "Tầng 1" },
  { id: 3, name: "Bàn 3", capacity: 6, area: "Tầng 1" },
  { id: 4, name: "Bàn 4", capacity: 4, area: "Tầng 1" },
  { id: 5, name: "Bàn 5", capacity: 8, area: "Tầng 2" },
  { id: 6, name: "Bàn 6", capacity: 2, area: "Tầng 2" },
  { id: 7, name: "Bàn 7", capacity: 4, area: "Ban công" },
  { id: 8, name: "Bàn 8", capacity: 4, area: "Ban công" },
];

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const OrderProvider = ({ children }) => {
  const [tableAssignments, setTableAssignments] = useState(() =>
    readJson(STORAGE_ASSIGNMENTS, {})
  );
  const [bills, setBills] = useState(() => readJson(STORAGE_BILLS, []));

  const persistAssignments = (next) => {
    setTableAssignments(next);
    localStorage.setItem(STORAGE_ASSIGNMENTS, JSON.stringify(next));
  };

  const persistBills = (next) => {
    setBills(next);
    localStorage.setItem(STORAGE_BILLS, JSON.stringify(next));
  };

  const tables = useMemo(() => {
    return DEFAULT_TABLES.map((table) => {
      const currentOrder = tableAssignments[String(table.id)] || null;
      return {
        ...table,
        currentOrder,
        status: currentOrder ? "occupied" : "available",
      };
    });
  }, [tableAssignments]);

  const ganDonChoBan = (tableId, orderId) => {
    const next = {
      ...tableAssignments,
      [String(tableId)]: orderId,
    };
    persistAssignments(next);
  };

  const goDonKhoiBan = (tableId) => {
    const next = { ...tableAssignments };
    delete next[String(tableId)];
    persistAssignments(next);
  };

  const giaiPhongBanTheoDon = (orderId) => {
    const next = { ...tableAssignments };
    Object.keys(next).forEach((tableId) => {
      if (String(next[tableId]) === String(orderId)) {
        delete next[tableId];
      }
    });
    persistAssignments(next);
  };

  const layDonTheoBan = (tableId) => {
    return tableAssignments[String(tableId)] || null;
  };

  const layBanTheoDon = (orderId) => {
    const entry = Object.entries(tableAssignments).find(
      ([, value]) => String(value) === String(orderId)
    );

    if (!entry) return null;

    const tableId = Number(entry[0]);
    return DEFAULT_TABLES.find((t) => t.id === tableId) || null;
  };

  const taoHoaDonTuDon = (order, options = {}) => {
    const paymentMethod = options.paymentMethod || "cash";
    const discount = Number(options.discount || 0);
    const table = layBanTheoDon(order.maDonHang);

    const subtotal = Number(order.tongTien || 0);
    const finalTotal = Math.max(0, subtotal - discount);

    const newBill = {
      id: `HD-${Date.now()}`,
      orderId: order.maDonHang,
      tableId: table?.id || null,
      tableName: table?.name || "Mang đi",
      customerName: options.customerName || "",
      items: (order.chiTietDonHangs || []).map((item) => ({
        maMon: item.maMon,
        tenMon: item.tenMon,
        soLuong: item.soLuong,
        donGia: item.donGia,
        thanhTien: item.thanhTien,
      })),
      subtotal,
      discount,
      tax: 0,
      total: finalTotal,
      paymentMethod,
      paymentStatus: "paid",
      createdAt: new Date().toISOString(),
      cashier:
        JSON.parse(localStorage.getItem("user") || "{}")?.username || "admin",
    };

    const nextBills = [newBill, ...bills];
    persistBills(nextBills);

    return newBill;
  };

  return (
    <OrderContext.Provider
      value={{
        tables,
        bills,
        tableAssignments,
        ganDonChoBan,
        goDonKhoiBan,
        giaiPhongBanTheoDon,
        layDonTheoBan,
        layBanTheoDon,
        taoHoaDonTuDon,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};