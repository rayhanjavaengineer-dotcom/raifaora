import React, { useMemo, useState } from 'react';

const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');
const dayKey = value => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
};
const csvCell = value => '"' + String(value ?? '').replace(/"/g,'""') + '"';
const download = (name, type, content) => {
  const blob = new Blob(['\uFEFF', content], {type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name; document.body.appendChild(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
};

export default function AdminSalesReports({ orders = [], products = [] }) {
  const today = dayKey(new Date());
  const monthStart = dayKey(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [from, setFrom] = useState(monthStart);
  const [to, setTo] = useState(today);
  const [reportType, setReportType] = useState('all');

  const reportOrders = useMemo(() => orders.filter(order => {
    if (order.is_demo || order.archived_at) return false;
    const created = dayKey(order.created_at);
    if (!created || (from && created < from) || (to && created > to)) return false;
    if (reportType === 'paid') return order.payment_status === 'paid';
    if (reportType === 'pending') return (order.payment_status || 'pending') === 'pending';
    if (reportType === 'refunded') return ['partially_refunded','refunded'].includes(order.payment_status);
    return true;
  }), [orders, from, to, reportType]);

  const metrics = useMemo(() => {
    const paid = reportOrders.filter(o => o.payment_status === 'paid');
    const pending = reportOrders.filter(o => (o.payment_status || 'pending') === 'pending');
    const refunded = reportOrders.filter(o => ['partially_refunded','refunded'].includes(o.payment_status));
    const eligible = o => ['confirmed','processing','shipped','delivered'].includes(o.status);
    return {
      count: reportOrders.length,
      paidCount: paid.length,
      paidValue: paid.filter(eligible).reduce((sum,o)=>sum+Number(o.total||0),0),
      pendingValue: pending.reduce((sum,o)=>sum+Number(o.total||0),0),
      refundedCount: refunded.length,
      refundedOrderValue: refunded.reduce((sum,o)=>sum+Number(o.total||0),0)
    };
  }, [reportOrders]);

  const productRows = useMemo(() => {
    const map = new Map();
    reportOrders.forEach(order => {
      (Array.isArray(order.items) ? order.items : []).forEach(line => {
        const id = String(line.product_id || line.id || line.name || 'unknown');
        const row = map.get(id) || {id, name:line.name || 'Unnamed product', quantity:0, gross:0, paidQuantity:0, paidValue:0};
        const quantity = Number(line.quantity || 0);
        const value = Number(line.unit_price || line.price || 0) * quantity;
        row.quantity += quantity; row.gross += value;
        if (order.payment_status === 'paid') { row.paidQuantity += quantity; row.paidValue += value; }
        map.set(id,row);
      });
    });
    return [...map.values()].sort((a,b)=>b.quantity-a.quantity);
  }, [reportOrders]);

  const exportRows = reportOrders.map(order => ({
    order_code: order.order_code || order.id,
    date: order.created_at,
    customer: order.customer_name,
    phone: order.phone,
    status: order.status,
    payment_status: order.payment_status || 'pending',
    payment_method: order.payment_method,
    subtotal: Number(order.subtotal || 0),
    delivery_charge: Number(order.delivery_charge || 0),
    order_total: Number(order.total || 0)
  }));
  const exportOrders = format => {
    const headers = ['Order ID','Created At','Customer','Phone','Order Status','Payment Status','Payment Method','Subtotal','Delivery Charge','Order Total'];
    const rows = exportRows.map(o=>[o.order_code,o.date,o.customer,o.phone,o.status,o.payment_status,o.payment_method,o.subtotal,o.delivery_charge,o.order_total]);
    const fileDate = from + '-to-' + to;
    if (format === 'csv') {
      download('raifaora-sales-'+fileDate+'.csv','text/csv;charset=utf-8', [headers,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n'));
    } else {
      const table = [headers,...rows].map(row=>'<tr>'+row.map(cell=>'<td>'+String(cell ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</td>').join('')+'</tr>').join('');
      download('raifaora-sales-'+fileDate+'.xls','application/vnd.ms-excel;charset=utf-8','<html><head><meta charset="utf-8"></head><body><table>'+table+'</table></body></html>');
    }
  };
  const exportProducts = format => {
    const headers = ['Product ID','Product','Units Sold','Gross Item Value','Paid Units','Paid Item Value'];
    const rows = productRows.map(p=>[p.id,p.name,p.quantity,p.gross,p.paidQuantity,p.paidValue]);
    if(format==='csv') download('raifaora-product-sales-'+from+'-to-'+to+'.csv','text/csv;charset=utf-8',[headers,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n'));
    else {
      const table=[headers,...rows].map(row=>'<tr>'+row.map(cell=>'<td>'+String(cell??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</td>').join('')+'</tr>').join('');
      download('raifaora-product-sales-'+from+'-to-'+to+'.xls','application/vnd.ms-excel;charset=utf-8','<html><head><meta charset="utf-8"></head><body><table>'+table+'</table></body></html>');
    }
  };

  return <div className="ra-admin-overview ra-admin-sales-reports">
    <div className="ra-admin-section-title"><div><span>BUSINESS INTELLIGENCE</span><h3>Sales Reports</h3></div><small>{orders.filter(o=>!o.is_demo&&!o.archived_at).length} loaded business orders</small></div>
    <section className="ra-admin-glass-panel ra-admin-report-filters">
      <label>From date<input type="date" value={from} max={to || undefined} onChange={e=>setFrom(e.target.value)}/></label>
      <label>To date<input type="date" value={to} min={from || undefined} onChange={e=>setTo(e.target.value)}/></label>
      <label>Payment filter<select value={reportType} onChange={e=>setReportType(e.target.value)}><option value="all">All payments</option><option value="paid">Paid only</option><option value="pending">Pending only</option><option value="refunded">Refunded / partially refunded</option></select></label>
      <button type="button" onClick={()=>{setFrom(monthStart);setTo(today);setReportType('all');}}>This month</button>
      <button type="button" onClick={()=>{setFrom('');setTo('');setReportType('all');}}>All dates</button>
    </section>
    <div className="ra-admin-stats ra-admin-report-stats">
      <article className="stat-orders"><span>ORDERS IN PERIOD</span><strong>{metrics.count}</strong><small>Non-demo, non-archived</small></article>
      <article className="stat-value"><span>PAID ORDER VALUE</span><strong>{money(metrics.paidValue)}</strong><small>{metrics.paidCount} paid orders · eligible statuses</small></article>
      <article className="stat-pending"><span>PENDING PAYMENT VALUE</span><strong>{money(metrics.pendingValue)}</strong><small>{reportOrders.filter(o=>(o.payment_status||'pending')==='pending').length} pending payments</small></article>
      <article className="stat-products"><span>REFUNDED ORDER VALUE</span><strong>{money(metrics.refundedOrderValue)}</strong><small>{metrics.refundedCount} orders · full order total, not refund payout</small></article>
    </div>
    <section className="ra-admin-glass-panel ra-admin-report-panel">
      <div className="ra-admin-panel-heading"><div><span>ORDER EXPORT</span><h3>Order-wise Sales</h3><small>Order totals are reported separately from collected payments.</small></div><div className="ra-admin-report-actions"><button type="button" onClick={()=>exportOrders('csv')}>Export CSV</button><button type="button" onClick={()=>exportOrders('xls')}>Export Excel</button></div></div>
      <div className="ra-admin-report-table-wrap"><table className="ra-admin-report-table"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead><tbody>
        {reportOrders.slice(0,100).map(order=><tr key={order.id}><td>{order.order_code||order.id}</td><td>{new Date(order.created_at).toLocaleDateString('en-BD')}</td><td>{order.customer_name||'—'}</td><td>{String(order.status||'').toUpperCase()}</td><td>{String(order.payment_status||'pending').replaceAll('_',' ').toUpperCase()}</td><td>{money(order.total)}</td></tr>)}
        {!reportOrders.length&&<tr><td colSpan="6">এই সময়সীমায় কোনো অর্ডার পাওয়া যায়নি।</td></tr>}
      </tbody></table></div>
      {reportOrders.length>100&&<small>এখানে প্রথম ১০০টি Order দেখানো হচ্ছে; Export-এ সব filtered order অন্তর্ভুক্ত।</small>}
    </section>
    <section className="ra-admin-glass-panel ra-admin-report-panel">
      <div className="ra-admin-panel-heading"><div><span>PRODUCT PERFORMANCE</span><h3>Product-wise Sales</h3><small>Units and item values derived from saved order lines.</small></div><div className="ra-admin-report-actions"><button type="button" onClick={()=>exportProducts('csv')}>Export CSV</button><button type="button" onClick={()=>exportProducts('xls')}>Export Excel</button></div></div>
      <div className="ra-admin-report-table-wrap"><table className="ra-admin-report-table"><thead><tr><th>Product</th><th>Units</th><th>Gross item value</th><th>Paid units</th><th>Paid item value</th></tr></thead><tbody>
        {productRows.slice(0,100).map(row=><tr key={row.id}><td>{row.name}</td><td>{row.quantity}</td><td>{money(row.gross)}</td><td>{row.paidQuantity}</td><td>{money(row.paidValue)}</td></tr>)}
        {!productRows.length&&<tr><td colSpan="5">এই সময়সীমায় Product Sales পাওয়া যায়নি।</td></tr>}
      </tbody></table></div>
    </section>
    <p className="ra-admin-report-disclaimer">রিপোর্টে Demo ও Archived Order বাদ। Paid Order Value-তে শুধু paid payment এবং confirmed/processing/shipped/delivered status অন্তর্ভুক্ত। Refunded Order Value হলো সংশ্লিষ্ট অর্ডারের সম্পূর্ণ total; প্রকৃত partial refund amount নয়।</p>
  </div>;
}
