import React from 'react';

const Sidebar = ({ 
  categories, 
  selectedCategory, 
  onCategorySelect, 
  isSidebarOpen, 
  onToggleSidebar 
}) => {
  return (
    <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
      {/* Tombol Toggle (selalu muncul) */}
      <button className="sidebar-toggle" onClick={onToggleSidebar}>
        {isSidebarOpen ? '✕' : '☰'}
      </button>

      {/* Konten Sidebar */}
      {isSidebarOpen && (
        <>
          <h2>Kategori</h2>
          {categories.length === 0 ? (
            <p className="no-categories">Tidak ada kategori.</p>
          ) : (
            <ul>
              {/* Semua Kategori */}
              <li>
                <div
                  className={`category-item ${
                    selectedCategory === "" ? "active" : ""
                  }`}
                  onClick={() => onCategorySelect("")}
                >
                  <span>Semua Kategori</span>
                </div>
              </li>

              {/* Daftar Kategori dari Backend */}
              {categories.map((category) => {
                // Antisipasi data bisa berupa string atau object
                const categoryName =
                  typeof category === "object" ? category.name : category;

                return (
                  <li key={categoryName}>
                    <div
                      className={`category-item ${
                        selectedCategory === categoryName ? "active" : ""
                      }`}
                      onClick={() => onCategorySelect(categoryName)}
                    >
                      <span>{categoryName}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </aside>
  );
};

export default Sidebar;
