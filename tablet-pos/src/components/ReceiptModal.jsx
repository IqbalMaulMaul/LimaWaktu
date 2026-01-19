import React from "react";

export default function ReceiptModal({ open, receipt, onClose }) {
  if (!open || !receipt) return null;

  function printReceipt(r) {
    const win = window.open("", "_blank", "width=600,height=800");
    const itemsHtml = r.items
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
      <div>Nama Pemesan: ${r.customer || "Umum"}</div>
      <div>Metode Pembayaran: ${r.paymentMethod || "CASH"}</div>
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
    <div style={{
      position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.45)", zIndex: 9999
    }}>
      <div style={{ width: 480, background: "#fff", borderRadius: 12, padding: 20, boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}>
        <h3 style={{ margin: 0, marginBottom: 8 }}>Pembayaran Berhasil</h3>
        <p style={{ marginTop: 0, color: "#4b5563" }}>Terima kasih. Pembayaran telah berhasil diproses.</p>

        <div style={{ maxHeight: 300, overflow: "auto", border: "1px solid #f1f5f9", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          <div style={{ fontSize: 13, color: "#374151" }}>
            <div style={{ marginBottom: 8 }}>Nomor: <strong>{receipt.id}</strong></div>
            <div style={{ marginBottom: 8 }}>Nama Pemesan: <strong>{receipt.customer || "Umum"}</strong></div>
            <div style={{ marginBottom: 8 }}>Metode Pembayaran: <strong>{receipt.paymentMethod || "CASH"}</strong></div>
            <div style={{ marginBottom: 8 }}>Tanggal: {new Date(receipt.date).toLocaleString()}</div>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #eee" }}>
                  <th style={{ textAlign: "left", padding: 6 }}>Nama</th>
                  <th style={{ textAlign: "center", padding: 6 }}>Qty</th>
                  <th style={{ textAlign: "right", padding: 6 }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((it) => (
                  <tr key={it.id}>
                    <td style={{ padding: 6 }}>{it.name}</td>
                    <td style={{ padding: 6, textAlign: "center" }}>{it.qty}</td>
                    <td style={{ padding: 6, textAlign: "right" }}>Rp {Number(it.price * it.qty).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 8, textAlign: "right", fontWeight: "700" }}>
              Total: Rp {Number(receipt.total).toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={() => printReceipt(receipt)} style={{ padding: "8px 12px", background: "#10b981", color: "#fff", borderRadius: 8, border: "none" }}>
            Cetak Nota
          </button>
          <button onClick={onClose} style={{ padding: "8px 12px", background: "#e5e7eb", borderRadius: 8, border: "none" }}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}