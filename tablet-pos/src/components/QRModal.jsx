import React from 'react';

export default function QRModal({ open, onClose }) {
  if (!open) return null;

  // URL untuk customer view
  const customerUrl = `${window.location.origin}/order`;
  
  // Generate QR Code menggunakan API publik
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(customerUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden transform transition-all scale-100">
        <div className="p-8 text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Scan untuk Memesan</h2>
          <p className="text-slate-500 text-sm mb-6">Pelanggan dapat memindai QR Code ini untuk melihat menu dan memesan langsung.</p>
          
          <div className="bg-white p-3 border-2 border-dashed border-slate-200 rounded-2xl inline-block mb-6 shadow-sm">
            <img src={qrApiUrl} alt="QR Code" className="w-56 h-56 object-contain" />
          </div>
          
          <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-500 break-all border border-slate-100">
            {customerUrl}
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-center">
          <button 
            onClick={onClose}
            className="px-8 py-2.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition shadow-sm"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}