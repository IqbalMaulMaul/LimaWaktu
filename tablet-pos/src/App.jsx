import React, { useEffect, useState, Suspense, lazy } from "react";
import Sidebar from "./components/Sidebar";
import MenuDashboard from "./components/MenuDashboard";
import MenuPesanan from "./components/MenuPesanan";
import KelolaMenu from "./pages/KelolaMenu";
import Topbar from "./components/Topbar";
import ReceiptModal from "./components/ReceiptModal";
import History from "./pages/History";
import Bookkeeping from "./pages/Bookkeeping";
import KelolaBanner from "./pages/KelolaBanner";
import BannerCarousel from "./components/BannerCarousel";
import { salesData as initialSales } from "./data/salesDummy";
const QRModal = lazy(() => import("./components/QRModal"));

const API_URL = "http://localhost:8000/api";
const SALES_KEY = "pos_sales_v1";
const RECEIPTS_KEY = "pos_receipts_v1";

export default function App() {
  const [page, setPage] = useState("menu");
  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState([]);
  const [isLoadingMenus, setIsLoadingMenus] = useState(true);
  const [menuError, setMenuError] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [sales, setSales] = useState(initialSales);
  const [receipts, setReceipts] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [newOrderQueue, setNewOrderQueue] = useState([]);
  const [banners, setBanners] = useState([]);

  // Load Menu dari Database API
  useEffect(() => {
    const fetchMenus = async () => {
      setIsLoadingMenus(true);
      setMenuError(null);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/menus`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Handle jika backend mengembalikan { data: [...] } atau array langsung [...]
          setMenus(Array.isArray(data) ? data : (data.data || []));
        } else {
          console.error("Gagal load menu:", res.status, res.statusText);
          setMenuError(`Gagal memuat menu (${res.status}). Coba Logout & Login ulang.`);
        }
      } catch (e) {
        console.error("Gagal load menu:", e);
        setMenuError("Gagal terhubung ke server. Pastikan backend berjalan.");
      } finally {
        setIsLoadingMenus(false);
      }
    };
    fetchMenus();
  }, []);

  // Load Banners
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch(`${API_URL}/banners`); // Public route
        if (res.ok) {
          setBanners(await res.json());
        }
      } catch (e) { console.error("Gagal load banner", e); }
    };
    fetchBanners();
  }, []);

  // Load Sales
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SALES_KEY);
      if (raw) setSales(JSON.parse(raw));
    } catch (e) {}
  }, []);

  // Load Receipts & Polling New Orders
  useEffect(() => {
    let isMounted = true;
    
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch(`${API_URL}/transactions`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.ok && isMounted) {
          const data = await res.json();
          
          // Format data API ke format Frontend
          const formatted = data.map(t => ({
            id: t.id,
            date: t.created_at,
            total: t.total,
            customer: t.customer_name || "Pelanggan",
            paymentMethod: t.payment_method || "CASH",
            paymentProof: t.payment_proof,
            items: t.items.map(item => {
              // Cari nama menu dari state menus
              const menu = menus.find(m => m.id === item.menu_id);
              return {
                name: menu ? menu.name : "Menu Terhapus",
                qty: item.qty,
                price: item.price
              };
            })
          })).sort((a, b) => b.id - a.id); // Urutkan dari yang terbaru (ID terbesar)

          setReceipts(prev => {
            // Deteksi pesanan baru
            if (prev.length > 0) {
              const lastId = prev[0].id;
              // Ambil semua transaksi yang ID-nya lebih besar dari yang terakhir disimpan
              const newOrders = formatted.filter(t => t.id > lastId);
              
              if (newOrders.length > 0) {
                // Tambahkan ke antrian notifikasi (hindari duplikat jika ada)
                setNewOrderQueue(prevQ => {
                  const existingIds = new Set(prevQ.map(q => q.id));
                  const unique = newOrders.filter(o => !existingIds.has(o.id));
                  return [...prevQ, ...unique];
                });
              }
            }
            return formatted;
          });
        }
      } catch (e) {
        console.error("Error polling transactions:", e);
      }
    };

    // Initial fetch
    fetchTransactions();

    // Polling setiap 5 detik
    const interval = setInterval(fetchTransactions, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [menus]); // Re-run jika menus berubah (agar nama menu ter-mapping)

  function addToCart(menu) {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === menu.id);
      if (exists) return prev.map((i) => (i.id === menu.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id: menu.id, name: menu.name, price: menu.price, qty: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      if (item.qty > 1) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i));
      return prev.filter((i) => i.id !== id);
    });
  }

  function deleteFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function handleCheckout(currentCart, customerName, paymentMethod) {
    if (!currentCart || currentCart.length === 0) return;
    const total = currentCart.reduce((s, it) => s + it.price * it.qty, 0);
    const receipt = {
      id: Date.now(),
      date: new Date().toISOString(),
      customer: customerName || "Umum",
      paymentMethod: paymentMethod || "CASH",
      items: currentCart,
      total,
    };
    setReceiptData(receipt);
    setShowReceipt(true);
    setCart([]);
    setReceipts((prev) => [receipt, ...prev]);
  }

  return (
    <div className="app flex min-h-screen bg-gray-50">
      <Sidebar onSelect={setPage} active={page} />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <Topbar />
          </div>
          <button 
            onClick={() => setShowQR(true)}
            className="ml-4 bg-white p-2.5 rounded-xl shadow-sm border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-all" 
            title="Tampilkan QR Menu"
          >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4h-4v-2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          </button>
        </div>
        <main>
          {page === "menu" && (
            isLoadingMenus ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-slate-500">Memuat menu...</p>
                </div>
              </div>
            ) : menuError ? (
              <div className="flex flex-col items-center justify-center h-96 text-center">
                <div className="text-red-500 mb-2">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                </div>
                <p className="text-slate-800 font-medium mb-4">{menuError}</p>
                <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Muat Ulang</button>
              </div>
            ) : (
              <>
                <MenuPesanan
                  banner={<BannerCarousel banners={banners} />}
                  menus={menus}
                  cart={cart}
                  addToCart={addToCart}
                  removeFromCart={removeFromCart}
                  deleteFromCart={deleteFromCart}
                  onCheckout={handleCheckout}
                />
              </>
            )
          )}
          {page === "dashboard" && <MenuDashboard receipts={receipts} />}
          {page === "kelola" && <KelolaMenu menus={menus} setMenus={setMenus} />}
          {page === "banner" && <KelolaBanner />}
          {page === "history" && <History receipts={receipts} />}
          {page === "bookkeeping" && <Bookkeeping receipts={receipts} />}
        </main>
      </div>
      
      {/* Popup Notifikasi Pesanan Baru */}
      {newOrderQueue.length > 0 && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center transform transition-all scale-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Pesanan Baru!</h2>
            <p className="text-slate-500 mb-2">
              Pesanan diterima dari <br/>
              <span className="font-bold text-slate-800 text-lg">{newOrderQueue[0].customer || "Pelanggan QR"}</span>
            </p>
            {newOrderQueue.length > 1 && (
              <p className="text-xs text-blue-600 font-bold mb-4 bg-blue-50 py-1 px-2 rounded-lg inline-block">
                +{newOrderQueue.length - 1} pesanan lainnya menunggu
              </p>
            )}
            <div className={`flex gap-3 justify-center ${newOrderQueue.length <= 1 ? "mt-6" : "mt-2"}`}>
              <button 
                onClick={() => setNewOrderQueue(prev => prev.slice(1))}
                className="px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl font-bold transition"
              >
                Tutup
              </button>
              <button 
                onClick={() => {
                  setReceiptData(newOrderQueue[0]);
                  setShowReceipt(true);
                  setNewOrderQueue(prev => prev.slice(1));
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
              >
                Lihat Nota
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptModal open={showReceipt} receipt={receiptData} onClose={() => setShowReceipt(false)} />
      <Suspense fallback={null}>
        <QRModal open={showQR} onClose={() => setShowQR(false)} />
      </Suspense>
    </div>
  );
}