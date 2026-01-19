import React, { useState } from "react";

export default function Bookkeeping({ receipts }) {
  const [selectedProof, setSelectedProof] = useState(null);

  // Filter hanya transaksi yang punya bukti bayar atau metode QRIS
  const qrisReceipts = receipts.filter(r => r.paymentMethod === "QRIS" || r.paymentProof);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Pembukuan & Bukti Transfer</h2>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-gray-800 font-bold border-b">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Tanggal</th>
              <th className="p-4">Pelanggan</th>
              <th className="p-4">Total</th>
              <th className="p-4 text-center">Bukti Transfer</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {qrisReceipts.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-400">Belum ada data pembayaran QRIS/Transfer</td>
              </tr>
            ) : (
              qrisReceipts.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-4">#{item.id}</td>
                  <td className="p-4">{new Date(item.date).toLocaleString()}</td>
                  <td className="p-4 font-medium text-gray-800">{item.customer}</td>
                  <td className="p-4 text-blue-600 font-bold">Rp {item.total.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    {item.paymentProof ? (
                      <button 
                        onClick={() => setSelectedProof(item)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition"
                      >
                        Lihat Bukti
                      </button>
                    ) : (
                      <span className="text-gray-400 text-xs italic">Tidak ada</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Lihat Bukti */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setSelectedProof(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 overflow-hidden relative" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Bukti Transfer #{selectedProof.id}</h3>
              <button onClick={() => setSelectedProof(null)} className="p-1 hover:bg-gray-100 rounded-full">
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="bg-gray-100 rounded-xl overflow-hidden mb-4 border">
              <img src={selectedProof.paymentProof} alt="Bukti Transfer" className="w-full h-auto object-contain max-h-[60vh]" />
            </div>

            <div className="flex gap-3">
              <a 
                href={selectedProof.paymentProof} 
                download={`bukti-transfer-${selectedProof.id}.jpg`}
                className="flex-1 py-2.5 bg-blue-600 text-white text-center rounded-xl font-bold hover:bg-blue-700 transition"
              >
                Download Gambar
              </a>
              <button 
                onClick={() => setSelectedProof(null)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}