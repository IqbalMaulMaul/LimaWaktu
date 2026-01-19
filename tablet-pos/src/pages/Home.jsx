import { useState } from "react";
import Sidebar from "../components/Sidebar";
import MenuDashboard from "../components/MenuDashboard";
import MenuPesanan from "../components/MenuPesanan";
import menus from "../data/menus";

export default function Home() {
  const [active, setActive] = useState("menu");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cart, setCart] = useState([]);

  const addToCart = (menu) => {
    setCart(prev => {
      const found = prev.find(i => i.id === menu.id);
      if (found) {
        return prev.map(i =>
          i.id === menu.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...menu, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev =>
      prev
        .map(i =>
          i.id === id ? { ...i, qty: i.qty - 1 } : i
        )
        .filter(i => i.qty > 0)
    );
  };

  const deleteFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="flex items-center gap-4 p-4 bg-white shadow">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-2xl"
        >
          ☰
        </button>
        <h1 className="font-bold text-lg">Kasir</h1>
      </div>

      {/* SIDEBAR */}
      <Sidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        active={active}
        setActive={setActive}
      />

      {/* CONTENT */}
      <div>
        {active === "menu" && (
          <MenuPesanan
            menus={menus}
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            deleteFromCart={deleteFromCart}
          />
        )}

        {active === "dashboard" && <MenuDashboard />}
      </div>
    </div>
  );
}