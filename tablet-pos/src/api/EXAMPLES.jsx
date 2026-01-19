/**
 * CONTOH PENGGUNAAN API SERVICES DI FRONTEND
 * 
 * File ini menunjukkan bagaimana menggunakan API services untuk:
 * - Login
 * - Fetch menus
 * - Buat transaksi
 * - Fetch history transaksi
 */

import { useState, useEffect } from 'react';
import { authAPI, menuAPI, transactionAPI } from '../api/services';

// ==================== CONTOH COMPONENT UNTUK LOGIN ====================

export function LoginExample() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await authAPI.login(email, password);
      console.log('Login berhasil:', result);
      // Navigate to home page atau dashboard
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Loading...' : 'Login'}
      </button>
    </form>
  );
}

// ==================== CONTOH COMPONENT UNTUK FETCH MENUS ====================

export function MenuListExample() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const data = await menuAPI.getAll();
      setMenus(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal fetch menu');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading menus...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <h2>Menu List</h2>
      <ul>
        {menus.map((menu) => (
          <li key={menu.id}>
            <strong>{menu.name}</strong> - Rp {menu.price.toLocaleString()}
            <p>Kategori: {menu.category}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ==================== CONTOH COMPONENT UNTUK CREATE TRANSAKSI ====================

export function TransactionExample() {
  const [menus, setMenus] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [paid, setPaid] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const data = await menuAPI.getAll();
      setMenus(data);
    } catch (err) {
      console.error('Fetch menus error:', err);
    }
  };

  const addItemToTransaction = (menuId, quantity) => {
    setSelectedItems([
      ...selectedItems,
      { menu_id: menuId, qty: quantity }
    ]);
  };

  const createTransaction = async () => {
    if (selectedItems.length === 0) {
      alert('Pilih item terlebih dahulu');
      return;
    }

    if (paid <= 0) {
      alert('Masukkan jumlah pembayaran');
      return;
    }

    setLoading(true);
    try {
      const result = await transactionAPI.create(selectedItems, paid);
      setMessage(`Transaksi berhasil! Kembalian: Rp ${result.data.change}`);
      setSelectedItems([]);
      setPaid(0);
    } catch (err) {
      setMessage('Transaksi gagal: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = selectedItems.reduce((sum, item) => {
    const menu = menus.find(m => m.id === item.menu_id);
    return sum + (menu?.price || 0) * item.qty;
  }, 0);

  return (
    <div>
      <h2>Buat Transaksi</h2>
      
      {message && <p>{message}</p>}
      
      <div>
        <h3>Pilih Item</h3>
        {menus.map((menu) => (
          <div key={menu.id}>
            <label>
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    addItemToTransaction(menu.id, 1);
                  }
                }}
              />
              {menu.name} - Rp {menu.price.toLocaleString()}
            </label>
          </div>
        ))}
      </div>

      <div>
        <h3>Selected Items</h3>
        {selectedItems.map((item, idx) => (
          <p key={idx}>
            Menu ID: {item.menu_id}, Qty: {item.qty}
          </p>
        ))}
      </div>

      <div>
        <h3>Total: Rp {totalPrice.toLocaleString()}</h3>
        <input
          type="number"
          value={paid}
          onChange={(e) => setPaid(parseInt(e.target.value) || 0)}
          placeholder="Jumlah pembayaran"
        />
        <p>Kembalian: Rp {(paid - totalPrice).toLocaleString()}</p>
      </div>

      <button onClick={createTransaction} disabled={loading}>
        {loading ? 'Processing...' : 'Selesaikan Transaksi'}
      </button>
    </div>
  );
}

// ==================== CONTOH COMPONENT UNTUK FETCH HISTORY TRANSAKSI ====================

export function TransactionHistoryExample() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await transactionAPI.getAll();
      setTransactions(data);
    } catch (err) {
      console.error('Fetch transactions error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>Transaction History</h2>
      {transactions.map((transaction) => (
        <div key={transaction.id} style={{ border: '1px solid gray', padding: '10px', margin: '10px 0' }}>
          <p><strong>ID:</strong> {transaction.id}</p>
          <p><strong>Total:</strong> Rp {transaction.total.toLocaleString()}</p>
          <p><strong>Dibayar:</strong> Rp {transaction.paid.toLocaleString()}</p>
          <p><strong>Kembalian:</strong> Rp {transaction.change.toLocaleString()}</p>
          <p><strong>Tanggal:</strong> {new Date(transaction.created_at).toLocaleString('id-ID')}</p>
          
          <h4>Items:</h4>
          <ul>
            {transaction.items?.map((item) => (
              <li key={item.id}>
                Menu ID: {item.menu_id}, Qty: {item.qty}, Harga: Rp {item.price.toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default {
  LoginExample,
  MenuListExample,
  TransactionExample,
  TransactionHistoryExample
};
