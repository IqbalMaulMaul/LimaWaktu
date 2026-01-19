import React, { useMemo, useState } from "react";

export default function History({ receipts = [] }) {
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(""); // yyyy-mm-dd
  const [openIdx, setOpenIdx] = useState(-1);

  const filtered = useMemo(() => {
    const q = String(query || "").trim().toLowerCase();
    return receipts.filter((r) => {
      if (!r) return false;
      if (dateFilter) {
        const rDate = new Date(r.date).toISOString().slice(0, 10);
        if (rDate !== dateFilter) return false;
      }
      if (!q) return true;
      // include search by customer name as well
      const customerMatch = (r.customer || "").toLowerCase().includes(q);
      const idMatch = String(r.id).includes(q);
      const itemMatch = (r.items || []).some((it) => (it.name || "").toLowerCase().includes(q));
      return idMatch || customerMatch || itemMatch;
    });
  }, [receipts, query, dateFilter]);

  function printReceipt(r) {
    const win = window.open("", "_blank", "width=600,height=800");
    const itemsHtml = (r.items || [])
      .map(
        (it) =>
          `<tr>
            <td style="padding:6px;border-bottom:1px solid #eee">${it.name}</td>
            <td style="padding:6px;border-bottom:1px solid #eee;text-align:center">${it.qty}</td>
            <td style="padding:6px;border-bottom:1px solid #eee;text-align:right">Rp ${Number(it.price).toLocaleString()}</td>
            <td style="padding:6px;border-bottom:1px solid #eee;text-align:right">Rp ${Number(it.price * it.qty).toLocaleString()}</td>
          </tr>`
      )
      .join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Nota ${r.id}</title>
    <style>body{font-family:Arial,Helvetica,sans-serif;padding:18px;color:#111}h2{text-align:center}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{padding:8px}th{text-align:left;border-bottom:2px solid #ddd}</style>
    </head><body>
      <h2>Nota Pembayaran</h2>
      <div>Nomor: ${r.id}</div>
      <div>Tanggal: ${new Date(r.date).toLocaleString()}</div>
      <table>
        <thead><tr><th>Nama</th><th style="text-align:center">Qty</th><th style="text-align:right">Harga</th><th style="text-align:right">Subtotal</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <h3 style="text-align:right">Total: Rp ${Number(r.total).toLocaleString()}</h3>
      <script>window.onload = function(){ window.print(); }</script>
    </body></html>`;
    win.document.write(html);
    win.document.close();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Riwayat Transaksi
        </h1>
        <p className="text-sm text-slate-500 mt-1">Lihat semua transaksi Anda</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID, nama pelanggan, atau menu..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {receipts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-100 border-dashed">
          <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.148.416-.245.613a1.5 1.5 0 00-.964 1.579c.213.969.614 1.88 1.207 2.715m0 0c.655.555 1.6.849 2.513.849h1.524c.913 0 1.858-.294 2.513-.849m0 0A24.252 24.252 0 015.48 15.748m0 0c.653-.899 1.288-1.901 1.776-2.986m0 0C7.713 8.947 9.285 7.516 11.25 7.516h1.5c2.25 0 3.822 1.431 4.458 2.756m0 0c.488 1.085 1.123 2.087 1.776 2.986" />
          </svg>
          <div className="text-slate-600 font-medium">Belum ada transaksi</div>
          <p className="text-slate-400 text-sm mt-1">Mulai buat pesanan untuk melihat riwayat di sini</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
          <div className="text-slate-500">Tidak ada transaksi yang cocok dengan pencarian.</div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((receipt) => (
            <div key={receipt.id} className="bg-white rounded-xl shadow-md border border-slate-100 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    <h3 className="font-bold text-slate-900">{receipt.customer || "Pelanggan"}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {new Date(receipt.date).toLocaleString("id-ID")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    Rp {receipt.total.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {receipt.items.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-lg p-3">
                      <div className="text-sm font-medium text-slate-900 line-clamp-2">{item.name}</div>
                      <div className="text-xs text-slate-600 mt-1">x{item.qty}</div>
                      <div className="text-sm font-bold text-blue-600 mt-2">Rp {(item.price * item.qty).toLocaleString()}</div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t">
                  <span className="text-sm font-medium text-slate-700">Total Transaksi:</span>
                  <span className="text-lg font-bold text-blue-600">Rp {receipt.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}