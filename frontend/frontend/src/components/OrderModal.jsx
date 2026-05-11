import React, { useEffect, useMemo, useState } from "react";
import { layDanhSachMonAn, layDanhSachDanhMuc } from "../services/monAnService";
import { taoDonHang } from "../services/orderService";

const OrderModal = ({
  table,
  isOpen,
  onClose,
  onOrderCreated,
}) => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [loading, setLoading] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      try {
        setLoadingMenu(true);
        const [monAnData, danhMucData] = await Promise.all([
          layDanhSachMonAn(),
          layDanhSachDanhMuc(),
        ]);

        setMenuItems(Array.isArray(monAnData) ? monAnData : []);
        setCategories(Array.isArray(danhMucData) ? danhMucData : []);
      } catch (error) {
        console.error("Lỗi tải dữ liệu gọi món:", error);
        alert("Không tải được danh sách món ăn.");
      } finally {
        setLoadingMenu(false);
      }
    };

    loadData();
  }, [isOpen]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchKeyword =
        !keyword ||
        item.tenMon?.toLowerCase().includes(keyword.toLowerCase()) ||
        item.moTa?.toLowerCase().includes(keyword.toLowerCase());

      const matchCategory =
        selectedCategory === "all" ||
        String(item.maDanhMuc) === String(selectedCategory);

      return matchKeyword && matchCategory;
    });
  }, [menuItems, keyword, selectedCategory]);

  const totalAmount = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      return sum + Number(item.donGia || 0) * Number(item.soLuong || 1);
    }, 0);
  }, [cartItems]);

  const addToCart = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((x) => Number(x.maMon) === Number(item.maMon));

      if (existing) {
        return prev.map((x) =>
          Number(x.maMon) === Number(item.maMon)
            ? { ...x, soLuong: Number(x.soLuong) + 1 }
            : x
        );
      }

      return [
        ...prev,
        {
          maMon: item.maMon,
          tenMon: item.tenMon,
          donGia: item.donGia,
          soLuong: 1,
        },
      ];
    });
  };

  const decreaseQuantity = (item) => {
    setCartItems((prev) =>
      prev
        .map((x) =>
          Number(x.maMon) === Number(item.maMon)
            ? { ...x, soLuong: Number(x.soLuong) - 1 }
            : x
        )
        .filter((x) => Number(x.soLuong) > 0)
    );
  };

  const increaseQuantity = (item) => {
    setCartItems((prev) =>
      prev.map((x) =>
        Number(x.maMon) === Number(item.maMon)
          ? { ...x, soLuong: Number(x.soLuong) + 1 }
          : x
      )
    );
  };

  const handleCreateOrder = async () => {
    try {
      if (!cartItems || cartItems.length === 0) {
        alert("Giỏ hàng đang trống.");
        return;
      }

      setLoading(true);

      const items = cartItems.map((item) => ({
        maMon: Number(item.maMon),
        soLuong: Number(item.soLuong),
      }));

      const res = await taoDonHang(items);

      alert(`Tạo đơn hàng thành công. Mã đơn: ${res.maDonHang}`);

      setCartItems([]);

      if (typeof onOrderCreated === "function") {
        onOrderCreated(res);
      }

      if (typeof onClose === "function") {
        onClose();
      }
    } catch (err) {
      console.error("Lỗi tạo đơn hàng:", err?.response?.data || err);
      alert(err?.response?.data?.message || "Không thể tạo đơn hàng.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString("vi-VN") + "đ";
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ background: "rgba(0,0,0,0.55)" }}
    >
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header">
            <div>
              <h5 className="modal-title mb-1">
                {table?.tenBan || table?.name || "Bàn"} - Gọi món
              </h5>
              <div className="text-muted small">
                {table?.sucChua ? `Sức chứa: ${table.sucChua} khách` : ""}
                {table?.khuVuc ? ` | Khu vực: ${table.khuVuc}` : ""}
              </div>
            </div>

            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="row g-4">
              <div className="col-lg-7">
                <div className="d-flex gap-2 mb-3">
                  <input
                    className="form-control"
                    placeholder="Tìm tên món..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />

                  <select
                    className="form-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ maxWidth: 220 }}
                  >
                    <option value="all">Tất cả danh mục</option>
                    {categories.map((item) => (
                      <option key={item.maDanhMuc} value={item.maDanhMuc}>
                        {item.tenDanhMuc}
                      </option>
                    ))}
                  </select>
                </div>

                {loadingMenu ? (
                  <div className="text-muted">Đang tải món ăn...</div>
                ) : (
                  <div className="row g-3" style={{ maxHeight: 500, overflowY: "auto" }}>
                    {filteredItems.map((item) => (
                      <div className="col-md-6" key={item.maMon}>
                        <div className="card h-100 border">
                          <div className="card-body">
                            <div className="fw-bold mb-1">{item.tenMon}</div>
                            <div className="small text-muted mb-1">
                              {item.tenDanhMuc || ""}
                            </div>
                            <div className="small text-muted mb-2">
                              {item.moTa || ""}
                            </div>
                            <div className="fw-bold text-success mb-3">
                              {formatCurrency(item.donGia)}
                            </div>

                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => addToCart(item)}
                            >
                              Thêm món
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {!loadingMenu && filteredItems.length === 0 && (
                      <div className="text-muted">Không có món phù hợp.</div>
                    )}
                  </div>
                )}
              </div>

              <div className="col-lg-5">
                <h6 className="fw-bold mb-3">Giỏ hàng mới</h6>

                {cartItems.length === 0 ? (
                  <div className="text-muted">Chưa có món nào trong giỏ hàng.</div>
                ) : (
                  <div className="d-grid gap-3">
                    {cartItems.map((item) => (
                      <div
                        key={item.maMon}
                        className="d-flex justify-content-between align-items-center border rounded p-3"
                      >
                        <div>
                          <div className="fw-semibold">{item.tenMon}</div>
                          <div className="text-success">
                            {formatCurrency(item.donGia)}
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => decreaseQuantity(item)}
                          >
                            -
                          </button>

                          <span>{item.soLuong}</span>

                          <button
                            className="btn btn-outline-success btn-sm"
                            onClick={() => increaseQuantity(item)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <span className="fw-bold">Tổng tạm tính</span>
                  <span className="fw-bold text-primary">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>

                <button
                  className="btn btn-success w-100 mt-3"
                  onClick={handleCreateOrder}
                  disabled={loading}
                >
                  {loading
                    ? "Đang tạo đơn..."
                    : `Tạo đơn mới cho ${table?.tenBan || table?.name || "bàn"}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderModal;