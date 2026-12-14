import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './admin-dashboard.css';

const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');
const date = value => value ? new Date(value).toLocaleString('en-BD', { dateStyle:'medium', timeStyle:'short' }) : '—';
const statuses = ['pending','confirmed','processing','shipped','delivered','cancelled','returned','refunded'];

export default function AdminDashboard({ supabaseUrl, supabaseKey, session, onSignOut }) {
  const [tab,setTab]=useState('overview');
  const [orders,setOrders]=useState([]);
  const [products,setProducts]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busyOrder,setBusyOrder]=useState('');
  const headers = useMemo(()=>({ apikey:supabaseKey, Authorization:'Bearer '+session.access_token, 'Content-Type':'application/json' }),[supabaseKey,session.access_token]);

  const load = useCallback(async()=>{
    setLoading(true);setError('');
    try {
      const [or,pr]=await Promise.all([
        fetch(supabaseUrl+'/rest/v1/orders?select=id,order_code,customer_name,phone,district,area,address,note,items,subtotal,delivery_charge,total,status,payment_method,payment_status,created_at,is_demo&order=created_at.desc&limit=100',{headers}),
        fetch(supabaseUrl+'/rest/v1/products?select=id,sku,name,category,price,stock,active,is_demo,archived_at&order=sort_order.asc,created_at.asc',{headers})
      ]);
      if(!or.ok) throw new Error('অর্ডার লোড করা যায়নি: '+(await or.text()).slice(0,220));
      if(!pr.ok) throw new Error('পণ্য লোড করা যায়নি: '+(await pr.text()).slice(0,220));
      setOrders(await or.json());setProducts(await pr.json());
    } catch(e){setError(e.message||'Dashboard data লোড করা যায়নি।');}
    finally{setLoading(false);}
  },[supabaseUrl,headers]);

  useEffect(()=>{load();},[load]);

  const updateOrder = async(order, patch)=>{
    setBusyOrder(order.id);setNotice('');setError('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/orders?id=eq.'+encodeURIComponent(order.id),{
        method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({...patch,updated_at:new Date().toISOString()})
      });
      if(!response.ok) throw new Error((await response.text()).slice(0,240)||'Order update failed');
      const rows=await response.json();
      if(rows[0])setOrders(current=>current.map(item=>item.id===order.id?rows[0]:item));
      setNotice('Order '+order.order_code+' updated successfully.');
    }catch(e){setError('অর্ডার আপডেট হয়নি: '+e.message);}
    finally{setBusyOrder('');}
  };

  const pending=orders.filter(o=>o.status==='pending').length;
  const revenue=orders.filter(o=>['confirmed','processing','shipped','delivered'].includes(o.status)).reduce((sum,o)=>sum+Number(o.total||0),0);
  const activeProducts=products.filter(p=>p.active&&!p.archived_at&&!p.is_demo);
  const visibleOrders=tab==='orders'?orders:orders.slice(0,6);

  return <section className="ra-admin-dashboard">
    <header className="ra-admin-head">
      <div><span className="ra-admin-kicker">RAIFAORA · CONTROL CENTRE</span><h2>Admin Dashboard</h2><p>Signed in as {session.user?.email||'Approved administrator'} · {session.role==='super_admin'?'Super Admin':'Admin'}</p></div>
      <div className="ra-admin-head-actions"><button onClick={load} disabled={loading}>↻ Refresh</button><button className="ra-admin-signout" onClick={onSignOut}>Sign out</button></div>
    </header>
    <nav className="ra-admin-tabs">
      {['overview','orders','products'].map(item=><button key={item} className={tab===item?'active':''} onClick={()=>setTab(item)}>{item==='overview'?'Overview':item==='orders'?'Orders':'Products'}</button>)}
    </nav>
    {error&&<div className="ra-admin-error" role="alert">{error}</div>}
    {notice&&<div className="ra-admin-notice" role="status">{notice}</div>}
    {loading?<div className="ra-admin-loading">Loading secure admin data…</div>:<>
      {tab==='overview'&&<div className="ra-admin-overview">
        <div className="ra-admin-stats">
          <article><span>ACTIVE PRODUCTS</span><strong>{activeProducts.length}</strong><small>Verified storefront rows</small></article>
          <article><span>TOTAL ORDERS</span><strong>{orders.length}</strong><small>Latest 100 orders</small></article>
          <article><span>PENDING ORDERS</span><strong>{pending}</strong><small>Awaiting confirmation</small></article>
          <article><span>ORDER VALUE</span><strong>{money(revenue)}</strong><small>Confirmed to delivered</small></article>
        </div>
        <div className="ra-admin-section-title"><div><span>ORDER OPERATIONS</span><h3>Recent orders</h3></div><button onClick={()=>setTab('orders')}>View all orders →</button></div>
        {orders.length?visibleOrders.map(order=><OrderCard key={order.id} order={order} busy={busyOrder===order.id} onStatus={status=>updateOrder(order,{status})} onPayment={payment_status=>updateOrder(order,{payment_status})}/>):<div className="ra-admin-empty">এখনো কোনো অর্ডার নেই। Staging storefront থেকে একটি test order করলে এখানে দেখা যাবে।</div>}
      </div>}
      {tab==='orders'&&<div className="ra-admin-overview"><div className="ra-admin-section-title"><div><span>ORDER QUEUE</span><h3>All recent orders</h3></div><small>{orders.length} records</small></div>{orders.length?orders.map(order=><OrderCard key={order.id} order={order} busy={busyOrder===order.id} onStatus={status=>updateOrder(order,{status})} onPayment={payment_status=>updateOrder(order,{payment_status})}/>):<div className="ra-admin-empty">কোনো অর্ডার পাওয়া যায়নি। আগে Staging website থেকে test order দিন।</div>}</div>}
      {tab==='products'&&<div className="ra-admin-overview"><div className="ra-admin-section-title"><div><span>CATALOGUE</span><h3>Product inventory</h3></div><small>{activeProducts.length} active test/live rows</small></div><div className="ra-admin-table-wrap"><table className="ra-admin-table"><thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead><tbody>{products.filter(p=>!p.is_demo&&!p.archived_at).map(p=><tr key={p.id}><td><b>{p.name}</b><small>{p.id}</small></td><td>{p.category}</td><td>{p.sku||'—'}</td><td>{money(p.price)}</td><td>{p.stock}</td><td><span className={p.active?'ra-admin-pill good':'ra-admin-pill'}>{p.active?'Active':'Inactive'}</span></td></tr>)}</tbody></table></div></div>}
    </>}
    <footer className="ra-admin-footer"><span>Protected by Supabase Auth · Admin allowlist enforced by database RLS</span><span>STAGING ENVIRONMENT</span></footer>
  </section>;
}

function OrderCard({order,busy,onStatus,onPayment}){
  const lines=Array.isArray(order.items)?order.items:[];
  return <article className="ra-admin-order">
    <div className="ra-admin-order-top"><div><span className="ra-admin-order-code">{order.order_code||order.id}</span><small>{date(order.created_at)} {order.is_demo?'· DEMO':''}</small></div><strong>{money(order.total)}</strong></div>
    <div className="ra-admin-order-customer"><b>{order.customer_name}</b><span>{order.phone}</span><span>{[order.area,order.district].filter(Boolean).join(', ')}</span><p>{order.address}</p></div>
    <div className="ra-admin-order-items">{lines.map((line,index)=><span key={index}>{line.name} × {line.quantity} · {money(line.unit_price*line.quantity)}</span>)}</div>
    <div className="ra-admin-order-controls"><label>Order status<select disabled={busy} value={order.status} onChange={e=>onStatus(e.target.value)}>{statuses.map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label><label>Payment<select disabled={busy} value={order.payment_status||'pending'} onChange={e=>onPayment(e.target.value)}>{['pending','paid','failed','partially_refunded','refunded'].map(s=><option key={s} value={s}>{s.replaceAll('_',' ').toUpperCase()}</option>)}</select></label><span>{order.payment_method?.toUpperCase()||'—'} · Subtotal {money(order.subtotal)}</span></div>
  </article>;
}
