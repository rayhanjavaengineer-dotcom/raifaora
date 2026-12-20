import React from 'react';
import { Truck, ShieldCheck, ShoppingBag } from 'lucide-react';
import './customer-tracking.css';

const stageNames = {
  order_confirmed: ['অর্ডার নিশ্চিত', 'Order confirmed'],
  preparing: ['অর্ডার প্রস্তুত হচ্ছে', 'Preparing your order'],
  packaging_completed: ['প্যাকেজিং সম্পন্ন', 'Packaging completed'],
  handed_to_courier: ['কুরিয়ারের কাছে হস্তান্তর', 'Handed to courier'],
  in_transit: ['পথে রয়েছে', 'In transit'],
  out_for_delivery: ['ডেলিভারির জন্য বের হয়েছে', 'Out for delivery'],
  delivered: ['ডেলিভারি সম্পন্ন', 'Delivered'],
  delivery_failed: ['ডেলিভারি চেষ্টা সফল হয়নি', 'Delivery attempt failed'],
  delayed: ['ডেলিভারিতে বিলম্ব', 'Delivery delayed'],
  returned: ['ফেরত পাঠানো হয়েছে', 'Returned'],
  cancelled: ['অর্ডার বাতিল', 'Order cancelled']
};

export default function CustomerTrackingPanel({ trackingResult, bn, money }) {
  const date = value => value ? new Date(value).toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const dateTime = value => value ? new Date(value).toLocaleString('en-BD', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  const status = String(trackingResult.status || 'pending').replaceAll('_', ' ');
  const eta = trackingResult.eta || {};
  const events = Array.isArray(trackingResult.events) ? trackingResult.events : [];
  return <div className="tracking-result tracking-premium">
    <header className="tracking-result-head tracking-premium-head">
      <span>RAIFAORA • {bn ? 'অর্ডার ট্র্যাকিং' : 'ORDER TRACKING'}</span>
      <b>{trackingResult.order_code}</b>
      <em className="tracking-status-pill">{status}</em>
    </header>
    <div className="tracking-result-grid">
      <div><small>{bn ? 'অর্ডারের অবস্থা' : 'ORDER STATUS'}</small><strong>{status}</strong></div>
      <div><small>{bn ? 'পেমেন্ট' : 'PAYMENT'}</small><strong>{String(trackingResult.payment_status || 'pending').replaceAll('_', ' ')}</strong></div>
      <div><small>{bn ? 'সর্বমোট' : 'ORDER TOTAL'}</small><strong>{money(trackingResult.total)}</strong></div>
      <div><small>{bn ? 'অর্ডারের তারিখ' : 'ORDER DATE'}</small><strong>{date(trackingResult.created_at)}</strong></div>
    </div>
    <section className="tracking-glass-section">
      <div className="tracking-section-title"><span className="tracking-section-icon"><Truck size={17}/></span><div><small>SHIPMENT JOURNEY</small><h3>{bn ? 'আপনার অর্ডারের অগ্রগতি' : 'Your delivery progress'}</h3></div></div>
      <div className="tracking-timeline">
        {events.length ? events.map((event, index) => <div className="tracking-timeline-item" key={event.stage + '-' + event.event_at + '-' + index}>
          <span className="tracking-timeline-node"><i/></span>
          <div className="tracking-timeline-copy">
            <strong>{(stageNames[event.stage] || [String(event.stage || '').replaceAll('_', ' '), String(event.stage || '').replaceAll('_', ' ')])[bn ? 0 : 1]}</strong>
            <time>{dateTime(event.event_at)}</time>
            {event.location_label && <span className="tracking-event-location">{event.location_label}</span>}
            {event.customer_note && <p>{event.customer_note}</p>}
          </div>
        </div>) : <div className="tracking-empty-state"><span><ShieldCheck size={18}/></span><p>{bn ? 'আপনার অর্ডারের পরবর্তী আপডেট এখানে দেখা যাবে।' : 'Your shipment updates will appear here as soon as they are added.'}</p></div>}
      </div>
    </section>
    <section className="tracking-glass-section tracking-eta-card">
      <div className="tracking-section-title"><span className="tracking-section-icon"><ShieldCheck size={17}/></span><div><small>DELIVERY ESTIMATE</small><h3>{bn ? 'সম্ভাব্য ডেলিভারি' : 'Estimated delivery'}</h3></div></div>
      {eta.effective_eta_start ? <div className="tracking-eta-value">{date(eta.effective_eta_start)}{eta.effective_eta_end && eta.effective_eta_end !== eta.effective_eta_start ? ' – ' + date(eta.effective_eta_end) : ''}</div> : <p className="tracking-muted">{bn ? 'ডেলিভারির সময়সীমা নিশ্চিত হলে এখানে দেখানো হবে।' : 'Delivery estimate will appear here once it has been verified.'}</p>}
      {eta.district && <span className="tracking-eta-meta">{eta.district}{eta.area_type ? ' · ' + String(eta.area_type).replaceAll('_', ' ') : ''}</span>}
    </section>
    <section className="tracking-glass-section">
      <div className="tracking-section-title"><span className="tracking-section-icon"><Truck size={17}/></span><div><small>COURIER DETAILS</small><h3>{bn ? 'ডেলিভারি পার্টনার' : 'Delivery partner'}</h3></div></div>
      <div className="tracking-courier tracking-courier-premium">
        <div><small>{bn ? 'কুরিয়ার' : 'COURIER'}</small><strong>{eta.courier_provider || trackingResult.shipping_provider || (bn ? 'এখনো নির্ধারণ করা হয়নি' : 'Not assigned yet')}</strong></div>
        <div><small>{bn ? 'ট্র্যাকিং নম্বর' : 'TRACKING NUMBER'}</small><strong>{trackingResult.tracking_number || (bn ? 'পার্সেল পাঠানোর পর দেখাবে' : 'Available after dispatch')}</strong></div>
      </div>
    </section>
    <section className="tracking-glass-section">
      <div className="tracking-section-title"><span className="tracking-section-icon"><ShoppingBag size={17}/></span><div><small>YOUR ITEMS</small><h3>{bn ? 'আপনার অর্ডার' : 'Order summary'}</h3></div></div>
      <div className="tracking-items tracking-items-premium">{(trackingResult.items || []).map((item, index) => <div key={item.product_id || index}><span>{item.name} × {item.quantity}</span><b>{money(item.unit_price * item.quantity)}</b></div>)}</div>
      <div className="tracking-payment-lines">
        <div><span>{bn ? 'পণ্যের মূল্য' : 'Subtotal'}</span><b>{money(trackingResult.subtotal)}</b></div>
        <div><span>{bn ? 'ডেলিভারি চার্জ' : 'Delivery charge'}</span><b>{money(trackingResult.delivery_charge)}</b></div>
        <div className="tracking-total-line"><span>{bn ? 'সর্বমোট' : 'Total'}</span><b>{money(trackingResult.total)}</b></div>
        <div><span>{bn ? 'পরিশোধিত' : 'Paid amount'}</span><b>{trackingResult.paid_amount_known ? money(trackingResult.paid_amount) : (bn ? 'নিশ্চিত নয়' : 'Not confirmed')}</b></div>
        {trackingResult.payment_method === 'cod' && <div className="tracking-cod-line"><span>{bn ? 'ক্যাশ অন ডেলিভারিতে বাকি' : 'COD remaining'}</span><b>{trackingResult.cod_remaining_known ? money(trackingResult.cod_remaining) : (bn ? 'নিশ্চিত নয়' : 'Not confirmed')}</b></div>}
      </div>
    </section>
  </div>;
}
