import React, { useState, useMemo, Suspense, lazy } from "react";

const SalesChart = lazy(() => import("./SalesChart"));

export default function MenuDashboard({ receipts = [] }) {
  const [activeTab, setActiveTab] = useState("weekly"); // 'weekly' | 'monthly'
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  // Helper: Hitung Rentang Mingguan (Senin - Minggu)
  const getWeekRange = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust ke Senin
    
    const start = new Date(date);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  };

  // Helper: Hitung Rentang Bulanan
  const getMonthRange = (monthStr) => {
    const [y, m] = monthStr.split("-").map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59, 999);
    return { start, end };
  };

  // Proses Data
  const { summary, chartData, topItems, periodLabel } = useMemo(() => {
    let start, end, label;

    if (activeTab === "weekly") {
      ({ start, end } = getWeekRange(selectedDate));
      label = `${start.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - ${end.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`;
    } else {
      ({ start, end } = getMonthRange(selectedMonth));
      label = start.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
    }

    // Filter Receipts
    const filtered = receipts.filter((r) => {
      const d = new Date(r.date);
      return d >= start && d <= end;
    });

    // 1. Summary
    const totalRevenue = filtered.reduce((sum, r) => sum + r.total, 0);
    const totalQty = filtered.reduce((sum, r) => sum + r.items.reduce((s, i) => s + i.qty, 0), 0);

    // 2. Chart Data
    let chart = [];
    if (activeTab === "weekly") {
      const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
      chart = days.map((d) => ({ name: d, qty: 0 }));
      filtered.forEach((r) => {
        const d = new Date(r.date);
        const dayIdx = d.getDay(); // 0=Minggu
        const mapIdx = dayIdx === 0 ? 6 : dayIdx - 1;
        chart[mapIdx].qty += r.total; // Kita pakai field 'qty' untuk menyimpan Total Revenue agar SalesChart bisa baca
      });
    } else {
      const daysInMonth = end.getDate();
      chart = Array.from({ length: daysInMonth }, (_, i) => ({ name: `${i + 1}`, qty: 0 }));
      filtered.forEach((r) => {
        const d = new Date(r.date);
        const dateNum = d.getDate();
        chart[dateNum - 1].qty += r.total;
      });
    }

    // 3. Top Items
    const itemMap = {};
    filtered.forEach((r) => {
      r.items.forEach((item) => {
        if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, qty: 0, total: 0 };
        itemMap[item.name].qty += item.qty;
        itemMap[item.name].total += item.price * item.qty;
      });
    });
    const items = Object.values(itemMap).sort((a, b) => b.total - a.total);

    return {
      summary: { revenue: totalRevenue, qty: totalQty },
      chartData: chart,
      topItems: items,
      periodLabel: label,
    };
  }, [activeTab, selectedDate, selectedMonth, receipts]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard Penjualan</h1>
          <p className="text-sm text-slate-500 mt-1">Analisis performa bisnis Anda</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab("weekly")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              activeTab === "weekly" ? "bg-blue-50 text-blue-600 shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Mingguan
          </button>
          <button
            onClick={() => setActiveTab("monthly")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              activeTab === "monthly" ? "bg-blue-50 text-blue-600 shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Bulanan
          </button>
        </div>
      </div>

      {/* Filter Control */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="flex-1">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {activeTab === "weekly" ? "Pilih Tanggal (dalam minggu)" : "Pilih Bulan"}
          </label>
          {activeTab === "weekly" ? (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full md:w-auto px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          ) : (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full md:w-auto px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          )}
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Periode Terpilih</div>
          <div className="font-bold text-slate-800">{periodLabel}</div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg shadow-blue-200">
          <div className="text-blue-100 text-sm font-medium mb-1">Total Omset</div>
          <div className="text-3xl font-bold">Rp {summary.revenue.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-sm font-medium mb-1">Item Terjual</div>
          <div className="text-3xl font-bold text-slate-800">{summary.qty} <span className="text-base font-normal text-slate-400">item</span></div>
        </div>
      </div>

      {/* Chart */}
      <Suspense fallback={<div className="p-6 text-center text-slate-500">Memuat grafik...</div>}>
        <SalesChart data={chartData} label={`Grafik Omset (${activeTab === "weekly" ? "Per Hari" : "Per Tanggal"})`} />
      </Suspense>

      {/* Detail Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
          Rincian Menu Terjual
        </div>
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Menu</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Qty</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {topItems.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-slate-400">
                  Tidak ada data penjualan pada periode ini.
                </td>
              </tr>
            ) : (
              topItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{item.qty}</td>
                  <td className="px-6 py-4 text-right font-bold text-blue-600">Rp {item.total.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}