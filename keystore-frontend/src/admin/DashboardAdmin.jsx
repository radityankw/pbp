import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import AddProductButton from "./components/AddProductButton";
import AddProductModal from "./components/AddProductModal";
import Sidebar from "./components/Sidebar";
import ProfileButton from "./components/ProfileButton";
import DashboardStats from "./components/DashboardStats";
import AddCategoryModal from "./components/AddCategoryModal";
import api from '../services/api';
import "./assets/index.css";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes, ordersRes, usersRes] = await Promise.all([
          api.get('/products'), api.get('/categories'), api.get('/admin/orders'), api.get('/users')
        ]);
        setProducts(productsRes.data);
        setCategories(categoriesRes.data.map(cat => cat.name));
        setOrders(ordersRes.data.orders);
        setUsers(usersRes.data);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        if (error.response && error.response.status === 401) { logout(); navigate('/login'); }
      }
    };
    fetchData();
  }, [logout, navigate]);

  const handleAddProduct = async (newProduct) => {
    try { const res = await api.post('/products', newProduct); setProducts([...products, { ...res.data, image: `https://via.placeholder.com/250?text=${encodeURIComponent(res.data.name)}` }]); }
    catch (error) { console.error("Failed to add product:", error); }
  };
  const handleDeleteProduct = async (id) => { try { await api.delete(`/products/${id}`); setProducts(products.filter(p => p.id !== id)); } catch (error) { console.error("Failed to delete product:", error); } };
  const handleUpdateStock = async (id, delta) => {
    const product = products.find(p => p.id === id);
    if (product) { const newStock = Math.max(0, product.stock + delta); try { await api.put(`/products/${id}`, { stock: newStock }); setProducts(products.map(p => p.id === id ? { ...p, stock: newStock } : p)); } catch (error) { console.error("Failed to update stock:", error); } }
  };
  const handleAddCategory = async (newCategory) => { if (!categories.includes(newCategory)) { try { await api.post('/categories', { name: newCategory }); setCategories([...categories, newCategory]); } catch (error) { console.error("Failed to add category:", error); } } };
  const handleDeleteCategory = async (categoryToDelete) => { const isCategoryInUse = products.some(p => p.category === categoryToDelete); if (isCategoryInUse) { alert('Kategori tidak bisa dihapus karena masih digunakan oleh produk.'); return; } try { await api.delete(`/categories/${categoryToDelete}`); setCategories(categories.filter(cat => cat !== categoryToDelete)); } catch (error) { console.error("Failed to delete category:", error); } };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const statsData = { orders: { totalOrders: orders.length, totalRevenue: orders.reduce((sum, order) => sum + order.total, 0), pendingOrders: orders.filter(order => order.status === 'DIPROSES').length, }, users: { totalUsers: users.length, } };

  return (
    <div className={`app-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {!isSidebarOpen && <button className="open-sidebar-btn" onClick={() => setIsSidebarOpen(true)}>☰</button>}
      <Sidebar 
        categories={categories} selectedCategory={selectedCategory} onCategorySelect={setSelectedCategory}
        onDeleteCategory={handleDeleteCategory} isSidebarOpen={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen(false)}
        showAddCategoryModal={showAddCategoryModal} setShowAddCategoryModal={setShowAddCategoryModal} onAddCategory={handleAddCategory}
      />
      <main className="main-content">
        <div className="dashboard">
          <ProfileButton onLogout={() => { logout(); navigate('/login'); }} />
          <h1 className="title">Dashboard Produk</h1>
          <DashboardStats products={products} orders={statsData.orders} users={statsData.users} />
          <SearchBar search={search} setSearch={setSearch} />
          <ProductList products={filteredProducts} onDelete={handleDeleteProduct} onUpdateStock={handleUpdateStock} />
          <AddProductButton onClick={() => setShowModal(true)} />
          {showModal && <AddProductModal onClose={() => setShowModal(false)} onAdd={handleAddProduct} categories={categories} />}
          {showAddCategoryModal && <AddCategoryModal onClose={() => setShowAddCategoryModal(false)} onAdd={handleAddCategory} />}
        </div>
      </main>
    </div>
  );
}