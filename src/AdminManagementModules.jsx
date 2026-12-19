import React,{useCallback,useEffect,useMemo,useState} from 'react';

const money=value=>'৳'+Number(value||0).toLocaleString('en-BD');
const emptyCoupon=()=>({code:'',discount_type:'percentage',discount_value:'',minimum_order:'0',maximum_discount:'',starts_at:'',ends_at:'',usage_limit:'',active:true});
const emptySlide=()=>({slug:'',category_slug:'',title:'',title_bn:'',description:'',description_bn:'',image_url:'',image_alt:'',image_position:'center',sort_order:0,active:true,starts_at:'',ends_at:''});
const emptyPage=()=>({slug:'',title:'',title_bn:'',content:'',content_bn:'',published:false});
const toLocal=value=>value?new Date(value).toISOString().slice(0,16):'';
const fromLocal=value=>value?new Date(value).toISOString():null;

export default function AdminManagementModules({supabaseUrl,supabaseKey,session,categories=[],activeSection,onSectionChange}){
  const [localSection,setLocalSection]=useState('setup');
  const section=activeSection||localSection;
  const setSection=onSectionChange||setLocalSection;
  const [coupons,setCoupons]=useState([]);
  const [slides,setSlides]=useState([]);
  const [pages,setPages]=useState([]);
  const [settings,setSettings]=useState(null);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [editor,setEditor]=useState('');
  const [editingId,setEditingId]=useState('');
  const [coupon,setCoupon]=useState(emptyCoupon);
  const [slide,setSlide]=useState(emptySlide);
  const [page,setPage]=useState(emptyPage);
  const [storeForm,setStoreForm]=useState({store_name:'RAIFAORA',tagline:'',tagline_bn:'',support_phone:'',whatsapp_number:'',contact_email:'',default_charge:'80',free_delivery_minimum:'',maintenance_mode:false});

  const headers=useMemo(()=>({apikey:supabaseKey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'}),[supabaseKey,session.access_token]);
  const load=useCallback(async()=>{
    setLoading(true);setError('');
    try{
      const [c,s,p,t]=await Promise.all([
        fetch(supabaseUrl+'/rest/v1/coupons?select=*&order=created_at.desc&limit=200',{headers}),
        fetch(supabaseUrl+'/rest/v1/homepage_slides?select=*&order=sort_order.asc,created_at.asc',{headers}),
        fetch(supabaseUrl+'/rest/v1/site_pages?select=*&order=updated_at.desc',{headers}),
        fetch(supabaseUrl+'/rest/v1/store_settings?select=*&singleton=eq.true&limit=1',{headers})
      ]);
      for(const [name,response] of [['Coupons',c],['Homepage slides',s],['Site pages',p],['Store settings',t]])if(!response.ok)throw new Error(name+' লোড করা যায়নি: '+(await response.text()).slice(0,180));
      const [cr,sr,pr,tr]=await Promise.all([c.json(),s.json(),p.json(),t.json()]);
      setCoupons(cr);setSlides(sr);setPages(pr);
      const row=tr[0]||null;setSettings(row);
      if(row)setStoreForm({store_name:row.store_name||'RAIFAORA',tagline:row.tagline||'',tagline_bn:row.tagline_bn||'',support_phone:row.support_phone||'',whatsapp_number:row.whatsapp_number||'',contact_email:row.contact_email||'',default_charge:String(row.delivery_settings?.default_charge??80),free_delivery_minimum:row.delivery_settings?.free_delivery_minimum==null?'':String(row.delivery_settings.free_delivery_minimum),maintenance_mode:!!row.maintenance_mode});
    }catch(e){setError(e.message||'Management data লোড করা যায়নি।');}
    finally{setLoading(false);}
  },[supabaseUrl,headers]);
  useEffect(()=>{load();},[load]);

  const saveRow=async(table,payload,id)=>{
    const response=await fetch(supabaseUrl+'/rest/v1/'+table+(id?'?id=eq.'+encodeURIComponent(id):''),{method:id?'PATCH':'POST',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(payload)});
    if(!response.ok)throw new Error((await response.text()).slice(0,260)||'Save failed');
    return response.json();
  };
  const toggleActive=async(table,row,active,setRows)=>{
    if(!active&&!window.confirm('এটি Inactive করলে Customer Storefront থেকে লুকানো হবে। চালিয়ে যাবেন?'))return;
    setError('');setNotice('');
    try{const rows=await saveRow(table,{active,updated_at:new Date().toISOString()},row.id);setRows(old=>old.map(x=>x.id===row.id?(rows[0]||{...x,active}):x));setNotice('Status update হয়েছে।');}
    catch(e){setError(e.message);}
  };
  const openCoupon=row=>{setEditingId(row?.id||'');setCoupon(row?{...row,maximum_discount:row.maximum_discount??'',usage_limit:row.usage_limit??'',starts_at:toLocal(row.starts_at),ends_at:toLocal(row.ends_at)}:emptyCoupon());setEditor('coupon');setError('');setNotice('');};
  const openSlide=row=>{setEditingId(row?.id||'');setSlide(row?{...row,starts_at:toLocal(row.starts_at),ends_at:toLocal(row.ends_at)}:emptySlide());setEditor('slide');setError('');setNotice('');};
  const openPage=row=>{setEditingId(row?.id||'');setPage(row?{...row}:emptyPage());setEditor('page');setError('');setNotice('');};

  const submitCoupon=async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      const code=coupon.code.trim().toUpperCase();
      const value=Number(coupon.discount_value);
      if(!/^[A-Z0-9_-]{3,32}$/.test(code)||!Number.isInteger(value)||value<1)throw new Error('Coupon code 3–32 অক্ষরের এবং discount value পূরণ করুন।');
      if(coupon.discount_type==='percentage'&&value>100)throw new Error('Percentage discount 100-এর বেশি হতে পারবে না।');
      if(coupon.starts_at&&coupon.ends_at&&new Date(coupon.ends_at)<=new Date(coupon.starts_at))throw new Error('End date অবশ্যই Start date-এর পরে হতে হবে।');
      const payload={code,discount_type:coupon.discount_type,discount_value:value,minimum_order:Math.max(0,Number(coupon.minimum_order)||0),maximum_discount:coupon.maximum_discount===''?null:Number(coupon.maximum_discount)||null,starts_at:fromLocal(coupon.starts_at),ends_at:fromLocal(coupon.ends_at),usage_limit:coupon.usage_limit===''?null:Number(coupon.usage_limit)||null,active:!!coupon.active,updated_at:new Date().toISOString()};
      const rows=await saveRow('coupons',payload,editingId);
      setCoupons(old=>editingId?old.map(x=>x.id===editingId?(rows[0]||{...x,...payload}):x):[...(rows.length?rows:[payload]),...old]);
      setEditor('');setNotice(editingId?'Coupon update হয়েছে।':'Coupon তৈরি হয়েছে।');
    }catch(e){setError(e.message||'Coupon save করা যায়নি।');}
    finally{setSaving(false);}
  };
  const submitSlide=async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      const slug=slide.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      if(!slug||!slide.title.trim()||!/^https?:\/\//i.test(slide.image_url.trim()))throw new Error('Slide slug, title এবং valid image URL প্রয়োজন।');
      if(slide.starts_at&&slide.ends_at&&new Date(slide.ends_at)<=new Date(slide.starts_at))throw new Error('End date অবশ্যই Start date-এর পরে হতে হবে।');
      const payload={slug,category_slug:slide.category_slug||null,title:slide.title.trim(),title_bn:slide.title_bn.trim(),description:slide.description.trim(),description_bn:slide.description_bn.trim(),image_url:slide.image_url.trim(),image_alt:slide.image_alt.trim()||slide.title.trim(),image_position:slide.image_position.trim()||'center',sort_order:Number(slide.sort_order)||0,active:!!slide.active,starts_at:fromLocal(slide.starts_at),ends_at:fromLocal(slide.ends_at),updated_at:new Date().toISOString()};
      const rows=await saveRow('homepage_slides',payload,editingId);
      setSlides(old=>editingId?old.map(x=>x.id===editingId?(rows[0]||{...x,...payload}):x):[...(rows.length?rows:[payload]),...old]);
      setEditor('');setNotice(editingId?'Homepage slide update হয়েছে।':'Homepage slide তৈরি হয়েছে।');
    }catch(e){setError(e.message||'Slide save করা যায়নি।');}
    finally{setSaving(false);}
  };
  const submitPage=async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      const slug=page.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      if(!slug||!page.title.trim())throw new Error('Page slug এবং title পূরণ করুন।');
      const payload={slug,title:page.title.trim(),title_bn:page.title_bn.trim(),content:page.content,content_bn:page.content_bn,published:!!page.published,updated_at:new Date().toISOString()};
      const rows=await saveRow('site_pages',payload,editingId);
      setPages(old=>editingId?old.map(x=>x.id===editingId?(rows[0]||{...x,...payload}):x):[...(rows.length?rows:[payload]),...old]);
      setEditor('');setNotice(editingId?'Site page update হয়েছে।':'Site page তৈরি হয়েছে।');
    }catch(e){setError(e.message||'Page save করা যায়নি।');}
    finally{setSaving(false);}
  };
  const submitSettings=async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      const charge=Number(storeForm.default_charge);
      const free=storeForm.free_delivery_minimum===''?null:Number(storeForm.free_delivery_minimum);
      if(!Number.isFinite(charge)||charge<0||!Number.isInteger(charge)||free!==null&&(!Number.isFinite(free)||free<0))throw new Error('Delivery charge ও free delivery minimum সঠিকভাবে দিন।');
      if(storeForm.maintenance_mode&&!window.confirm('Maintenance mode চালু করলে Customer Storefront-এ প্রভাব পড়তে পারে। নিশ্চিত?')){setSaving(false);return;}
      const payload={store_name:storeForm.store_name.trim()||'RAIFAORA',tagline:storeForm.tagline.trim(),tagline_bn:storeForm.tagline_bn.trim(),support_phone:storeForm.support_phone.trim(),whatsapp_number:storeForm.whatsapp_number.trim(),contact_email:storeForm.contact_email.trim(),delivery_settings:{...(settings?.delivery_settings||{}),default_charge:charge,free_delivery_minimum:free},maintenance_mode:!!storeForm.maintenance_mode,updated_at:new Date().toISOString()};
      const response=await fetch(supabaseUrl+'/rest/v1/store_settings?singleton=eq.true',{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(payload)});
      if(!response.ok)throw new Error((await response.text()).slice(0,260)||'Store settings update failed');
      const rows=await response.json();setSettings(rows[0]||{...settings,...payload});setNotice('Store settings সংরক্ষণ হয়েছে।');
    }catch(e){setError(e.message||'Store settings save করা যায়নি।');}
    finally{setSaving(false);}
  };

  const counts={coupons:coupons.length,slides:slides.length,pages:pages.length};
  return <section className="ra-admin-modules">

    {error&&<div className="ra-admin-error" role="alert">{error}</div>}{notice&&<div className="ra-admin-notice" role="status">{notice}</div>}
    {loading?<div className="ra-admin-loading">Loading store management data…</div>:<>
      {section==='setup'&&<div className="ra-admin-module-panel ra-admin-store-setup">
        <div className="ra-admin-section-title"><div><span>RAIFAORA STORE OPERATIONS</span><h3>Store Setup</h3></div><span className="ra-admin-pill good">STAGING</span></div>
        <p>Manage your store configuration and supporting tools from one secure workspace.</p>
        <div className="ra-admin-setup-grid">
          <button onClick={()=>setSection('coupons')}><span>✧</span><b>Coupons</b><small>{counts.coupons} discount codes</small></button>
          <button onClick={()=>setSection('slides')}><span>▧</span><b>Homepage Slides</b><small>{counts.slides} slides</small></button>
          <button onClick={()=>setSection('pages')}><span>▤</span><b>Site Pages</b><small>{counts.pages} content pages</small></button>
          <button onClick={()=>setSection('settings')}><span>⚙</span><b>Store Settings</b><small>Delivery & contact configuration</small></button>
        </div>
      </div>}

      {section==='coupons'&&<div className="ra-admin-module-panel">
        <div className="ra-admin-section-title"><div><span>DISCOUNT ENGINE</span><h3>Coupon management</h3></div><button className="ra-admin-primary" onClick={()=>openCoupon(null)}>＋ Create coupon</button></div>
        <div className="ra-admin-module-list">{coupons.map(row=><article className="ra-admin-module-card" key={row.id}><div><b>{row.code}</b><small>{row.discount_type==='percentage'?row.discount_value+'% off':money(row.discount_value)+' off'} · Min {money(row.minimum_order)} · Used {row.usage_count||0}{row.usage_limit?' / '+row.usage_limit:''}</small><small>{row.starts_at?new Date(row.starts_at).toLocaleString():'No start'} — {row.ends_at?new Date(row.ends_at).toLocaleString():'No expiry'}</small></div><span className={row.active?'ra-admin-pill good':'ra-admin-pill'}>{row.active?'ACTIVE':'INACTIVE'}</span><div className="ra-admin-product-actions"><button onClick={()=>openCoupon(row)}>Edit</button><button onClick={()=>toggleActive('coupons',row,!row.active,setCoupons)}>{row.active?'Deactivate':'Activate'}</button></div></article>)}{!coupons.length&&<div className="ra-admin-empty">এখনো কোনো Coupon তৈরি হয়নি।</div>}</div>
      </div>}
      {section==='slides'&&<div className="ra-admin-module-panel">
        <div className="ra-admin-section-title"><div><span>STOREFRONT STORYTELLING</span><h3>Homepage slide manager</h3></div><button className="ra-admin-primary" onClick={()=>openSlide(null)}>＋ Add slide</button></div>
        <div className="ra-admin-module-list">{slides.map(row=><article className="ra-admin-module-card ra-admin-slide-card" key={row.id}><img src={row.image_url} alt={row.image_alt||row.title}/><div><b>{row.title}</b><small>{row.title_bn||'বাংলা শিরোনাম নেই'} · /{row.slug}</small><small>Order {row.sort_order} · {row.starts_at?new Date(row.starts_at).toLocaleDateString():'Always'} – {row.ends_at?new Date(row.ends_at).toLocaleDateString():'No end'}</small></div><span className={row.active?'ra-admin-pill good':'ra-admin-pill'}>{row.active?'ACTIVE':'INACTIVE'}</span><div className="ra-admin-product-actions"><button onClick={()=>openSlide(row)}>Edit</button><button onClick={()=>toggleActive('homepage_slides',row,!row.active,setSlides)}>{row.active?'Deactivate':'Activate'}</button></div></article>)}{!slides.length&&<div className="ra-admin-empty">কোনো Homepage Slide নেই।</div>}</div>
      </div>}
      {section==='pages'&&<div className="ra-admin-module-panel">
        <div className="ra-admin-section-title"><div><span>CONTENT MANAGEMENT</span><h3>Store pages</h3></div><button className="ra-admin-primary" onClick={()=>openPage(null)}>＋ Create page</button></div>
        <div className="ra-admin-module-list">{pages.map(row=><article className="ra-admin-module-card" key={row.id}><div><b>{row.title}</b><small>{row.title_bn||'বাংলা শিরোনাম নেই'} · /{row.slug}</small><small>Updated {new Date(row.updated_at).toLocaleString()}</small></div><span className={row.published?'ra-admin-pill good':'ra-admin-pill'}>{row.published?'PUBLISHED':'DRAFT'}</span><div className="ra-admin-product-actions"><button onClick={()=>openPage(row)}>Edit</button></div></article>)}{!pages.length&&<div className="ra-admin-empty">Privacy, Delivery, Returns & Refunds সহ প্রয়োজনীয় Page তৈরি করতে পারো।</div>}</div>
      </div>}
      {section==='settings'&&<form className="ra-admin-module-panel ra-admin-settings-form" onSubmit={submitSettings}>
        <div className="ra-admin-section-title"><div><span>GLOBAL STORE CONFIGURATION</span><h3>Store settings</h3></div><span className="ra-admin-pill good">BDT · Bangladesh</span></div>
        <div className="ra-admin-form-grid"><label>Store name<input value={storeForm.store_name} onChange={e=>setStoreForm(v=>({...v,store_name:e.target.value}))}/></label><label>Support phone<input value={storeForm.support_phone} onChange={e=>setStoreForm(v=>({...v,support_phone:e.target.value}))}/></label><label>WhatsApp number<input value={storeForm.whatsapp_number} onChange={e=>setStoreForm(v=>({...v,whatsapp_number:e.target.value}))}/></label><label>Contact email<input type="email" value={storeForm.contact_email} onChange={e=>setStoreForm(v=>({...v,contact_email:e.target.value}))}/></label><label>English tagline<input value={storeForm.tagline} onChange={e=>setStoreForm(v=>({...v,tagline:e.target.value}))}/></label><label>বাংলা Tagline<input value={storeForm.tagline_bn} onChange={e=>setStoreForm(v=>({...v,tagline_bn:e.target.value}))}/></label></div>
        <h4>Delivery configuration</h4><div className="ra-admin-form-grid"><label>Default delivery charge (৳)<input type="number" min="0" step="1" value={storeForm.default_charge} onChange={e=>setStoreForm(v=>({...v,default_charge:e.target.value}))}/></label><label>Free delivery minimum (৳)<input type="number" min="0" step="1" value={storeForm.free_delivery_minimum} onChange={e=>setStoreForm(v=>({...v,free_delivery_minimum:e.target.value}))} placeholder="Leave blank to disable"/></label></div>
        <div className="ra-admin-settings-note"><b>Payment availability is protected.</b> COD and wallet/card activation are not editable here until the corresponding provider account and gateway approvals are verified. This prevents accidentally offering a payment method that is not ready.</div>
        <label className="ra-admin-maintenance-toggle"><input type="checkbox" checked={storeForm.maintenance_mode} onChange={e=>setStoreForm(v=>({...v,maintenance_mode:e.target.checked}))}/> Maintenance mode (customer storefront availability may be affected)</label>
        <div className="ra-admin-editor-actions"><button className="ra-admin-primary" type="submit" disabled={saving}>{saving?'Saving…':'Save store settings'}</button></div>
      </form>}
    </>}
    {editor==='coupon'&&<form className="ra-admin-editor" onSubmit={submitCoupon}><div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">PROMOTION ENGINE</span><h3>{editingId?'Edit coupon':'Create coupon'}</h3></div><button type="button" onClick={()=>setEditor('')}>✕</button></div><div className="ra-admin-form-grid"><label>Coupon code *<input required maxLength="32" value={coupon.code} onChange={e=>setCoupon(v=>({...v,code:e.target.value.toUpperCase()}))} placeholder="WELCOME10"/></label><label>Discount type<select value={coupon.discount_type} onChange={e=>setCoupon(v=>({...v,discount_type:e.target.value}))}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (৳)</option></select></label><label>Discount value *<input required type="number" min="1" step="1" value={coupon.discount_value} onChange={e=>setCoupon(v=>({...v,discount_value:e.target.value}))}/></label><label>Minimum order (৳)<input type="number" min="0" step="1" value={coupon.minimum_order} onChange={e=>setCoupon(v=>({...v,minimum_order:e.target.value}))}/></label><label>Maximum discount (৳)<input type="number" min="1" value={coupon.maximum_discount} onChange={e=>setCoupon(v=>({...v,maximum_discount:e.target.value}))}/></label><label>Usage limit<input type="number" min="1" value={coupon.usage_limit} onChange={e=>setCoupon(v=>({...v,usage_limit:e.target.value}))} placeholder="Unlimited"/></label><label>Starts at<input type="datetime-local" value={coupon.starts_at} onChange={e=>setCoupon(v=>({...v,starts_at:e.target.value}))}/></label><label>Ends at<input type="datetime-local" value={coupon.ends_at} onChange={e=>setCoupon(v=>({...v,ends_at:e.target.value}))}/></label></div><label className="ra-admin-module-check"><input type="checkbox" checked={coupon.active} onChange={e=>setCoupon(v=>({...v,active:e.target.checked}))}/> Active</label><div className="ra-admin-editor-actions"><button type="button" onClick={()=>setEditor('')}>Cancel</button><button className="ra-admin-primary" disabled={saving}>{saving?'Saving…':'Save coupon'}</button></div></form>}
    {editor==='slide'&&<form className="ra-admin-editor" onSubmit={submitSlide}><div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">HOMEPAGE EXPERIENCE</span><h3>{editingId?'Edit slide':'Add homepage slide'}</h3></div><button type="button" onClick={()=>setEditor('')}>✕</button></div><div className="ra-admin-form-grid"><label>Slide slug *<input required value={slide.slug} onChange={e=>setSlide(v=>({...v,slug:e.target.value}))}/></label><label>Category<select value={slide.category_slug} onChange={e=>setSlide(v=>({...v,category_slug:e.target.value}))}><option value="">No category</option>{categories.map(c=><option key={c.id||c.slug} value={c.slug}>{c.display_name||c.name}</option>)}</select></label><label>English title *<input required value={slide.title} onChange={e=>setSlide(v=>({...v,title:e.target.value}))}/></label><label>বাংলা শিরোনাম<input value={slide.title_bn} onChange={e=>setSlide(v=>({...v,title_bn:e.target.value}))}/></label></div><label>English description<textarea rows="2" value={slide.description} onChange={e=>setSlide(v=>({...v,description:e.target.value}))}/></label><label>বাংলা বিবরণ<textarea rows="2" value={slide.description_bn} onChange={e=>setSlide(v=>({...v,description_bn:e.target.value}))}/></label><label>Image URL *<input required type="url" value={slide.image_url} onChange={e=>setSlide(v=>({...v,image_url:e.target.value}))}/></label><div className="ra-admin-form-grid"><label>Image alt<input value={slide.image_alt} onChange={e=>setSlide(v=>({...v,image_alt:e.target.value}))}/></label><label>Image position<input value={slide.image_position} onChange={e=>setSlide(v=>({...v,image_position:e.target.value}))} placeholder="center"/></label><label>Sort order<input type="number" value={slide.sort_order} onChange={e=>setSlide(v=>({...v,sort_order:e.target.value}))}/></label><label>Starts at<input type="datetime-local" value={slide.starts_at} onChange={e=>setSlide(v=>({...v,starts_at:e.target.value}))}/></label><label>Ends at<input type="datetime-local" value={slide.ends_at} onChange={e=>setSlide(v=>({...v,ends_at:e.target.value}))}/></label></div><label className="ra-admin-module-check"><input type="checkbox" checked={slide.active} onChange={e=>setSlide(v=>({...v,active:e.target.checked}))}/> Active</label><div className="ra-admin-editor-actions"><button type="button" onClick={()=>setEditor('')}>Cancel</button><button className="ra-admin-primary" disabled={saving}>{saving?'Saving…':'Save slide'}</button></div></form>}
    {editor==='page'&&<form className="ra-admin-editor" onSubmit={submitPage}><div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">CONTENT STUDIO</span><h3>{editingId?'Edit site page':'Create site page'}</h3></div><button type="button" onClick={()=>setEditor('')}>✕</button></div><div className="ra-admin-form-grid"><label>Page slug *<input required value={page.slug} onChange={e=>setPage(v=>({...v,slug:e.target.value}))} placeholder="privacy-policy"/></label><label>English title *<input required value={page.title} onChange={e=>setPage(v=>({...v,title:e.target.value}))}/></label><label>বাংলা শিরোনাম<input value={page.title_bn} onChange={e=>setPage(v=>({...v,title_bn:e.target.value}))}/></label></div><label>English content<textarea rows="9" value={page.content} onChange={e=>setPage(v=>({...v,content:e.target.value}))}/></label><label>বাংলা Content<textarea rows="9" value={page.content_bn} onChange={e=>setPage(v=>({...v,content_bn:e.target.value}))}/></label><label className="ra-admin-module-check"><input type="checkbox" checked={page.published} onChange={e=>setPage(v=>({...v,published:e.target.checked}))}/> Publish this page</label><div className="ra-admin-editor-actions"><button type="button" onClick={()=>setEditor('')}>Cancel</button><button className="ra-admin-primary" disabled={saving}>{saving?'Saving…':'Save page'}</button></div></form>}
  </section>;
}
