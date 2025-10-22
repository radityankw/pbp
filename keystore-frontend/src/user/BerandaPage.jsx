import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProductCardUser from "./components/ProductCardUser";
import Sidebar from "./components/SideBar";
import CartPanel from "./components/CartPanel";
import Header from "./components/Header";
import api from "../services/api";
import "./assets/index.css";

export default function BerandaPageUser() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 🔹 Cek session login
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await api.get("/auth/session", { withCredentials: true });
        if (!res.data.loggedIn) {
          navigate("/"); // kalau belum login, kembali ke beranda umum
        }
      } catch (err) {
        console.error("Gagal memverifikasi session:", err);
        navigate("/"); // fallback ke beranda umum
      }
    };
    checkSession();
  }, [navigate]);

  // 🔹 Ambil data produk & kategori dari backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          api.get("/products", { withCredentials: true }),
          api.get("/categories", { withCredentials: true }),
        ]);
        setProducts(productRes.data);
        setCategories(categoryRes.data);
      } catch (error) {
        console.error("Gagal memuat data produk atau kategori:", error);
      }
    };
    fetchData();
  }, []);

  // 🔹 Tambahkan produk ke keranjang
  const handleAddToCart = (product) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.id === product.id);
      if (existingItem) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  // 🔹 Ubah jumlah item di keranjang
  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // 🔹 Hapus item dari keranjang
  const handleRemoveItem = (id) => {
    setCart((currentCart) => currentCart.filter((item) => item.id !== id));
  };

  // 🔹 Filter produk berdasarkan pencarian & kategori
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      !selectedCategory ||
      p.category === selectedCategory ||
      p.category?.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 🔹 Hitung total item dalam keranjang
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div
      className={`app-container ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      {/* Sidebar */}
      <Sidebar
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        readOnly={true}
      />

      {/* Konten utama */}
      <main className="main-content">
        <Header
          search={search}
          setSearch={setSearch}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onCartClick={() => setIsCartOpen(true)}
          cartCount={cartCount}
        />

        <div className="dashboard">
          <div className="product-list">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <ProductCardUser
                  key={product.id}
                  product={{
                    ...product,
                    categoryName:
                      typeof product.category === "object"
                        ? product.category?.name
                        : product.category,
                  }}
                  onAddToCart={handleAddToCart}
                />
              ))
            ) : (
              <p className="no-products">Produk tidak ditemukan.</p>
            )}
          </div>
        </div>
      </main>

      {/* Panel Keranjang */}
      <CartPanel
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />
    </div>
  );
}
