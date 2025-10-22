import React from "react";
import ProductCardUser from "../user/components/ProductCardUser";
import Sidebar from "../user/components/SideBar";
import Header from "../user/components/Header";
import { useProducts } from "../user/useProducts";
import "../user/index.css";

export default function BerandaPageGuest() {
  const { products, categories } = useProducts();
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("");
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`app-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar 
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(false)}
      />
      <main className="main-content">
        <Header 
          search={search} setSearch={setSearch} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          cartCount={0} showCartButton={false}
        />
        <div className="dashboard">
          <div className="product-list">
            {filteredProducts.map(product => (
              <ProductCardUser key={product.id} product={product} onAddToCart={() => alert('Silakan login untuk menambahkan ke keranjang!')} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}