import React, { useEffect, useState } from 'react';
import { ShieldCheck, Copy, RefreshCw, KeyRound, PackageCheck, Eye, EyeOff, ArrowRight, Clock3 } from 'lucide-react';
import './customer-account.css';

const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const field = document.createElement('textarea');
      field.value = value;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

export default function CustomerVault({ supabaseUrl, supabaseKey, vaultToken, onVaultTokenChange }) {
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [showRecoveryKey, setShowRecoveryKey] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [copied, setCopied] = useState('');

  const loadVault = async () => {
    if (!vaultToken || !supabaseUrl || !supabaseKey) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(supabaseUrl.replace(/\/+$/, '') + '/rest/v1/rpc/get_raifaora_private_vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: supabaseKey, Authorization: 'Bearer ' + supabaseKey },
        body: JSON.stringify({ p_vault_token: vaultToken })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Private history could not be loaded.');
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      setMessage(error.message || 'Private history could not be loaded.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { loadVault(); }, [vaultToken, supabaseUrl, supabaseKey]);
  useEffect(() => {
    if (!vaultToken) return;
    const timer = window.setInterval(loadVault, 30000);
    return () => window.clearInterval(timer);
  }, [vaultToken, supabaseUrl, supabaseKey]);

  const copy = async (value, label) => {
    const ok = await copyText(value);
    setCopied(ok ? label : '');
    setMessage(ok ? label + ' copied.' : 'Copy failed. Please select and copy manually.');
  };

  const restoreVault = event => {
    event.preventDefault();
    const value = recoveryInput.trim();
    if (!/^[A-Za-z0-9_-]{43}$/.test(value)) {
      setMessage('Recovery Key অবশ্যই ৪৩-character হতে হবে।');
      return;
    }
    onVaultTokenChange(value);
    setRecoveryInput('');
    setMessage('Recovery Key এই Browser-এ সংরক্ষণ করা হয়েছে।');
  };

  return <section className="ra-customer-vault">
    <div className="ra-vault-intro">
      <ShieldCheck size={21}/>
      <div><b>Passwordless Private Vault</b><p>এই Browser-এর গোপন Recovery Key দিয়ে আপনার অর্ডার ও Tracking Key নিরাপদে ফিরে পাবেন। Email বা Mobile verification প্রয়োজন নেই।</p></div>
    </div>

    <div className="ra-vault-recovery">
      <div className="ra-vault-recovery-head"><span><KeyRound size={15}/> VAULT RECOVERY KEY</span><button type="button" onClick={() => setShowRecoveryKey(value => !value)}>{showRecoveryKey ? <EyeOff size={14}/> : <Eye size={14}/>} {showRecoveryKey ? 'HIDE' : 'SHOW'}</button></div>
      <div className="ra-vault-key-row"><input readOnly type={showRecoveryKey ? 'text' : 'password'} value={vaultToken || ''} aria-label="Vault Recovery Key"/><button type="button" onClick={() => copy(vaultToken, 'Recovery Key')} disabled={!vaultToken}><Copy size={14}/> COPY</button></div>
      <small>এই Key অন্য Browser/Device-এ Restore করলে একই private history পাওয়া যাবে। এটি যার কাছে থাকবে, সে আপনার Vault খুলতে পারবে—গোপন রাখুন।</small>
      <form className="ra-vault-restore" onSubmit={restoreVault}><input value={recoveryInput} onChange={event => setRecoveryInput(event.target.value.trim())} maxLength={43} placeholder="আগের ৪৩-character Recovery Key দিন" autoComplete="off"/><button type="submit" disabled={recoveryInput.length !== 43}>RESTORE <ArrowRight size={13}/></button></form>
    </div>

    <div className="ra-vault-orders-head"><div><PackageCheck size={18}/><span><b>My Private Orders</b><small>প্রতিটি অর্ডারের History ৩০ দিন থাকবে</small></span></div><button type="button" onClick={loadVault} disabled={busy}><RefreshCw size={14}/> REFRESH</button></div>
    {busy && orders.length === 0 ? <p className="ra-vault-empty">Private history লোড হচ্ছে…</p> : orders.length === 0 ? <p className="ra-vault-empty">এখনো কোনো অর্ডার এই Vault-এ যুক্ত হয়নি। এই Browser থেকে নতুন অর্ডার করলে এখানে দেখা যাবে।</p> : <div className="ra-vault-order-list">
      {orders.map(order => {
        const delivered = String(order.status).toLowerCase() === 'delivered';
        return <article className="ra-vault-order" key={order.order_code}>
          <div className="ra-vault-order-head"><div><small>ORDER REFERENCE</small><b>{order.order_code}</b><time>{new Date(order.created_at).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short' })}</time></div><span className={delivered ? 'ra-vault-status delivered' : 'ra-vault-status'}>{String(order.status).replaceAll('_', ' ')}</span></div>
          <div className="ra-vault-order-items">{(order.items || []).map((item, index) => <div key={item.product_id || index}><span>{item.name} × {item.quantity}</span><b>{money(Number(item.unit_price) * Number(item.quantity))}</b></div>)}</div>
          <div className="ra-vault-order-total"><span>Order total</span><b>{money(order.total)}</b></div>
          {!delivered && order.tracking_key ? <div className="ra-vault-tracking-key"><label>SECURE TRACKING KEY <span>AVAILABLE UNTIL DELIVERY</span></label><div><input readOnly value={order.tracking_key}/><button type="button" onClick={() => copy(order.tracking_key, 'Tracking Key')}><Copy size={14}/> COPY</button></div></div> : <div className="ra-vault-delivered-note"><PackageCheck size={14}/> Delivery successful — Tracking Key access closed.</div>}
          <div className="ra-vault-expiry"><Clock3 size={12}/> Customer history expires {new Date(order.history_expires_at).toLocaleDateString('en-BD')}</div>
        </article>;
      })}
    </div>}
    {message && <p className="ra-vault-message" role="status">{message}</p>}
    <p className="ra-vault-privacy-note"><ShieldCheck size={13}/> Vault access is possession-based, not identity-verified. Keep your Recovery Key private. Order records remain in RAIFAORA Admin after customer-history expiry.</p>
  </section>;
}
