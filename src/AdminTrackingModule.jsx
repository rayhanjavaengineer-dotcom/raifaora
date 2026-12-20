import React,{useCallback,useEffect,useMemo,useState} from 'react';
import './admin-tracking.css';

const money=value=>'৳'+Number(value||0).toLocaleString('en-BD');
const stamp=value=>value?new Date(value).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short'}):'—';
const stageLabels={
  order_confirmed:'Order confirmed',
  preparing:'Preparing your order',
  packaging_completed:'Packaging completed',
  handed_to_courier:'Handed to courier',
  in_transit:'In transit',
  out_for_delivery:'Out for delivery',
  delivered:'Delivered',
  delivery_failed:'Delivery attempt failed',
  delayed:'Shipment delayed',
  returned:'Returned',
  cancelled:'Cancelled'
};
const stagesForStatus={
  pending:[],
  confirmed:['order_confirmed'],
  processing:['preparing','packaging_completed'],
  shipped:['handed_to_courier','in_transit','out_for_delivery','delivery_failed','delayed'],
  delivered:['delivered'],
  returned:['returned'],
  cancelled:['cancelled'],
  refunded:[]
};
const itemLabel=item=>item?.name||item?.product_name||item?.title||'Order item';
const itemQty=item=>Number(item?.quantity??item?.qty??1)||1;

export default function AdminTrackingModule({supabaseUrl,supabaseKey,session,orders=[],onGoOrders=()=>{},onRefresh=()=>{}}){
  const [selectedId,setSelectedId]=useState('');
  const [events,setEvents]=useState([]);
  const [loading,setLoading]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [stage,setStage]=useState('');
  const [location,setLocation]=useState('');
  const [customerNote,setCustomerNote]=useState('');
  const [customerVisible,setCustomerVisible]=useState(true);

  const headers=useMemo(()=>({apikey:supabaseKey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'}),[supabaseKey,session.access_token]);
  const eligibleOrders=useMemo(()=>orders.filter(order=>!order.is_demo&&!order.archived_at),[orders]);
  const selectedOrder=eligibleOrders.find(order=>order.id===selectedId)||eligibleOrders[0]||null;
  const allowedStages=selectedOrder?(stagesForStatus[selectedOrder.status]||[]):[];

  useEffect(()=>{
    if(selectedOrder&&selectedOrder.id!==selectedId)setSelectedId(selectedOrder.id);
  },[selectedOrder,selectedId]);

  const loadEvents=useCallback(async()=>{
    if(!selectedOrder){setEvents([]);return;}
    setLoading(true);setError('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/rpc/admin_get_raifaora_tracking_events',{
        method:'POST',headers,body:JSON.stringify({p_order_id:selectedOrder.id})
      });
      if(!response.ok)throw new Error((await response.text()).slice(0,260)||'Tracking history could not be loaded.');
      const rows=await response.json();
      setEvents(Array.isArray(rows)?rows:[]);
    }catch(e){setError('Tracking history লোড হয়নি: '+(e.message||'Unknown error'));}
    finally{setLoading(false);}
  },[supabaseUrl,headers,selectedOrder?.id]);

  useEffect(()=>{loadEvents();},[loadEvents]);

  useEffect(()=>{
    setStage(allowedStages[0]||'');
    setLocation('');
    setCustomerNote('');
    setNotice('');
  },[selectedOrder?.id,selectedOrder?.status]);

  const submitEvent=async event=>{
    event.preventDefault();
    if(!selectedOrder||!stage)return;
    setSaving(true);setError('');setNotice('');
    try{
      if(!allowedStages.includes(stage))throw new Error('এই Order Status-এর জন্য এই Tracking Stage অনুমোদিত নয়।');
      const idempotencyKey=globalThis.crypto?.randomUUID?.()||('manual-'+Date.now()+'-'+Math.random().toString(36).slice(2,10));
      const response=await fetch(supabaseUrl+'/rest/v1/rpc/admin_add_raifaora_tracking_event',{
        method:'POST',headers,body:JSON.stringify({
          p_order_id:selectedOrder.id,
          p_stage:stage,
          p_location_label:location.trim()||null,
          p_customer_note:customerNote.trim()||null,
          p_customer_visible:customerVisible,
          p_idempotency_key:idempotencyKey
        })
      });
      if(!response.ok)throw new Error((await response.text()).slice(0,280)||'Tracking event could not be saved.');
      const result=await response.json();
      await loadEvents();
      setNotice(result?.duplicate?'এই একই Tracking Event আগে থেকেই সংরক্ষিত আছে।':'নতুন Tracking Event নিরাপদে সংরক্ষণ হয়েছে।');
      setLocation('');setCustomerNote('');
      onRefresh();
    }catch(e){setError('Tracking Event সংরক্ষণ হয়নি: '+(e.message||'Unknown error'));}
    finally{setSaving(false);}
  };

  const counts=useMemo(()=>({
    awaiting:eligibleOrders.filter(o=>['pending','confirmed'].includes(o.status)).length,
    preparing:eligibleOrders.filter(o=>o.status==='processing').length,
    moving:eligibleOrders.filter(o=>o.status==='shipped').length,
    delivered:eligibleOrders.filter(o=>o.status==='delivered').length
  }),[eligibleOrders]);

  const products=Array.isArray(selectedOrder?.items)?selectedOrder.items:[];
  return <section className="ra-tracking-workspace">
    <header className="ra-tracking-hero">
      <div>
        <span className="ra-tracking-eyebrow">RAIFAORA · LOGISTICS CONTROL</span>
        <h2>Hybrid Tracking</h2>
        <p>Shipment visibility, manual milestone updates and a secure event history.</p>
      </div>
      <button type="button" className="ra-tracking-refresh" onClick={()=>{loadEvents();onRefresh();}} disabled={loading}>↻ Refresh data</button>
    </header>

    <div className="ra-tracking-metrics">
      <article><span>AWAITING / CONFIRMATION</span><strong>{counts.awaiting}</strong><small>Pending and confirmed orders</small></article>
      <article><span>PREPARING</span><strong>{counts.preparing}</strong><small>Orders in processing</small></article>
      <article><span>WITH COURIER</span><strong>{counts.moving}</strong><small>Shipped and moving</small></article>
      <article><span>DELIVERED</span><strong>{counts.delivered}</strong><small>Delivered orders</small></article>
    </div>

    <div className="ra-tracking-layout">
      <section className="ra-tracking-panel ra-tracking-order-panel">
        <div className="ra-tracking-panel-head"><div><span>SHIPMENT WORKSPACE</span><h3>Select an order</h3></div><b>{eligibleOrders.length} orders</b></div>
        {!eligibleOrders.length?<div className="ra-tracking-empty">কোনো active non-demo order পাওয়া যায়নি।</div>:<>
          <label className="ra-tracking-field">Order
            <select value={selectedOrder?.id||''} onChange={e=>setSelectedId(e.target.value)}>
              {eligibleOrders.map(order=><option key={order.id} value={order.id}>{order.order_code} · {String(order.status||'').toUpperCase()}</option>)}
            </select>
          </label>
          {selectedOrder&&<>
            <div className="ra-tracking-order-summary">
              <div><small>ORDER NUMBER</small><strong>{selectedOrder.order_code}</strong></div>
              <span className={'ra-tracking-status status-'+selectedOrder.status}>{String(selectedOrder.status||'unknown').replaceAll('_',' ')}</span>
              <div><small>CUSTOMER</small><strong>{selectedOrder.customer_name||'Customer'}</strong></div>
              <div><small>ORDER VALUE</small><strong>{money(selectedOrder.total)}</strong></div>
              <div><small>PAYMENT</small><strong>{String(selectedOrder.payment_status||'pending').replaceAll('_',' ')} · {String(selectedOrder.payment_method||'').toUpperCase()}</strong></div>
              <div><small>ORDER PLACED</small><strong>{stamp(selectedOrder.created_at)}</strong></div>
            </div>
            <div className="ra-tracking-items">
              <b>Items in this order</b>
              {products.length?products.map((item,index)=><div key={item.id||item.product_id||index}><span>{itemLabel(item)} × {itemQty(item)}</span><strong>{money(Number(item?.price||0)*itemQty(item))}</strong></div>):<small>Item details are unavailable in this order record.</small>}
            </div>
            <div className="ra-tracking-courier-summary">
              <div><small>COURIER</small><strong>{selectedOrder.shipping_provider||'Not assigned yet'}</strong></div>
              <div><small>TRACKING / CONSIGNMENT</small><strong>{selectedOrder.tracking_number||'Added before dispatch'}</strong></div>
            </div>
            <button type="button" className="ra-tracking-secondary" onClick={onGoOrders}>Manage order status & courier details →</button>
          </>}
        </>}
      </section>

      <section className="ra-tracking-panel">
        <div className="ra-tracking-panel-head"><div><span>MANUAL MILESTONE</span><h3>Add tracking update</h3></div><i>ADMIN ONLY</i></div>
        {!selectedOrder?<div className="ra-tracking-empty">প্রথমে একটি Order তৈরি করুন।</div>:<>
          <div className="ra-tracking-status-note">বর্তমান Order Status: <b>{String(selectedOrder.status).toUpperCase()}</b>. নিরাপত্তার জন্য আগে Orders tab-এ status update করুন; তারপর matching Tracking Stage যোগ করুন।</div>
          {!allowedStages.length?<div className="ra-tracking-empty">এই Order Status-এ নতুন Tracking Stage যোগ করার কোনো অনুমোদিত ধাপ নেই।</div>:<form className="ra-tracking-event-form" onSubmit={submitEvent}>
            <label className="ra-tracking-field">Tracking stage *
              <select required value={stage} onChange={e=>setStage(e.target.value)}>
                {allowedStages.map(value=><option key={value} value={value}>{stageLabels[value]}</option>)}
              </select>
            </label>
            <label className="ra-tracking-field">Shipment location / hub
              <input value={location} onChange={e=>setLocation(e.target.value)} maxLength={120} placeholder="e.g. Dhaka sorting hub"/>
            </label>
            <label className="ra-tracking-field">Customer-facing note
              <textarea value={customerNote} onChange={e=>setCustomerNote(e.target.value)} maxLength={500} rows={3} placeholder="A short, helpful update for the customer"/>
            </label>
            <label className="ra-tracking-visibility"><input type="checkbox" checked={customerVisible} onChange={e=>setCustomerVisible(e.target.checked)}/> Show this update to the customer</label>
            <button className="ra-tracking-submit" type="submit" disabled={saving||!stage}>{saving?'Saving secure event…':'＋ Save tracking event'}</button>
          </form>}
        </>}
      </section>
    </div>

    <section className="ra-tracking-panel ra-tracking-history">
      <div className="ra-tracking-panel-head"><div><span>IMMUTABLE AUDIT TRAIL</span><h3>Tracking event history</h3></div><b>{events.length} events</b></div>
      {loading?<div className="ra-tracking-empty">Loading tracking history…</div>:events.length?<div className="ra-tracking-event-list">
        {events.map(item=><article key={item.id} className="ra-tracking-event-row">
          <span className="ra-tracking-event-dot"/>
          <div><strong>{stageLabels[item.stage]||item.stage}</strong><small>{stamp(item.event_at)} · {item.source||'manual'} · {item.customer_visible?'Customer visible':'Admin only'}</small>
            {item.location_label&&<p>⌖ {item.location_label}</p>}{item.customer_note&&<p>{item.customer_note}</p>}
          </div>
        </article>)}
      </div>:<div className="ra-tracking-empty">{error?'Tracking history is unavailable until the Staging admin-history RPC migration is applied.':'এখনো কোনো Tracking Event নেই। Order status update করার পর এখানে milestone যোগ করা যাবে।'}</div>}
    </section>

    <div className="ra-tracking-footnote"><span>SECURE BY DESIGN</span><p>Event history is append-only. Customer-facing tracking excludes private contact details, full address and internal admin notes. District ETA and courier automation will be added in the next verified phase.</p></div>
    {notice&&<div className="ra-tracking-inline-success" role="status">{notice}</div>}
  </section>;
}
