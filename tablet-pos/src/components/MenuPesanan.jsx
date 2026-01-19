import React, { useState, useMemo } from "react";

export default function MenuPesanan({ menus, cart, addToCart, removeFromCart, onCheckout, banner }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showCartDetail, setShowCartDetail] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");

  // Ambil kategori unik
  const categories = useMemo(() => {
    return ["All", ...new Set(menus.map((m) => m.category))];
  }, [menus]);

  // Filter menu
  const filteredMenus = menus.filter((menu) => {
    const matchCat = selectedCategory === "All" || menu.category === selectedCategory;
    const matchSearch = menu.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Hitung Total
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  // Helper untuk cek qty item di cart
  const getItemQty = (id) => {
    const item = cart.find((i) => i.id === id);
    return item ? item.qty : 0;
  };

  return (
    <div className="w-full max-w-screen-xl mx-auto bg-gray-50 min-h-screen pb-32 md:pb-10">
      
      {/* HEADER: Search (Sticky Paling Atas) */}
      <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-100">
        <div className="px-4 py-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-10 py-3 border-none rounded-xl leading-5 bg-gray-100 text-gray-800 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition duration-200 ease-in-out shadow-inner"
              placeholder="Cari makanan favoritmu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* BANNER SECTION (Scrollable) */}
      {banner && (
        <div className="pt-4 px-4 md:px-6">
          {banner}
        </div>
      )}

      {/* CATEGORIES (Sticky di bawah Search Bar) */}
      <div className="sticky top-[72px] z-20 bg-white shadow-sm">
        <div className="px-4 py-3 overflow-x-auto scrollbar-hide">
          <div className="flex space-x-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-blue-100 text-blue-700 shadow-sm"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MENU LIST */}
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {filteredMenus.map((menu) => {
            const qty = getItemQty(menu.id);
            return (
              <div key={menu.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-50 flex flex-row md:flex-col gap-4 hover:shadow-lg transition-all duration-300">
                {/* Image */}
                <div className="flex-shrink-0 relative">
                  {menu.image ? (
                    <img 
                      src={menu.image} 
                      alt={menu.name} 
                      className="w-28 h-28 md:w-full md:h-48 object-cover rounded-xl bg-gray-100 shadow-sm"
                    />
                  ) : (
                    <div className="w-28 h-28 md:w-full md:h-48 bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 shadow-sm">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-gray-800 line-clamp-2 leading-tight">{menu.name}</h3>
                    <p className="text-xs font-medium text-gray-400 mt-1">{menu.category}</p>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-gray-900 font-extrabold text-lg">Rp {menu.price.toLocaleString()}</span>
                    
                    {/* Add/Remove Button */}
                    {qty === 0 ? (
                      <button 
                        onClick={() => addToCart(menu)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-full text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all"
                      >
                        Tambah
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-gray-50 rounded-full p-1 border border-gray-100">
                        <button onClick={() => removeFromCart(menu.id)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-600 shadow-sm hover:bg-gray-100 font-bold transition">-</button>
                        <span className="font-bold text-gray-800 w-6 text-center text-sm">{qty}</span>
                        <button onClick={() => addToCart(menu)} className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700 font-bold transition">+</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {filteredMenus.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Menu tidak ditemukan</p>
          </div>
        )}
      </div>

      {/* BOTTOM FLOATING CART BAR */}
      {cart.length > 0 && (
        <>
          {/* Spacer agar konten paling bawah tidak tertutup bar */}
          <div className="h-24 md:hidden"></div>

          <div className="fixed bottom-4 left-4 right-4 z-40 md:bottom-6 md:right-6 md:left-auto md:w-96">
              {/* Tombol Utama */}
              <div 
                className="bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-200/50 p-4 flex justify-between items-center cursor-pointer hover:bg-blue-700 transition-all active:scale-[0.98] backdrop-blur-sm bg-opacity-95"
                onClick={() => setShowCartDetail(true)}
              >
                <div className="flex flex-col">
                  <span className="text-xs text-blue-100 font-medium">{totalQty} Item</span>
                  <span className="font-bold text-lg">Rp {totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  Lihat Pesanan
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                </div>
              </div>
          </div>

          {/* CART DETAIL MODAL (Slide Up) */}
          {showCartDetail && (
            <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setShowCartDetail(false)}></div>
              
              <div className="relative bg-white w-full max-w-md md:rounded-2xl rounded-t-2xl shadow-2xl max-h-[80vh] flex flex-col animate-slide-up">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
                  <h2 className="font-bold text-lg text-gray-800">Rincian Pesanan</h2>
                  <button onClick={() => setShowCartDetail(false)} className="p-2 bg-white rounded-full shadow-sm text-gray-500 hover:text-gray-800">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>

                <div className="overflow-y-auto p-4 space-y-4 flex-1">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-800">{item.name}</p>
                        <p className="text-sm text-blue-600 font-semibold">Rp {(item.price * item.qty).toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                        <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 flex items-center justify-center bg-white border rounded text-red-500 font-bold">-</button>
                        <span className="text-sm font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => addToCart(item)} className="w-7 h-7 flex items-center justify-center bg-white border rounded text-green-600 font-bold">+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t bg-white space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Nama Pemesan</label>
                    <input 
                      type="text" 
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Masukkan nama Anda"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Metode Pembayaran</label>
                    <select 
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      <option value="QRIS">QRIS</option>
                      <option value="CASH">Tunai (Bayar di Kasir)</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span>Total</span>
                    <span className="text-blue-600 font-bold text-xl">Rp {totalAmount.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={() => {
                      if (!customerName.trim()) return alert("Mohon isi nama pemesan");
                      onCheckout(cart, customerName, paymentMethod);
                      setShowCartDetail(false);
                    }}
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition"
                  >
                    Pesan Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}