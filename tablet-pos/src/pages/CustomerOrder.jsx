import React, { useState, useEffect } from "react";
import MenuPesanan from "../components/MenuPesanan";
import BannerCarousel from "../components/BannerCarousel";

// Gunakan localhost jika testing di laptop sendiri.
// Ganti ke IP Address (misal 192.168.1.5) HANYA jika akses dari HP/Tablet lain.
const API_URL = "http://localhost:8000/api"; 

export default function CustomerOrder() {
  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState(null);
  const [showQRISModal, setShowQRISModal] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [banners, setBanners] = useState([]);

  // Load Menu dari Database via API
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        // Token opsional (karena route GET /menus sudah diset public di backend)
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/menus`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          // Handle jika backend mengembalikan { data: [...] } atau array langsung
          setMenus(Array.isArray(data) ? data : (data.data || []));
        } else {
          setError(`Gagal memuat menu (${res.status}). Pastikan server backend berjalan.`);
        }
      } catch (e) {
        console.error("Gagal memuat menu dari database:", e);
        setError("Gagal terhubung ke server. Pastikan Backend berjalan.");
      }
    };
    fetchMenus();
  }, []);

  // Load Banners
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch(`${API_URL}/banners`);
        if (res.ok) {
          setBanners(await res.json());
        }
      } catch (e) { console.error("Gagal load banner", e); }
    };
    fetchBanners();
  }, []);

  // Logic Keranjang Belanja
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

  // Checkout: Kirim Pesanan ke Database via API
  async function handleCheckout(currentCart, customerName, paymentMethod) {
    if (!currentCart || currentCart.length === 0) return;
    
    const total = currentCart.reduce((s, it) => s + it.price * it.qty, 0);
    
    // Validasi sederhana untuk metode pembayaran (jika MenuPesanan mengirim string kosong)
    // Kita asumsikan defaultnya CASH jika tidak dipilih
    const method = paymentMethod || "CASH";

    // Format data sesuai permintaan Backend (API_DOCS.md)
    const payload = {
      items: currentCart.map((item) => ({
        menu_id: item.id,
        qty: item.qty,
      })),
      paid: total, // Asumsi pembayaran lunas (QRIS/Self Order)
      customer_name: customerName,
      payment_method: method
    };

    // Jika QRIS, tahan dulu payloadnya dan buka Modal QRIS
    if (method === "QRIS") {
      setPendingPayload(payload);
      setShowQRISModal(true);
      return;
    }

    // Jika bukan QRIS, kirim langsung
    await sendTransaction(payload);
  }

  async function sendTransaction(payload) {
    try {
      const token = localStorage.getItem("token");
      // CATATAN: Backend harus diupdate agar route POST /transactions bisa diakses guest
      // atau gunakan user guest default.
      const res = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Pesanan berhasil masuk ke sistem!");
        setCart([]);
        // Reset state QRIS jika ada
        setShowQRISModal(false);
        setProofFile(null);
      } else {
        const err = await res.json();
        alert("Gagal mengirim pesanan: " + (err.message || "Error"));
      }
    } catch (e) {
      alert("Error koneksi ke server: " + e.message);
    }
  }

  // Handle Upload Bukti Transfer
  function handleProofUpload(e) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran file terlalu besar (Max 2MB)");
        return;
      }
      setProofFile(file);
    }
  }

  // Submit Pesanan QRIS dengan Bukti
  function submitQRISPayment() {
    if (!proofFile) {
      alert("Mohon upload bukti transfer terlebih dahulu.");
      return;
    }

    // Convert gambar bukti ke Base64 string
    const reader = new FileReader();
    reader.readAsDataURL(proofFile);
    reader.onload = () => {
      const finalPayload = {
        ...pendingPayload,
        payment_proof: reader.result // Menambahkan field bukti bayar ke payload
      };
      sendTransaction(finalPayload);
    };
    reader.onerror = () => alert("Gagal memproses gambar.");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative m-4 text-center">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      <MenuPesanan
        banner={<BannerCarousel banners={banners} />}
        menus={menus}
        cart={cart}
        addToCart={addToCart}
        removeFromCart={removeFromCart}
        deleteFromCart={deleteFromCart}
        onCheckout={handleCheckout}
      />

      {/* Modal QRIS Payment */}
      {showQRISModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center animate-fade-in">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Pembayaran QRIS</h2>
            <p className="text-gray-500 text-sm mb-4">Scan QR Code di bawah untuk membayar</p>
            
            {/* Gambar QRIS dari folder public */}
            <div className="bg-gray-100 p-4 rounded-xl mb-4 inline-block">
              <img src="/images/qris.jpg" alt="QRIS Code" className="w-48 h-48 object-contain mx-auto" />
            </div>

            <div className="text-left mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Upload Bukti Transfer</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleProofUpload}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowQRISModal(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Batal
              </button>
              <button 
                onClick={submitQRISPayment}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
              >
                Kirim Bukti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}