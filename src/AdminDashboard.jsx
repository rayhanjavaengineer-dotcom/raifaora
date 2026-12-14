import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './admin-dashboard.css';

const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');
const date = value => value ? new Date(value).toLocaleString('en-BD', { dateStyle:'medium', timeStyle:'short' }) : '—';
const statuses = ['pending','confirmed','processing','shipped','delivered','cancelled','returned','refunded'];
const blankProduct = () => ({ id:'', sku:'', name:'', category:'Kitchen', price:'', old_price:'', stock:'', description:'', image:'', active:true, featured:false, sort_order:0 });
const safeFileName = name => name.normalize('NFKD').replace(/[^a-zA-Z0-9.-]+/g,'-').replace(/^-+|-+$/g,'').slice(-90) || 'product-image';

export default function AdminDashboard({ supabaseUrl, supabaseKey, session, onSignOut }) {
  const [tab,setTab]=useState('overview');
  const [orders,setOrders]=useState([]);
  const [products,setProducts]=useState([]);
  const [reviews,setReviews]=useState([]);
  const [busyReview,setBusyReview]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busyOrder,setBusyOrder]=useState('');
  const [orderQueueView,setOrderQueueView]=useState('active');
  const [saving,setSaving]=useState(false);
  const [editorOpen,setEditorOpen]=useState(false);
  const [editingId,setEditingId]=useState('');
  const [form,setForm]=useState(blankProduct);
  const [imageFile,setImageFile]=useState(null);
  const [imagePreview,setImagePreview]=useState('');
  const [search,setSearch]=useState('');
  const headers = useMemo(()=>({ apikey:supabaseKey, Authorization:'Bearer '+session.access_token, 'Content-Type':'application/json' }),[supabaseKey,session.access_token]);

  const load = useCallback(async()=>{
    setLoading(true);setError('');
    try {
      const [or,pr,rr]=await Promise.all([
        fetch(supabaseUrl+'/rest/v1/orders?select=id,order_code,customer_name,phone,district,area,address,note,items,subtotal,delivery_charge,total,status,payment_method,payment_status,created_at,is_demo,archived_at&order=created_at.desc&limit=200',{headers}),
        fetch(supabaseUrl+'/rest/v1/products?select=id,sku,name,category,price,old_price,stock,image,description,active,is_demo,archived_at,featured,sort_order&order=sort_order.asc,created_at.asc',{headers}),
        fetch(supabaseUrl+'/rest/v1/product_reviews?select=id,product_id,reviewer_name,rating,review_text,published,moderation_status,created_at&order=created_at.desc&limit=200',{headers})
      ]);
      if(!or.ok) throw new Error('অর্ডার লোড করা যায়নি: '+(await or.text()).slice(0,220));
      if(!pr.ok) throw new Error('পণ্য লোড করা যায়নি: '+(await pr.text()).slice(0,220));
      if(!rr.ok) throw new Error('রিভিউ লোড করা যায়নি: '+(await rr.text()).slice(0,220));
      setOrders(await or.json());setProducts(await pr.json());setReviews(await rr.json());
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

  const archiveOrder = async(order, archived)=>{
    const action=archived?'Restore':'Archive';
    if(!window.confirm(`${action} order ${order.order_code||order.id}? ${archived?'এটি Active Orders-এ ফিরে আসবে।':'অর্ডারটি মুছে যাবে না; Archived Orders-এ থাকবে।'}`))return;
    setBusyOrder(order.id);setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/orders?id=eq.'+encodeURIComponent(order.id),{
        method:'PATCH',headers:{...headers,Prefer:'return=representation'},
        body:JSON.stringify({archived_at:archived?null:new Date().toISOString()})
      });
      if(!response.ok)throw new Error((await response.text()).slice(0,240)||'Order archive update failed');
      const rows=await response.json();
      if(rows[0])setOrders(current=>current.map(item=>item.id===order.id?rows[0]:item));
      setNotice(archived?'অর্ডারটি Restore করা হয়েছে।':'অর্ডারটি Archive করা হয়েছে।');
    }catch(e){setError('অর্ডার Archive/Restore হয়নি: '+e.message);}
    finally{setBusyOrder('');}
  };

  const moderateReview = async(review,status)=>{
    setBusyReview(review.id);setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/product_reviews?id=eq.'+encodeURIComponent(review.id),{
        method:'PATCH',headers:{...headers,Prefer:'return=representation'},
        body:JSON.stringify({moderation_status:status,published:status==='approved'})
      });
      if(!response.ok)throw new Error((await response.text()).slice(0,240)||'Review update failed');
      const rows=await response.json();
      if(rows[0])setReviews(current=>current.map(item=>item.id===review.id?rows[0]:item));
      else setReviews(current=>current.map(item=>item.id===review.id?{...item,moderation_status:status,published:status==='approved'}:item));
      setNotice(status==='approved'?'রিভিউ অনুমোদন করে প্রকাশ করা হয়েছে।':status==='rejected'?'রিভিউ প্রত্যাখ্যান করা হয়েছে।':'রিভিউ Pending করা হয়েছে।');
    }catch(e){setError('রিভিউ আপডেট হয়নি: '+e.message);}
    finally{setBusyReview('');}
  };

  const openNew = ()=>{setEditingId('');setForm(blankProduct());setImageFile(null);setImagePreview('');setEditorOpen(true);setError('');setNotice('');};
  const openEdit = p=>{setEditingId(p.id);setForm({...blankProduct(),...p,price:String(p.price??''),old_price:p.old_price==null?'':String(p.old_price),stock:String(p.stock??''),image:p.image||''});setImageFile(null);setImagePreview(p.image||'');setEditorOpen(true);setError('');setNotice('');};
  const uploadImage = async()=>{
    if(!imageFile)return form.image;
    const ext=(imageFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
    const path='products/'+Date.now()+'-'+safeFileName(imageFile.name);
    const response=await fetch(supabaseUrl+'/storage/v1/object/raifaora-products/'+path,{
      method:'POST',
      headers:{apikey:supabaseKey,Authorization:'Bearer '+session.access_token,'Content-Type':imageFile.type||('image/'+ext),'x-upsert':'false'},
      body:imageFile
    });
    if(!response.ok)throw new Error('ছবি আপলোড হয়নি: '+(await response.text()).slice(0,220));
    return supabaseUrl+'/storage/v1/object/public/raifaora-products/'+path;
  };
  const saveProduct = async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      if(!form.name.trim()||!form.sku.trim()||!form.category||Number(form.price)<=0||!Number.isFinite(Number(form.stock))||Number(form.stock)<0)throw new Error('নাম, SKU, ক্যাটাগরি, সঠিক দাম ও স্টক পূরণ করুন।');
      const image=await uploadImage();
      if(!image)throw new Error('পণ্যের একটি ছবি আপলোড বা ছবির URL দিন।');
      const id=editingId||('RAI-'+form.sku.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'-'));
      const payload={
        id,sku:form.sku.trim(),name:form.name.trim(),category:form.category,
        price:Number(form.price),old_price:form.old_price===''?null:Number(form.old_price),
        stock:Math.floor(Number(form.stock)),description:form.description.trim(),image,
        active:!!form.active,is_demo:false,featured:!!form.featured,
        sort_order:Number(form.sort_order)||0,updated_at:new Date().toISOString()
      };
      const response=await fetch(supabaseUrl+'/rest/v1/products'+(editingId?'?id=eq.'+encodeURIComponent(editingId):''),{
        method:editingId?'PATCH':'POST',
        headers:{...headers,Prefer:'return=representation'},
        body:JSON.stringify(payload)
      });
      if(!response.ok)throw new Error('পণ্য সংরক্ষণ হয়নি: '+(await response.text()).slice(0,260));
      const rows=await response.json();
      setProducts(current=>editingId?current.map(p=>p.id===editingId?(rows[0]||payload):p):[...(rows.length?rows:[payload]),...current]);
      setEditorOpen(false);setImageFile(null);setNotice(editingId?'পণ্যের তথ্য আপডেট হয়েছে।':'নতুন পণ্য যোগ হয়েছে।');
    }catch(e){setError(e.message||'পণ্য সংরক্ষণ করা যায়নি।');}
    finally{setSaving(false);}
  };
  const setProductActive=async(product,active)=>{
    setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/products?id=eq.'+encodeURIComponent(product.id),{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({active,updated_at:new Date().toISOString()})});
      if(!response.ok)throw new Error((await response.text()).slice(0,240));
      const rows=await response.json();setProducts(current=>current.map(p=>p.id===product.id?(rows[0]||{...p,active}):p));setNotice(active?'পণ্য Active করা হয়েছে।':'পণ্য Inactive করা হয়েছে।');
    }catch(e){setError('স্ট্যাটাস পরিবর্তন হয়নি: '+e.message);}
  };
  const archiveProduct=async product=>{
    if(!window.confirm('এই পণ্যটি Archive করতে চাও? এটি Storefront থেকে লুকানো হবে।'))return;
    setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/rpc/admin_archive_product',{method:'POST',headers,body:JSON.stringify({p_product_id:product.id})});
      if(!response.ok)throw new Error((await response.text()).slice(0,220));
      setProducts(current=>current.map(p=>p.id===product.id?{...p,active:false,archived_at:new Date().toISOString()}:p));setNotice('পণ্য Archive করা হয়েছে।');
    }catch(e){setError('Archive করা যায়নি: '+e.message);}
  };
  const restoreProduct=async product=>{
    setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/rpc/admin_restore_product',{method:'POST',headers,body:JSON.stringify({p_product_id:product.id})});
      if(!response.ok)throw new Error((await response.text()).slice(0,220));
      setProducts(current=>current.map(p=>p.id===product.id?{...p,active:true,archived_at:null}:p));setNotice('পণ্য Restore করা হয়েছে।');
    }catch(e){setError('Restore করা যায়নি: '+e.message);}
  };

  const pending=orders.filter(o=>o.status==='pending').length;
  const revenue=orders.filter(o=>['confirmed','processing','shipped','delivered'].includes(o.status)).reduce((sum,o)=>sum+Number(o.total||0),0);
  const activeProducts=products.filter(p=>p.active&&!p.archived_at&&!p.is_demo);
  const managedProducts=products.filter(p=>!p.is_demo);
  const filteredProducts=managedProducts.filter(p=>[p.name,p.sku,p.category].some(v=>String(v||'').toLowerCase().includes(search.toLowerCase())));
  const archivedOrders=orders.filter(o=>!!o.archived_at);
  const completedOrders=orders.filter(o=>!o.archived_at&&o.status==='delivered'&&o.payment_status==='paid');
  const activeOrders=orders.filter(o=>!o.archived_at&&!(o.status==='delivered'&&o.payment_status==='paid'));
  const orderQueue=orderQueueView==='archived'?archivedOrders:orderQueueView==='completed'?completedOrders:activeOrders;
  const visibleOrders=activeOrders.slice(0,6);

  return <section className="ra-admin-dashboard">
    <header className="ra-admin-head">
      <div><span className="ra-admin-kicker">RAIFAORA · CONTROL CENTRE</span><h2>Admin Dashboard</h2><p>Signed in as {session.user?.email||'Approved administrator'} · {session.role==='super_admin'?'Super Admin':'Admin'}</p></div>
      <div className="ra-admin-head-actions"><button onClick={load} disabled={loading}>↻ Refresh</button><button className="ra-admin-signout" onClick={onSignOut}>Sign out</button></div>
    </header>
    <nav className="ra-admin-tabs">
      {['overview','orders','products','reviews'].map(item=><button key={item} className={tab===item?'active':''} onClick={()=>setTab(item)}>{item==='overview'?'Overview':item==='orders'?'Orders':item==='products'?'Products':`Reviews (${reviews.filter(r=>r.moderation_status==='pending').length})`}</button>)}
    </nav>
    {error&&<div className="ra-admin-error" role="alert">{error}</div>}
    {notice&&<div className="ra-admin-notice" role="status">{notice}</div>}
    {loading?<div className="ra-admin-loading">Loading secure admin data…</div>:<>
      {tab==='overview'&&<div className="ra-admin-overview">
        <div className="ra-admin-stats">
          <article><span>ACTIVE PRODUCTS</span><strong>{activeProducts.length}</strong><small>Verified storefront rows</small></article>
          <article><span>ACTIVE ORDERS</span><strong>{activeOrders.length}</strong><small>{completedOrders.length} completed · {archivedOrders.length} archived</small></article>
          <article><span>PENDING ORDERS</span><strong>{pending}</strong><small>Awaiting confirmation</small></article>
          <article><span>ORDER VALUE</span><strong>{money(revenue)}</strong><small>Confirmed to delivered</small></article>
        </div>
        <div className="ra-admin-section-title"><div><span>ORDER OPERATIONS</span><h3>Recent orders</h3></div><button onClick={()=>setTab('orders')}>View all orders →</button></div>
        {activeOrders.length?visibleOrders.map(order=><OrderCard key={order.id} order={order} busy={busyOrder===order.id} onStatus={status=>updateOrder(order,{status})} onPayment={payment_status=>updateOrder(order,{payment_status})} onArchive={()=>archiveOrder(order,false)}/>):<div className="ra-admin-empty">এখনো কোনো অর্ডার নেই। Staging storefront থেকে একটি test order করলে এখানে দেখা যাবে।</div>}
      </div>}
      {tab==='orders'&&<div className="ra-admin-overview"><div className="ra-admin-section-title"><div><span>ORDER QUEUE</span><h3>{orderQueueView==='archived'?'Archived orders':orderQueueView==='completed'?'Completed orders':'Active orders'}</h3></div><small>{orderQueue.length} records</small></div><div className="ra-admin-order-archive-tools"><button className={orderQueueView==='active'?'active':''} onClick={()=>setOrderQueueView('active')}>Active ({activeOrders.length})</button><button className={orderQueueView==='completed'?'active':''} onClick={()=>setOrderQueueView('completed')}>Completed ({completedOrders.length})</button><button className={orderQueueView==='archived'?'active':''} onClick={()=>setOrderQueueView('archived')}>Archived ({archivedOrders.length})</button></div>{orderQueue.length?orderQueue.map(order=><OrderCard key={order.id} order={order} busy={busyOrder===order.id} completed={orderQueueView==='completed'} onStatus={status=>updateOrder(order,{status})} onPayment={payment_status=>updateOrder(order,{payment_status})} onArchive={()=>archiveOrder(order,false)} onRestore={()=>archiveOrder(order,true)}/>):<div className="ra-admin-empty">{orderQueueView==='archived'?'কোনো Archived Order নেই।':orderQueueView==='completed'?'এখনো কোনো Completed Order নেই।':'কোনো Active Order পাওয়া যায়নি।'}</div>}</div>}
      {tab==='reviews'&&<div className="ra-admin-overview">
        <div className="ra-admin-section-title"><div><span>CUSTOMER TRUST</span><h3>Review moderation</h3></div><small>{reviews.length} reviews · {reviews.filter(r=>r.moderation_status==='pending').length} pending</small></div>
        <div className="ra-admin-review-list">
          {reviews.map(review=><article className="ra-admin-review" key={review.id}>
            <div className="ra-admin-review-top"><div><b>{review.reviewer_name||'Verified customer'}</b><small>{review.product_id} · {date(review.created_at)}</small></div><span className={'ra-admin-pill '+(review.moderation_status==='approved'?'good':'')}>{(review.moderation_status||'pending').toUpperCase()}</span></div>
            <div className="ra-admin-review-rating" aria-label={review.rating+' out of 5 stars'}>{'★'.repeat(Number(review.rating)||0)}{'☆'.repeat(5-(Number(review.rating)||0))} <small>{review.rating}/5</small></div>
            <p>{review.review_text}</p>
            <div className="ra-admin-review-actions">
              <button disabled={busyReview===review.id||review.moderation_status==='approved'} onClick={()=>moderateReview(review,'approved')}>Approve & publish</button>
              <button className="danger" disabled={busyReview===review.id||review.moderation_status==='rejected'} onClick={()=>moderateReview(review,'rejected')}>Reject</button>
              {review.moderation_status!=='pending'&&<button disabled={busyReview===review.id} onClick={()=>moderateReview(review,'pending')}>Return to pending</button>}
            </div>
          </article>)}
          {!reviews.length&&<div className="ra-admin-empty">এখনো কোনো Customer Review জমা হয়নি।</div>}
        </div>
      </div>}
      {tab==='products'&&<div className="ra-admin-overview">
        <div className="ra-admin-section-title"><div><span>CATALOGUE</span><h3>Product inventory</h3></div><button className="ra-admin-primary" onClick={openNew}>＋ Add new product</button></div>
        <div className="ra-admin-product-tools"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="নাম, SKU বা ক্যাটাগরি দিয়ে খুঁজুন"/><span>{managedProducts.length} products · {activeProducts.length} active</span></div>
        <div className="ra-admin-product-list">{filteredProducts.map(p=><article className="ra-admin-product" key={p.id}>
          <img src={p.image||''} alt={p.name} onError={e=>{e.currentTarget.style.visibility='hidden';}}/>
          <div className="ra-admin-product-main"><b>{p.name}</b><small>{p.sku||p.id} · {p.category}</small><strong>{money(p.price)} <small>· Stock {p.stock}</small></strong><span className={p.archived_at?'ra-admin-pill':'ra-admin-pill good'}>{p.archived_at?'Archived':p.active?'Active':'Inactive'}</span></div>
          <div className="ra-admin-product-actions"><button onClick={()=>openEdit(p)}>Edit</button>{p.archived_at?<button onClick={()=>restoreProduct(p)}>Restore</button>:<><button onClick={()=>setProductActive(p,!p.active)}>{p.active?'Hide':'Publish'}</button><button className="danger" onClick={()=>archiveProduct(p)}>Archive</button></>}</div>
        </article>)}
        {!filteredProducts.length&&<div className="ra-admin-empty">কোনো পণ্য পাওয়া যায়নি। Add new product দিয়ে শুরু করো।</div>}</div>
      </div>}
    </>}
    {editorOpen&&<div className="ra-admin-editor-backdrop"><form className="ra-admin-editor" onSubmit={saveProduct}>
      <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">PRODUCT CATALOGUE</span><h3>{editingId?'Edit product':'Add new product'}</h3></div><button type="button" onClick={()=>setEditorOpen(false)}>✕</button></div>
      <label>Product name *<input required value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Signature Stainless Steel Cookware Set"/></label>
      <div className="ra-admin-form-grid"><label>SKU *<input required value={form.sku} onChange={e=>setForm(v=>({...v,sku:e.target.value}))} placeholder="RAI-P-000065" disabled={!!editingId}/></label><label>Category *<select value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))}>{['Kitchen','Bedroom','Men','Women','Kids & Baby'].map(c=><option key={c}>{c}</option>)}</select></label></div>
      <div className="ra-admin-form-grid"><label>Price (৳) *<input required type="number" min="1" step="1" value={form.price} onChange={e=>setForm(v=>({...v,price:e.target.value}))}/></label><label>Old price (৳)<input type="number" min="0" step="1" value={form.old_price} onChange={e=>setForm(v=>({...v,old_price:e.target.value}))}/></label></div>
      <div className="ra-admin-form-grid"><label>Stock quantity *<input required type="number" min="0" step="1" value={form.stock} onChange={e=>setForm(v=>({...v,stock:e.target.value}))}/></label><label>Sort order<input type="number" step="1" value={form.sort_order} onChange={e=>setForm(v=>({...v,sort_order:e.target.value}))}/></label></div>
      <label>Description<textarea rows="3" value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} placeholder="পণ্যের সংক্ষিপ্ত বিবরণ"/></label>
      <label>Product image *<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file){if(file.size>8*1024*1024){setError('ছবির সাইজ ৮ MB-এর কম হতে হবে।');e.target.value='';return;}setImageFile(file);setImagePreview(URL.createObjectURL(file));}}}/><small>JPG, PNG অথবা WebP · সর্বোচ্চ 8 MB</small></label>
      {imagePreview&&<img className="ra-admin-image-preview" src={imagePreview} alt="Product preview"/>}
      <div className="ra-admin-form-checks"><label><input type="checkbox" checked={!!form.active} onChange={e=>setForm(v=>({...v,active:e.target.checked}))}/> Active / Storefront-এ দেখাবে</label><label><input type="checkbox" checked={!!form.featured} onChange={e=>setForm(v=>({...v,featured:e.target.checked}))}/> Featured product</label></div>
      <div className="ra-admin-editor-actions"><button type="button" onClick={()=>setEditorOpen(false)}>Cancel</button><button className="ra-admin-primary" type="submit" disabled={saving}>{saving?'Saving…':editingId?'Save changes':'Create product'}</button></div>
    </form></div>}
    <footer className="ra-admin-footer"><span>Protected by Supabase Auth · Admin allowlist enforced by database RLS</span><span>STAGING ENVIRONMENT</span></footer>
  </section>;
}

function OrderCard({order,busy,completed=false,onStatus,onPayment,onArchive,onRestore}){
  const lines=Array.isArray(order.items)?order.items:[];
  const paymentIsPaid=order.payment_status==='paid';
  return <article className="ra-admin-order">
    <div className="ra-admin-order-top"><div><span className="ra-admin-order-code">{order.order_code||order.id}</span><small>{date(order.created_at)} {order.is_demo?'· DEMO':''}</small></div><strong>{money(order.total)}</strong></div>
    <div className="ra-admin-order-customer"><b>{order.customer_name}</b><span>{order.phone}</span><span>{[order.area,order.district].filter(Boolean).join(', ')}</span><p>{order.address}</p></div>
    <div className="ra-admin-order-items">{lines.map((line,index)=><span key={index}>{line.name} × {line.quantity} · {money(line.unit_price*line.quantity)}</span>)}</div>
    <div className="ra-admin-order-controls">
      {completed?<div className="ra-admin-order-locked"><span>Order status</span><b className="ra-admin-status-badge">DELIVERED</b></div>:<label>Order status<select disabled={busy} value={order.status} onChange={e=>onStatus(e.target.value)}>{statuses.map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label>}
      {paymentIsPaid?<div className="ra-admin-order-locked"><span>Payment</span><b className="ra-admin-paid-badge">PAID · LOCKED</b></div>:<label>Payment<select disabled={busy} value={order.payment_status||'pending'} onChange={e=>onPayment(e.target.value)}>{['pending','paid','failed','partially_refunded','refunded'].map(s=><option key={s} value={s}>{s.replaceAll('_',' ').toUpperCase()}</option>)}</select></label>}
      <span>{order.payment_method?.toUpperCase()||'—'} · Subtotal {money(order.subtotal)}</span>
    </div>
    <div className="ra-admin-order-archive-action">{order.archived_at?<button disabled={busy} onClick={onRestore}>↶ Restore Order</button>:<button className="danger" disabled={busy} onClick={onArchive}>Archive Order</button>}</div>
  </article>;
}
