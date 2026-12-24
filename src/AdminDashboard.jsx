import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './admin-dashboard.css';
import './admin-glass-theme.css';
import AdminManagementModules from './AdminManagementModules.jsx';
import AdminTrackingModule from './AdminTrackingModule.jsx';
import AdminSalesReports from './AdminSalesReports.jsx';

const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');
const date = value => value ? new Date(value).toLocaleString('en-BD', { dateStyle:'medium', timeStyle:'short' }) : '—';
const statuses = ['pending','confirmed','processing','shipped','delivered','cancelled','returned','refunded'];
const allowedOrderTransitions = { pending:['confirmed','cancelled'], confirmed:['processing','cancelled'], processing:['shipped','cancelled'], shipped:['delivered','returned'], delivered:['returned'], cancelled:[], returned:['refunded'], refunded:[] };
const blankProduct = () => ({ id:'', sku:'', name:'', category:'Kitchen', subcategory_id:'', price:'', old_price:'', stock:'', description:'', image:'', attributes_json:'{}', active:true, featured:false, sort_order:0 });
const safeFileName = name => name.normalize('NFKD').replace(/[^a-zA-Z0-9.-]+/g,'-').replace(/^-+|-+$/g,'').slice(-90) || 'product-image';
const fetchAllOrderRows = async (url, headers) => {
  const rows=[]; const pageSize=1000; let offset=0;
  while(true){
    const response=await fetch(url+'&limit='+pageSize,{headers:{...headers,Range:offset+'-'+(offset+pageSize-1),'Range-Unit':'items'}});
    if(!response.ok) throw new Error('অর্ডার লোড করা যায়নি: '+(await response.text()).slice(0,220));
    const page=await response.json(); rows.push(...page);
    if(page.length<pageSize) break;
    offset+=pageSize;
    if(offset>=50000) break;
  }
  return rows;
};

export default function AdminDashboard({ supabaseUrl, supabaseKey, session, onSignOut }) {
  const [tab,setTab]=useState('overview');
  const [storeSection,setStoreSection]=useState('setup');
  const [mobileMenuOpen,setMobileMenuOpen]=useState(false);
  const adminTheme='dark';
  const [orders,setOrders]=useState([]);
  const [products,setProducts]=useState([]);
  const [categories,setCategories]=useState([]);
  const [subcategories,setSubcategories]=useState([]);
  const [subcategoryEditorOpen,setSubcategoryEditorOpen]=useState(false);
  const [editingSubcategoryId,setEditingSubcategoryId]=useState('');
  const [subcategoryForm,setSubcategoryForm]=useState({category_id:'',name:'',name_bn:'',description:'',description_bn:'',sort_order:0,active:true});
  const [subcategorySaving,setSubcategorySaving]=useState(false);
  const [categoryEditorOpen,setCategoryEditorOpen]=useState(false);
  const [editingCategoryId,setEditingCategoryId]=useState('');
  const [categoryForm,setCategoryForm]=useState({slug:'',name:'',display_name:'',name_bn:'',description:'',description_bn:'',image_url:'',image_alt:'',sort_order:0,active:true});
  const [categoryImageFile,setCategoryImageFile]=useState(null);
  const [categoryImagePreview,setCategoryImagePreview]=useState('');
  const [categorySaving,setCategorySaving]=useState(false);
  const [reviews,setReviews]=useState([]);
  const [busyReview,setBusyReview]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busyOrder,setBusyOrder]=useState('');
  const [orderQueueView,setOrderQueueView]=useState('active');
  const [orderSearch,setOrderSearch]=useState('');
  const [orderStatusFilter,setOrderStatusFilter]=useState('all');
  const [orderPaymentFilter,setOrderPaymentFilter]=useState('all');
  const [orderPage,setOrderPage]=useState(1);
  const ordersPerPage=10;
  const [saving,setSaving]=useState(false);
  const [editorOpen,setEditorOpen]=useState(false);
  const [editingId,setEditingId]=useState('');
  const [form,setForm]=useState(blankProduct);
  const [imageFile,setImageFile]=useState(null);
  const [imagePreview,setImagePreview]=useState('');
  const [galleryFiles,setGalleryFiles]=useState([]);
  const [galleryPreviews,setGalleryPreviews]=useState([]);
  const [search,setSearch]=useState('');
  const [inventoryCategoryFilter,setInventoryCategoryFilter]=useState('all');
  const [inventoryStockFilter,setInventoryStockFilter]=useState('all');
  const [inventoryLedgerProduct,setInventoryLedgerProduct]=useState(null);
  const [inventoryMovements,setInventoryMovements]=useState([]);
  const [inventoryLedgerLoading,setInventoryLedgerLoading]=useState(false);
  const [inventoryAdjustmentOpen,setInventoryAdjustmentOpen]=useState(false);
  const [inventoryAdjustmentDelta,setInventoryAdjustmentDelta]=useState('');
  const [inventoryAdjustmentReason,setInventoryAdjustmentReason]=useState('');
  const [inventoryAdjustmentBusy,setInventoryAdjustmentBusy]=useState(false);
  const [inventoryAdjustmentError,setInventoryAdjustmentError]=useState('');
  const headers = useMemo(()=>({ apikey:supabaseKey, Authorization:'Bearer '+session.access_token, 'Content-Type':'application/json' }),[supabaseKey,session.access_token]);

  const load = useCallback(async()=>{
    setLoading(true);setError('');
    try {
      const [or,pr,rr,cr]=await Promise.all([
        fetchAllOrderRows(supabaseUrl+'/rest/v1/orders?select=id,order_code,customer_name,phone,district,area,address,note,items,subtotal,delivery_charge,total,status,payment_method,payment_status,tracking_number,shipping_provider,created_at,is_demo,archived_at&order=created_at.desc',headers),
        fetch(supabaseUrl+'/rest/v1/products?select=id,sku,name,category,subcategory_id,price,old_price,stock,image,gallery_images,description,attributes,active,is_demo,archived_at,featured,sort_order&order=sort_order.asc,created_at.asc',{headers}),
        fetch(supabaseUrl+'/rest/v1/product_reviews?select=id,product_id,reviewer_name,rating,review_text,published,moderation_status,created_at&order=created_at.desc&limit=200',{headers}),
        fetch(supabaseUrl+'/rest/v1/categories?select=id,slug,name,display_name,name_bn,description,description_bn,image_url,image_alt,sort_order,active,created_at,updated_at&order=sort_order.asc,created_at.asc',{headers})
      ]);
      
      if(!pr.ok) throw new Error('পণ্য লোড করা যায়নি: '+(await pr.text()).slice(0,220));
      if(!rr.ok) throw new Error('রিভিউ লোড করা যায়নি: '+(await rr.text()).slice(0,220));
      if(!cr.ok) throw new Error('ক্যাটাগরি লোড করা যায়নি: '+(await cr.text()).slice(0,220));
      const [orderRows,productRows,reviewRows,categoryRows]=await Promise.all([or,pr.json(),rr.json(),cr.json()]);
      const subcategoryResponse=await fetch(supabaseUrl+'/rest/v1/category_subcategories?select=id,category_id,slug,name,name_bn,description,description_bn,sort_order,active,created_at,updated_at&order=sort_order.asc,created_at.asc',{headers});
      const subcategoryRows=subcategoryResponse.ok?await subcategoryResponse.json():[];
      setOrders(orderRows);setProducts(productRows);setReviews(reviewRows);setCategories(categoryRows);setSubcategories(Array.isArray(subcategoryRows)?subcategoryRows:[]);
    } catch(e){setError(e.message||'Dashboard data লোড করা যায়নি।');}
    finally{setLoading(false);}
  },[supabaseUrl,headers]);

  useEffect(()=>{load();},[load]);
  // Keep the mobile drawer in browser history so Android/browser Back closes
  // the drawer first instead of leaving the admin dashboard.
  const mobileMenuHistoryRef = useRef(false);
  useEffect(()=>{
    if(!mobileMenuOpen)return;
    window.history.pushState({ ...(window.history.state||{}), raifaoraAdminMenu:true },'',window.location.href);
    mobileMenuHistoryRef.current=true;
    const handleMenuBack=()=>{
      mobileMenuHistoryRef.current=false;
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate',handleMenuBack);
    return ()=>{
      window.removeEventListener('popstate',handleMenuBack);
      if(mobileMenuHistoryRef.current){
        mobileMenuHistoryRef.current=false;
        window.history.back();
      }
    };
  },[mobileMenuOpen]);

  const updateOrder = async(order, patch)=>{
    setBusyOrder(order.id);setNotice('');setError('');
    try{
      if(patch.status){
        const allowed=allowedOrderTransitions[order.status]||[];
        if(!allowed.includes(patch.status))throw new Error('এই Order Status থেকে '+patch.status.toUpperCase()+' করা অনুমোদিত নয়।');
        if(patch.status==='shipped'&&(!String(order.shipping_provider||'').trim()||!String(order.tracking_number||'').trim()))throw new Error('Shipped করার আগে Courier Provider ও Tracking Number সংরক্ষণ করুন।');
      }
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

  const openNewCategory=()=>{setEditingCategoryId('');setCategoryForm({slug:'',name:'',display_name:'',name_bn:'',description:'',description_bn:'',image_url:'',image_alt:'',sort_order:categories.length+1,active:true});setCategoryImageFile(null);setCategoryImagePreview('');setCategoryEditorOpen(true);setError('');setNotice('');};
  const openEditCategory=category=>{setEditingCategoryId(category.id);setCategoryForm({...category});setCategoryImageFile(null);setCategoryImagePreview(category.image_url||'');setCategoryEditorOpen(true);setError('');setNotice('');};
  const saveCategory=async event=>{
    event.preventDefault();setCategorySaving(true);setError('');setNotice('');
    try{
      const name=categoryForm.name.trim();
      const displayName=(categoryForm.display_name||name).trim();
      if(!name||!displayName)throw new Error('Category name এবং Display name পূরণ করুন।');
      if(!editingCategoryId&&!/^[A-Za-z0-9 &'-]+$/.test(name))throw new Error('নতুন Category name ইংরেজি অক্ষর/সংখ্যা ও সাধারণ চিহ্ন দিয়ে দিন।');
      const duplicate=categories.some(item=>item.id!==editingCategoryId&&item.name.toLowerCase()===name.toLowerCase());
      if(duplicate)throw new Error('এই Category name আগে থেকেই আছে।');
      let imageUrl=categoryForm.image_url.trim();
      if(categoryImageFile){
        const ext=(categoryImageFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
        const path='categories/'+Date.now()+'-'+safeFileName(categoryImageFile.name);
        const upload=await fetch(supabaseUrl+'/storage/v1/object/raifaora-products/'+path,{method:'POST',headers:{apikey:supabaseKey,Authorization:'Bearer '+session.access_token,'Content-Type':categoryImageFile.type||('image/'+ext),'x-upsert':'false'},body:categoryImageFile});
        if(!upload.ok)throw new Error('Category image upload হয়নি: '+(await upload.text()).slice(0,220));
        imageUrl=supabaseUrl+'/storage/v1/object/public/raifaora-products/'+path;
      }
      if(imageUrl&&!/^https?:\/\//i.test(imageUrl))throw new Error('Image URL অবশ্যই http:// অথবা https:// দিয়ে শুরু হতে হবে।');
      if(!imageUrl)throw new Error('Category image URL দিন অথবা ছবি upload করুন।');
      const slug=editingCategoryId?categoryForm.slug:(name.toLowerCase().trim().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
      const payload={slug,name,display_name:displayName,name_bn:categoryForm.name_bn.trim(),description:categoryForm.description.trim(),description_bn:categoryForm.description_bn.trim(),image_url:imageUrl,image_alt:categoryForm.image_alt.trim()||displayName,sort_order:Number(categoryForm.sort_order)||0,active:!!categoryForm.active,updated_at:new Date().toISOString()};
      const response=await fetch(supabaseUrl+'/rest/v1/categories'+(editingCategoryId?'?id=eq.'+encodeURIComponent(editingCategoryId):''),{method:editingCategoryId?'PATCH':'POST',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(payload)});
      if(!response.ok)throw new Error('Category save হয়নি: '+(await response.text()).slice(0,260));
      const rows=await response.json();
      if(editingCategoryId)setCategories(current=>current.map(item=>item.id===editingCategoryId?(rows[0]||{...item,...payload}):item));
      else setCategories(current=>[...(rows.length?rows:[payload]),...current]);
      setCategoryEditorOpen(false);setCategoryImageFile(null);setNotice(editingCategoryId?'Category update হয়েছে।':'নতুন Category তৈরি হয়েছে।');
    }catch(e){setError(e.message||'Category save করা যায়নি।');}
    finally{setCategorySaving(false);}
  };
  const openNewSubcategory=category=>{
    setEditingSubcategoryId('');
    setSubcategoryForm({category_id:category.id,name:'',name_bn:'',description:'',description_bn:'',sort_order:subcategories.filter(item=>item.category_id===category.id).length+1,active:true});
    setSubcategoryEditorOpen(true);setError('');setNotice('');
  };
  const openEditSubcategory=item=>{
    setEditingSubcategoryId(item.id);
    setSubcategoryForm({...item});
    setSubcategoryEditorOpen(true);setError('');setNotice('');
  };
  const saveSubcategory=async event=>{
    event.preventDefault();setSubcategorySaving(true);setError('');setNotice('');
    try{
      const name=subcategoryForm.name.trim();
      const category=categories.find(item=>item.id===subcategoryForm.category_id);
      if(!category||!name)throw new Error('Parent category এবং English subcategory name পূরণ করুন।');
      const duplicate=subcategories.some(item=>item.id!==editingSubcategoryId&&item.category_id===category.id&&item.name.toLowerCase()===name.toLowerCase());
      if(duplicate)throw new Error('এই Category-তে একই Subcategory আগে থেকেই আছে।');
      const slug=editingSubcategoryId?subcategoryForm.slug:name.toLowerCase().trim().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const payload={category_id:category.id,slug,name,name_bn:subcategoryForm.name_bn.trim(),description:subcategoryForm.description.trim(),description_bn:subcategoryForm.description_bn.trim(),sort_order:Number(subcategoryForm.sort_order)||0,active:!!subcategoryForm.active,updated_at:new Date().toISOString()};
      const response=await fetch(supabaseUrl+'/rest/v1/category_subcategories'+(editingSubcategoryId?'?id=eq.'+encodeURIComponent(editingSubcategoryId):''),{method:editingSubcategoryId?'PATCH':'POST',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify(payload)});
      if(!response.ok)throw new Error('Subcategory save হয়নি: '+(await response.text()).slice(0,260));
      const rows=await response.json();
      if(editingSubcategoryId)setSubcategories(current=>current.map(item=>item.id===editingSubcategoryId?(rows[0]||{...item,...payload}):item));
      else setSubcategories(current=>[...(rows.length?rows:[{...payload,id:'pending-'+Date.now()}]),...current]);
      setSubcategoryEditorOpen(false);setNotice(editingSubcategoryId?'Subcategory update হয়েছে।':'নতুন Subcategory তৈরি হয়েছে।');
    }catch(e){setError(e.message||'Subcategory save করা যায়নি।');}
    finally{setSubcategorySaving(false);}
  };
  const setSubcategoryActive=async(item,active)=>{
    setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/category_subcategories?id=eq.'+encodeURIComponent(item.id),{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({active,updated_at:new Date().toISOString()})});
      if(!response.ok)throw new Error((await response.text()).slice(0,240));
      const rows=await response.json();setSubcategories(current=>current.map(row=>row.id===item.id?(rows[0]||{...row,active}):row));setNotice(active?'Subcategory Active করা হয়েছে।':'Subcategory Inactive করা হয়েছে।');
    }catch(e){setError('Subcategory status পরিবর্তন হয়নি: '+e.message);}
  };

  const setCategoryActive=async(category,active)=>{
    if(!active&&!window.confirm('এই Category Inactive করলে এর সব পণ্য Storefront-এর Category filter থেকে লুকানো থাকবে। চালিয়ে যাবে?'))return;
    setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/categories?id=eq.'+encodeURIComponent(category.id),{method:'PATCH',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({active,updated_at:new Date().toISOString()})});
      if(!response.ok)throw new Error((await response.text()).slice(0,240));
      const rows=await response.json();setCategories(current=>current.map(item=>item.id===category.id?(rows[0]||{...item,active}):item));setNotice(active?'Category Active করা হয়েছে।':'Category Inactive করা হয়েছে।');
    }catch(e){setError('Category status পরিবর্তন হয়নি: '+e.message);}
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

  const openNew = ()=>{setEditingId('');setForm(blankProduct());setImageFile(null);setImagePreview('');setGalleryFiles([]);setGalleryPreviews([]);setEditorOpen(true);setError('');setNotice('');};
  const openEdit = p=>{setEditingId(p.id);setForm({...blankProduct(),...p,price:String(p.price??''),old_price:p.old_price==null?'':String(p.old_price),stock:String(p.stock??''),image:p.image||'',attributes_json:JSON.stringify(p.attributes&&typeof p.attributes==='object'&&!Array.isArray(p.attributes)?p.attributes:{},null,2)});setImageFile(null);setImagePreview(p.image||'');setGalleryFiles([]);setGalleryPreviews(Array.isArray(p.gallery_images)?p.gallery_images.filter(url=>typeof url==='string'&&url.trim()):[]);setEditorOpen(true);setError('');setNotice('');};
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
  const uploadGalleryImages = async()=>{
    const uploaded=[];
    for(const file of galleryFiles){
      const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
      const path='products/gallery-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'-'+safeFileName(file.name);
      const response=await fetch(supabaseUrl+'/storage/v1/object/raifaora-products/'+path,{method:'POST',headers:{apikey:supabaseKey,Authorization:'Bearer '+session.access_token,'Content-Type':file.type||('image/'+ext),'x-upsert':'false'},body:file});
      if(!response.ok)throw new Error('Gallery ছবি আপলোড হয়নি: '+(await response.text()).slice(0,220));
      uploaded.push(supabaseUrl+'/storage/v1/object/public/raifaora-products/'+path);
    }
    return uploaded;
  };
  const saveProduct = async event=>{
    event.preventDefault();setSaving(true);setError('');setNotice('');
    try{
      if(!form.name.trim()||!form.sku.trim()||!form.category||Number(form.price)<=0||(!editingId&&(!Number.isSafeInteger(Number(form.stock))||Number(form.stock)<0)))throw new Error('নাম, SKU, ক্যাটাগরি, সঠিক দাম এবং নতুন পণ্যের জন্য সঠিক Initial Stock পূরণ করুন।');
      let attributes={};
      try{attributes=JSON.parse(form.attributes_json||'{}');}catch{throw new Error('Specifications JSON সঠিক নয়।');}
      if(!attributes||typeof attributes!=='object'||Array.isArray(attributes))throw new Error('Specifications অবশ্যই JSON object হতে হবে।');
      if(Object.keys(attributes).length>50)throw new Error('সর্বোচ্চ ৫০টি specification যোগ করা যাবে।');
      const image=await uploadImage();
      const gallery_images=[...(Array.isArray(form.gallery_images)?form.gallery_images:[]),...await uploadGalleryImages()];
      if(gallery_images.length>12)throw new Error('মূল ছবিসহ সর্বোচ্চ ১৩টি ছবি রাখা যাবে।');
      if(!image)throw new Error('পণ্যের একটি ছবি আপলোড বা ছবির URL দিন।');
      const id=editingId||('RAI-'+form.sku.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'-'));
      const payload={
        id,sku:form.sku.trim(),name:form.name.trim(),category:form.category,subcategory_id:form.subcategory_id||null,
        price:Number(form.price),old_price:form.old_price===''?null:Number(form.old_price),
        ...(!editingId?{stock:Number(form.stock)}:{}),description:form.description.trim(),image,gallery_images,attributes,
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


  const openInventoryLedger=async product=>{
    setInventoryLedgerProduct(product);setInventoryMovements([]);setInventoryLedgerLoading(true);setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/inventory_stock_movements?select=id,event_type,quantity_delta,previous_stock,new_stock,order_id,reason,created_at,actor_user_id&product_id=eq.'+encodeURIComponent(product.id)+'&order=created_at.desc,id.desc&limit=100',{headers});
      if(!response.ok)throw new Error((await response.text()).slice(0,260)||'Inventory ledger is not available yet.');
      const rows=await response.json();setInventoryMovements(Array.isArray(rows)?rows:[]);
    }catch(e){setError('Stock history লোড হয়নি: '+e.message);}
    finally{setInventoryLedgerLoading(false);}
  };
  const submitInventoryAdjustment=async event=>{
    event.preventDefault();
    const delta=Number(inventoryAdjustmentDelta);
    if(!Number.isSafeInteger(delta)||delta===0){setInventoryAdjustmentError('Stock পরিবর্তনের জন্য শূন্য ছাড়া পূর্ণসংখ্যা দিন।');return;}
    if(!inventoryAdjustmentReason.trim()){setInventoryAdjustmentError('Stock adjustment-এর কারণ লিখুন।');return;}
    if(!inventoryLedgerProduct)return;
    setInventoryAdjustmentBusy(true);setInventoryAdjustmentError('');setError('');setNotice('');
    try{
      const response=await fetch(supabaseUrl+'/rest/v1/rpc/admin_adjust_raifaora_product_stock',{
        method:'POST',headers,body:JSON.stringify({p_product_id:inventoryLedgerProduct.id,p_delta:delta,p_reason:inventoryAdjustmentReason.trim()})
      });
      if(!response.ok)throw new Error((await response.text()).slice(0,260)||'Stock adjustment failed');
      const nextStock=Number(await response.json());
      if(!Number.isSafeInteger(nextStock)||nextStock<0)throw new Error('Server returned an invalid stock quantity.');
      const updatedProduct={...inventoryLedgerProduct,stock:nextStock};
      setProducts(current=>current.map(item=>item.id===updatedProduct.id?updatedProduct:item));
      setInventoryLedgerProduct(updatedProduct);
      setInventoryAdjustmentOpen(false);setInventoryAdjustmentDelta('');setInventoryAdjustmentReason('');
      setNotice('Stock adjustment সংরক্ষণ হয়েছে এবং Ledger-এ রেকর্ড হয়েছে।');
      await openInventoryLedger(updatedProduct);
    }catch(e){setInventoryAdjustmentError('Stock adjustment হয়নি: '+e.message);}
    finally{setInventoryAdjustmentBusy(false);}
  };

  const businessOrders=orders.filter(o=>!o.is_demo);
  const pending=businessOrders.filter(o=>!o.archived_at&&o.status==='pending').length;
  const paidRevenue=businessOrders.filter(o=>!o.archived_at&&o.payment_status==='paid'&&['confirmed','processing','shipped','delivered'].includes(o.status)).reduce((sum,o)=>sum+Number(o.total||0),0);
  const activeProducts=products.filter(p=>p.active&&!p.archived_at&&!p.is_demo);
  const managedProducts=products.filter(p=>!p.is_demo);
  const filteredProducts=managedProducts.filter(p=>{
    const matchesSearch=[p.name,p.sku,p.category].some(v=>String(v||'').toLowerCase().includes(search.trim().toLowerCase()));
    const matchesCategory=inventoryCategoryFilter==='all'||p.category===inventoryCategoryFilter;
    const quantity=Number(p.stock??0);
    const matchesStock=inventoryStockFilter==='all'||(inventoryStockFilter==='out'&&quantity<=0)||(inventoryStockFilter==='low'&&quantity>0&&quantity<=5)||(inventoryStockFilter==='healthy'&&quantity>5);
    return matchesSearch&&matchesCategory&&matchesStock;
  });
  const archivedOrders=businessOrders.filter(o=>!!o.archived_at);
  const completedOrders=businessOrders.filter(o=>!o.archived_at&&o.status==='delivered'&&o.payment_status==='paid');
  const activeOrders=businessOrders.filter(o=>!o.archived_at&&!(o.status==='delivered'&&o.payment_status==='paid'));
  const orderQueue=orderQueueView==='archived'?archivedOrders:orderQueueView==='completed'?completedOrders:activeOrders;
  const normalizedOrderSearch=orderSearch.trim().toLowerCase();
  const filteredOrderQueue=orderQueue.filter(order=>{
    const searchable=[order.order_code,order.id,order.customer_name,order.phone,order.district,order.area,order.address,order.tracking_number,order.shipping_provider].map(value=>String(value||'').toLowerCase());
    return (!normalizedOrderSearch||searchable.some(value=>value.includes(normalizedOrderSearch)))&&
      (orderStatusFilter==='all'||order.status===orderStatusFilter)&&
      (orderPaymentFilter==='all'||(order.payment_status||'pending')===orderPaymentFilter);
  });
  const orderPageCount=Math.max(1,Math.ceil(filteredOrderQueue.length/ordersPerPage));
  const safeOrderPage=Math.min(orderPage,orderPageCount);
  const paginatedOrders=filteredOrderQueue.slice((safeOrderPage-1)*ordersPerPage,safeOrderPage*ordersPerPage);
  const orderRangeStart=filteredOrderQueue.length?(safeOrderPage-1)*ordersPerPage+1:0;
  const orderRangeEnd=Math.min(safeOrderPage*ordersPerPage,filteredOrderQueue.length);
  const visibleOrders=activeOrders.slice(0,6);
  const outOfStockProducts=activeProducts.filter(p=>Number(p.stock??0)<=0);
  const lowStockProducts=activeProducts.filter(p=>Number(p.stock??0)>0&&Number(p.stock??0)<=5).sort((a,b)=>Number(a.stock)-Number(b.stock));
  const salesDays=Array.from({length:7},(_,i)=>{const day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()-(6-i));const next=new Date(day);next.setDate(next.getDate()+1);const value=businessOrders.filter(o=>!o.archived_at&&o.payment_status==='paid'&&new Date(o.created_at)>=day&&new Date(o.created_at)<next&&['confirmed','processing','shipped','delivered'].includes(o.status)).reduce((sum,o)=>sum+Number(o.total||0),0);return {label:day.toLocaleDateString('en-BD',{day:'numeric',month:'short'}),value};});
  const salesMax=Math.max(1,...salesDays.map(d=>d.value));
  const salesChartPoints=salesDays.map((d,i)=>({x:12+i*112.5,y:188-(d.value/salesMax)*158,label:d.label,value:d.value}));
  const salesChartPath=salesChartPoints.map((p,i)=>(i?'L':'M')+' '+p.x+' '+p.y).join(' ');
  const salesChartArea=salesChartPath+' L 687 200 L 12 200 Z';

  return <section className="ra-admin-dashboard" data-admin-theme={adminTheme}>
    <header className="ra-admin-head">
      <div><span className="ra-admin-kicker">RAIFAORA · CONTROL CENTRE</span><h2>Admin Dashboard</h2><p>Signed in as {session.user?.email||'Approved administrator'} · {session.role==='super_admin'?'Super Admin':'Admin'}</p></div>
      <div className="ra-admin-head-actions"><span className="ra-admin-environment"><i/> STAGING</span><button onClick={load} disabled={loading}>↻ Refresh</button><button className="ra-admin-signout" onClick={onSignOut}>Sign out</button></div>
    </header>
    <div className="ra-admin-workspace">
      <button className="ra-admin-mobile-menu" type="button" aria-expanded={mobileMenuOpen} aria-controls="ra-admin-navigation" onClick={()=>setMobileMenuOpen(open=>!open)}><span aria-hidden="true">{mobileMenuOpen?'✕':'☰'}</span> {mobileMenuOpen?'Close menu':'Admin menu'}</button>
      <nav id="ra-admin-navigation" className={`ra-admin-tabs ${mobileMenuOpen?'is-open':''}`} aria-label="Admin navigation">
        <div className="ra-admin-nav-brand"><span className="ra-admin-nav-mark">R</span><span><b>RAIFAORA</b><small>CONTROL CENTRE</small></span></div>
        <section className="ra-admin-nav-group"><h3>Dashboard</h3><button className={tab==='overview'?'active':''} onClick={()=>{setTab('overview');setMobileMenuOpen(false);}}>◈ <span>Overview</span></button></section>
        <section className="ra-admin-nav-group"><h3>Sales</h3><button className={tab==='orders'?'active':''} onClick={()=>{setTab('orders');setMobileMenuOpen(false);}}>▤ <span>Orders</span></button><button className={tab==='reports'?'active':''} onClick={()=>{setTab('reports');setMobileMenuOpen(false);}}>▥ <span>Sales Reports</span></button><button className={tab==='tracking'?'active':''} onClick={()=>{setTab('tracking');setMobileMenuOpen(false);}}>↗ <span>Shipment Tracking</span></button></section>
        <section className="ra-admin-nav-group"><h3>Catalogue</h3>
          <button className={tab==='products'?'active':''} onClick={()=>{setTab('products');setMobileMenuOpen(false);}}>◇ <span>Products</span></button>
          <button className={tab==='categories'?'active':''} onClick={()=>{setTab('categories');setMobileMenuOpen(false);}}>▦ <span>Categories</span></button>
          <button className={tab==='reviews'?'active':''} onClick={()=>{setTab('reviews');setMobileMenuOpen(false);}}>☆ <span>Reviews</span><small>{reviews.filter(r=>r.moderation_status==='pending').length}</small></button>
        </section>
        <section className="ra-admin-nav-group"><h3>Store Management</h3>
          {[
            ['setup','Store Setup'],['coupons','Coupons'],['slides','Homepage Slides'],['pages','Site Pages'],['settings','Store Settings']
          ].map(([section,label])=><button key={section} className={tab==='store'&&storeSection===section?'active':''} onClick={()=>{setTab('store');setStoreSection(section);setMobileMenuOpen(false);}}><span className="ra-admin-nav-icon">✧</span><span>{label}</span></button>)}
        </section>
        <div className="ra-admin-nav-foot"><span>SECURE WORKSPACE</span><b>STAGING PREVIEW</b></div>
      </nav>
      <main className="ra-admin-main">
    {error&&<div className="ra-admin-error" role="alert">{error}</div>}
    {notice&&<div className="ra-admin-notice" role="status">{notice}</div>}
    {loading?<div className="ra-admin-loading">Loading secure admin data…</div>:<>
      {tab==='overview'&&<div className="ra-admin-overview ra-admin-premium-overview">
        <div className="ra-admin-stats">
          <article className="stat-products"><span>ACTIVE PRODUCTS</span><strong>{activeProducts.length}</strong><small>Verified storefront rows</small><i>◇</i></article>
          <article className="stat-orders"><span>ACTIVE ORDERS</span><strong>{activeOrders.length}</strong><small>{completedOrders.length} completed · {archivedOrders.length} archived</small><i>🛒</i></article>
          <article className="stat-pending"><span>PENDING ORDERS</span><strong>{pending}</strong><small>Awaiting confirmation</small><i>⌛</i></article>
          <article className="stat-value"><span>PAID REVENUE</span><strong>{money(paidRevenue)}</strong><small>Paid, non-archived orders</small><i>▤</i></article>
        </div>
        <div className="ra-admin-premium-grid">
          <section className="ra-admin-glass-panel ra-admin-sales-panel">
            <div className="ra-admin-panel-heading"><div><span>PERFORMANCE ANALYTICS</span><h3>Sales Overview</h3><small>Paid order value · last 7 days</small></div><span className="ra-admin-period-chip">7 DAYS</span></div>
            <div className="ra-admin-sales-chart">
              <div className="ra-admin-chart-y"><span>৳ max</span><span>৳ mid</span><span>৳ 0</span></div>
              <svg viewBox="0 0 700 210" role="img" aria-label="Daily order value for the last seven days" preserveAspectRatio="none">
                <defs><linearGradient id="raSalesLine" x1="0" x2="1"><stop offset="0%" stopColor="#25d9f4"/><stop offset="100%" stopColor="#a855f7"/></linearGradient><linearGradient id="raSalesFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#397cff" stopOpacity=".38"/><stop offset="100%" stopColor="#397cff" stopOpacity="0"/></linearGradient></defs>
                {[35,90,145,200].map(y=><line key={y} x1="10" x2="690" y1={y} y2={y} stroke="rgba(155,190,255,.16)" strokeDasharray="4 6"/>)}
                <path d={salesChartArea} fill="url(#raSalesFill)"/>
                <path d={salesChartPath} fill="none" stroke="url(#raSalesLine)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                {salesChartPoints.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="5" fill="#e8f8ff" stroke="#7a8dff" strokeWidth="3"><title>{p.label}: {money(p.value)}</title></circle>)}
              </svg>
            </div>
            <div className="ra-admin-chart-labels">{salesChartPoints.map(p=><span key={p.label}>{p.label}</span>)}</div>
          </section>
          <section className="ra-admin-glass-panel ra-admin-recent-panel">
            <div className="ra-admin-panel-heading"><div><span>LIVE ORDER ACTIVITY</span><h3>Recent Orders</h3><small>{activeOrders.length} active records</small></div><button onClick={()=>setTab('orders')}>View all →</button></div>
            <div className="ra-admin-recent-list">{visibleOrders.slice(0,5).map(order=><button type="button" className="ra-admin-recent-row" key={order.id} onClick={()=>setTab('orders')}><span className="ra-admin-recent-icon">▣</span><span className="ra-admin-recent-copy"><b>{order.order_code||order.id}</b><small>{order.customer_name||'Customer'} · {date(order.created_at)}</small></span><span className="ra-admin-recent-total">{money(order.total)}</span><em className={'status-'+String(order.status||'pending').toLowerCase()}>{String(order.status||'pending').toUpperCase()}</em></button>)}
              {!visibleOrders.length&&<div className="ra-admin-empty">এখনো কোনো অর্ডার নেই।</div>}
            </div>
          </section>
        </div>
        <div className="ra-admin-premium-bottom">
          <section className="ra-admin-glass-panel ra-admin-quick-panel"><div className="ra-admin-panel-heading"><div><span>WORKSPACE SHORTCUTS</span><h3>Quick Actions</h3></div></div><div className="ra-admin-quick-actions">
            <button className="quick-add" onClick={openNew}><i>＋</i><b>Add Product</b><small>Create catalogue item</small></button>
            <button className="quick-orders" onClick={()=>setTab('orders')}><i>▤</i><b>Manage Orders</b><small>Review order queue</small></button>
            <button className="quick-slides" onClick={()=>{setTab('store');setStoreSection('slides');}}><i>▧</i><b>Update Slides</b><small>Homepage content</small></button>
            <button className="quick-settings" onClick={()=>{setTab('store');setStoreSection('settings');}}><i>⚙</i><b>Store Settings</b><small>Store configuration</small></button>
          </div></section>
          <section className="ra-admin-glass-panel ra-admin-performance-panel"><div className="ra-admin-panel-heading"><div><span>STORE HEALTH</span><h3>Store Performance</h3></div><span className="ra-admin-performance-mark">↗</span></div><div className="ra-admin-performance-total">{money(paidRevenue)}</div><p>Collected payments · paid orders only</p><div className="ra-admin-performance-metrics"><span><b>{activeProducts.length}</b>Active products</span><span><b>{completedOrders.length}</b>Delivered & paid</span><span><b>{pending}</b>Awaiting confirmation</span></div></section>
        </div>
        <section className="ra-admin-glass-panel ra-admin-inventory-watch">
          <div className="ra-admin-panel-heading">
            <div><span>INVENTORY HEALTH</span><h3>Stock watch</h3><small>Active products · low stock threshold: 5 units</small></div>
            <button type="button" onClick={()=>setTab('products')}>Manage inventory →</button>
          </div>
          <div className="ra-admin-inventory-summary">
            <div><b>{outOfStockProducts.length}</b><span>Out of stock</span></div>
            <div><b>{lowStockProducts.length}</b><span>Low stock (1–5)</span></div>
          </div>
          {[...outOfStockProducts,...lowStockProducts].slice(0,6).length?
            <div className="ra-admin-inventory-list">
              {[...outOfStockProducts,...lowStockProducts].slice(0,6).map(product=><div className="ra-admin-inventory-row" key={product.id}>
                <span><b>{product.name}</b><small>{product.sku||product.id}</small></span>
                <strong className={Number(product.stock??0)<=0?'is-out':'is-low'}>{Number(product.stock??0)<=0?'Out of stock':String(Number(product.stock))+' left'}</strong>
              </div>)}
            </div>
            :<div className="ra-admin-inventory-clear">No active products are currently at or below the low-stock threshold.</div>}
        </section>
      </div>}
      {tab==='orders'&&<div className="ra-admin-overview"><div className="ra-admin-section-title"><div><span>ORDER QUEUE</span><h3>{orderQueueView==='archived'?'Archived orders':orderQueueView==='completed'?'Completed orders':'Active orders'}</h3></div><small>{filteredOrderQueue.length} matching records</small></div><div className="ra-admin-order-archive-tools"><button className={orderQueueView==='active'?'active':''} onClick={()=>{setOrderQueueView('active');setOrderPage(1);}}>Active ({activeOrders.length})</button><button className={orderQueueView==='completed'?'active':''} onClick={()=>{setOrderQueueView('completed');setOrderPage(1);}}>Completed ({completedOrders.length})</button><button className={orderQueueView==='archived'?'active':''} onClick={()=>{setOrderQueueView('archived');setOrderPage(1);}}>Archived ({archivedOrders.length})</button></div><div className="ra-admin-order-filters"><label className="ra-admin-order-search"><span>Search orders</span><input type="search" value={orderSearch} onChange={event=>{setOrderSearch(event.target.value);setOrderPage(1);}} placeholder="Order ID, customer, phone, area or tracking no."/></label><label><span>Order status</span><select value={orderStatusFilter} onChange={event=>{setOrderStatusFilter(event.target.value);setOrderPage(1);}}><option value="all">All statuses</option>{statuses.map(status=><option key={status} value={status}>{status.toUpperCase()}</option>)}</select></label><label><span>Payment</span><select value={orderPaymentFilter} onChange={event=>{setOrderPaymentFilter(event.target.value);setOrderPage(1);}}><option value="all">All payments</option>{['pending','paid','failed','partially_refunded','refunded'].map(status=><option key={status} value={status}>{status.replaceAll('_',' ').toUpperCase()}</option>)}</select></label><button type="button" onClick={()=>{setOrderSearch('');setOrderStatusFilter('all');setOrderPaymentFilter('all');setOrderPage(1);}}>Clear filters</button></div>{filteredOrderQueue.length? <><div className="ra-admin-order-result-meta">Showing {orderRangeStart}–{orderRangeEnd} of {filteredOrderQueue.length} matching loaded orders</div>{paginatedOrders.map(order=><OrderCard key={order.id} order={order} busy={busyOrder===order.id} completed={orderQueueView==='completed'} onStatus={status=>updateOrder(order,{status})} onPayment={payment_status=>updateOrder(order,{payment_status})} onShipping={(shipping_provider,tracking_number)=>updateOrder(order,{shipping_provider,tracking_number})} onArchive={()=>archiveOrder(order,false)} onRestore={()=>archiveOrder(order,true)}/>)}<div className="ra-admin-order-pagination"><span>Page {safeOrderPage} of {orderPageCount}</span><div><button type="button" disabled={safeOrderPage<=1} onClick={()=>setOrderPage(page=>Math.max(1,page-1))}>← Previous</button><button type="button" disabled={safeOrderPage>=orderPageCount} onClick={()=>setOrderPage(page=>Math.min(orderPageCount,page+1))}>Next →</button></div></div></>:<div className="ra-admin-empty">{orderQueue.length?'কোনো অর্ডার এই Search/Filter-এর সঙ্গে মেলেনি।':orderQueueView==='archived'?'কোনো Archived Order নেই।':orderQueueView==='completed'?'এখনো কোনো Completed Order নেই।':'কোনো Active Order পাওয়া যায়নি।'}</div>}</div>}
      {tab==='reports'&&<AdminSalesReports orders={orders} products={products}/>}
      {tab==='tracking'&&<AdminTrackingModule supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} session={session} orders={orders} onGoOrders={()=>setTab('orders')} onRefresh={load}/>}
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
        <div className="ra-admin-inventory-controls"><label className="ra-admin-inventory-search"><span>Search inventory</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="পণ্যের নাম বা SKU খুঁজুন"/></label><label><span>Category</span><select value={inventoryCategoryFilter} onChange={e=>setInventoryCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(category=><option key={category.id} value={category.name}>{category.display_name||category.name}</option>)}</select></label><label><span>Stock health</span><select value={inventoryStockFilter} onChange={e=>setInventoryStockFilter(e.target.value)}><option value="all">All stock levels</option><option value="out">Out of stock (0)</option><option value="low">Low stock (1–5)</option><option value="healthy">Healthy stock (6+)</option></select></label><button type="button" onClick={()=>{setSearch("");setInventoryCategoryFilter("all");setInventoryStockFilter("all");}}>Clear filters</button><span className="ra-admin-inventory-count">{filteredProducts.length} of {managedProducts.length} products · {activeProducts.length} active</span></div>
        <div className="ra-admin-product-list">{filteredProducts.map(p=><article className="ra-admin-product" key={p.id}>
          <img src={p.image||''} alt={p.name} onError={e=>{e.currentTarget.style.visibility='hidden';}}/>
          <div className="ra-admin-product-main"><b>{p.name}</b><small>{p.sku||p.id} · {p.category}</small><strong>{money(p.price)} <small>· Stock {p.stock}</small></strong><span className={p.archived_at?'ra-admin-pill':'ra-admin-pill good'}>{p.archived_at?'Archived':p.active?'Active':'Inactive'}</span></div>
          <div className="ra-admin-product-actions"><button type="button" onClick={()=>openInventoryLedger(p)}>Stock history</button><button onClick={()=>openEdit(p)}>Edit</button>{p.archived_at?<button onClick={()=>restoreProduct(p)}>Restore</button>:<><button onClick={()=>setProductActive(p,!p.active)}>{p.active?'Hide':'Publish'}</button><button className="danger" onClick={()=>archiveProduct(p)}>Archive</button></>}</div>
        </article>)}
        {!filteredProducts.length&&<div className="ra-admin-empty">কোনো পণ্য পাওয়া যায়নি। Add new product দিয়ে শুরু করো।</div>}</div>
      </div>}
      {tab==='categories'&&<div className="ra-admin-overview">
        <div className="ra-admin-section-title"><div><span>STORE STRUCTURE</span><h3>Category management</h3></div><button className="ra-admin-primary" onClick={openNewCategory}>＋ Add category</button></div>
        <div className="ra-admin-category-summary"><span>{categories.length} total categories</span><span>{categories.filter(item=>item.active).length} active · {categories.filter(item=>!item.active).length} inactive</span></div>
        <div className="ra-admin-category-list">{categories.map(category=><article className="ra-admin-category" key={category.id}>
          <img src={category.image_url||''} alt={category.image_alt||category.display_name||category.name} onError={event=>{event.currentTarget.style.visibility='hidden';}}/>
          <div className="ra-admin-category-main"><b>{category.display_name||category.name}</b><small>{category.name_bn||'বাংলা নাম যোগ করা হয়নি'} · /{category.slug}</small><p>{category.description||'No description'}</p><span className={category.active?'ra-admin-pill good':'ra-admin-pill'}>{category.active?'ACTIVE':'INACTIVE'}</span></div>
          <div className="ra-admin-product-actions"><button onClick={()=>openEditCategory(category)}>Edit</button><button onClick={()=>setCategoryActive(category,!category.active)}>{category.active?'Deactivate':'Activate'}</button></div>
          <div className="ra-admin-subcategory-panel">
            <div className="ra-admin-subcategory-head"><b>Subcategories · {subcategories.filter(item=>item.category_id===category.id).length}</b><button type="button" onClick={()=>openNewSubcategory(category)}>＋ Add subcategory</button></div>
            <div className="ra-admin-subcategory-list">{subcategories.filter(item=>item.category_id===category.id).map(item=><div className="ra-admin-subcategory-row" key={item.id}><span><b>{item.name}</b><small>{item.name_bn||'বাংলা নাম যোগ করা হয়নি'} · /{item.slug}</small></span><span className={item.active?'ra-admin-pill good':'ra-admin-pill'}>{item.active?'ACTIVE':'INACTIVE'}</span><button type="button" onClick={()=>openEditSubcategory(item)}>Edit</button><button type="button" onClick={()=>setSubcategoryActive(item,!item.active)}>{item.active?'Deactivate':'Activate'}</button></div>)}</div>
          </div>
        </article>)}
        {!categories.length&&<div className="ra-admin-empty">কোনো Category পাওয়া যায়নি। Add category দিয়ে শুরু করুন।</div>}</div>
        <p className="ra-admin-category-note">নিরাপত্তার জন্য Category স্থায়ীভাবে Delete করা হয় না। Edit-এ মূল English category key ও URL slug অপরিবর্তিত থাকবে, যাতে পুরোনো পণ্য ও Homepage slide-এর সংযোগ নষ্ট না হয়। Display name, বাংলা নাম, বিবরণ, ছবি ও Sort order পরিবর্তন করা যাবে।</p>
      </div>}
      {tab==='store'&&<AdminManagementModules supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} session={session} categories={categories} activeSection={storeSection} onSectionChange={setStoreSection}/>}
    </>}

    {inventoryLedgerProduct&&<div className="ra-admin-editor-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setInventoryLedgerProduct(null);}}>
      <section className="ra-admin-editor ra-admin-inventory-ledger-modal" role="dialog" aria-modal="true" aria-label="Inventory stock history">
        <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">INVENTORY LEDGER</span><h3>{inventoryLedgerProduct.name}</h3><small>{inventoryLedgerProduct.sku||inventoryLedgerProduct.id} · Current stock: {inventoryLedgerProduct.stock}</small></div><button type="button" onClick={()=>setInventoryLedgerProduct(null)}>✕</button></div>
        <div className="ra-admin-inventory-ledger-actions"><span>Latest 100 stock movements</span><button className="ra-admin-primary" type="button" onClick={()=>{setInventoryAdjustmentDelta('');setInventoryAdjustmentReason('');setInventoryAdjustmentError('');setInventoryAdjustmentOpen(true);}}>＋ Adjust stock</button></div>
        {inventoryLedgerLoading?<div className="ra-admin-empty">Loading stock history…</div>:inventoryMovements.length?<div className="ra-admin-inventory-ledger-list">
          {inventoryMovements.map(movement=><article className="ra-admin-inventory-movement" key={movement.id}>
            <div><b>{movement.event_type.replaceAll('_',' ').toUpperCase()}</b><small>{date(movement.created_at)}</small></div>
            <strong className={Number(movement.quantity_delta)>=0?'is-increase':'is-decrease'}>{Number(movement.quantity_delta)>0?'+':''}{movement.quantity_delta}</strong>
            <span>{movement.previous_stock===null?'Baseline':movement.previous_stock+' → '+movement.new_stock} units</span>
            {movement.reason&&<p>{movement.reason}</p>}
            {movement.order_id&&<small>Order: {movement.order_id}</small>}
          </article>)}
        </div>:<div className="ra-admin-empty">এই পণ্যের জন্য এখনো কোনো Stock Movement পাওয়া যায়নি। Migration 027 চালু হওয়ার পর নতুন movement রেকর্ড হবে।</div>}
      </section>
      {inventoryAdjustmentOpen&&<div className="ra-admin-editor-backdrop ra-admin-inventory-adjust-backdrop" role="presentation" onMouseDown={event=>event.stopPropagation()} style={{position:'absolute',inset:0,zIndex:2,display:'grid',placeItems:'center',padding:'16px',background:'rgba(3,10,7,.82)'}}>
        <form className="ra-admin-editor ra-admin-inventory-adjust-modal" role="dialog" aria-modal="true" aria-label="Manual stock adjustment" onSubmit={submitInventoryAdjustment} onMouseDown={event=>event.stopPropagation()} style={{position:'relative',zIndex:1,width:'min(620px,100%)',maxHeight:'min(86dvh,760px)',overflowY:'auto',overscrollBehavior:'contain',display:'grid',gap:13,padding:'clamp(18px,4vw,26px)',borderRadius:20,background:'#12221c',color:'#edf5ef',border:'1px solid rgba(219,239,226,.22)',boxShadow:'0 25px 80px rgba(0,0,0,.55)'}}>
          <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">MANUAL STOCK ADJUSTMENT</span><h3>Adjust stock</h3><small>{inventoryLedgerProduct.name} · Current: {inventoryLedgerProduct.stock}</small></div><button type="button" onClick={()=>setInventoryAdjustmentOpen(false)}>✕</button></div>
          {inventoryAdjustmentError&&<div className="ra-admin-error" role="alert" aria-live="assertive" style={{display:'block',margin:'0',position:'relative',zIndex:2}}>{inventoryAdjustmentError}</div>}
          <label>Stock change (+ to add, − to reduce) *<input required type="number" step="1" value={inventoryAdjustmentDelta} onChange={event=>{setInventoryAdjustmentDelta(event.target.value);setInventoryAdjustmentError('');}} placeholder="e.g. 10 or -2"/></label>
          <label>Reason for adjustment *<textarea required rows="3" maxLength="240" value={inventoryAdjustmentReason} onChange={event=>{setInventoryAdjustmentReason(event.target.value);setInventoryAdjustmentError('');}} placeholder="e.g. Physical stock count correction"/></label>
          <small>Stock কখনো শূন্যের নিচে নামবে না। প্রতিটি adjustment-এর সময়, আগের ও পরের quantity এবং কারণ Ledger-এ সংরক্ষিত হবে।</small>
          <div className="ra-admin-editor-actions"><button type="button" onClick={()=>setInventoryAdjustmentOpen(false)}>Cancel</button><button className="ra-admin-primary" type="submit" disabled={inventoryAdjustmentBusy}>{inventoryAdjustmentBusy?'Saving…':'Save adjustment'}</button></div>
        </form>
      </div>}
    </div>}
    {categoryEditorOpen&&<div className="ra-admin-editor-backdrop"><form className="ra-admin-editor" onSubmit={saveCategory}>
      <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">RAIFAORA DEPARTMENTS</span><h3>{editingCategoryId?'Edit category':'Create category'}</h3></div><button type="button" onClick={()=>setCategoryEditorOpen(false)}>✕</button></div>
      <div className="ra-admin-form-grid"><label>Category key *<input required value={categoryForm.name} disabled={!!editingCategoryId} onChange={event=>setCategoryForm(value=>({...value,name:event.target.value}))} placeholder="e.g. Home & Living"/><small>{editingCategoryId?'Existing products link to this key; it stays fixed.':'Use a short English name. This becomes the product category key.'}</small></label><label>Display name *<input required value={categoryForm.display_name} onChange={event=>setCategoryForm(value=>({...value,display_name:event.target.value}))} placeholder="e.g. Home & Living"/></label></div>
      <label>বাংলা নাম<input value={categoryForm.name_bn} onChange={event=>setCategoryForm(value=>({...value,name_bn:event.target.value}))} placeholder="যেমন: ঘর ও বসবাস"/></label>
      <div className="ra-admin-form-grid"><label>English description<textarea rows="3" value={categoryForm.description} onChange={event=>setCategoryForm(value=>({...value,description:event.target.value}))}/></label><label>বাংলা বিবরণ<textarea rows="3" value={categoryForm.description_bn} onChange={event=>setCategoryForm(value=>({...value,description_bn:event.target.value}))}/></label></div>
      <label>Category image *<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{const selected=event.target.files?.[0];if(selected){if(selected.size>8*1024*1024){setError('ছবির সাইজ ৮ MB-এর কম হতে হবে।');event.target.value='';return;}setCategoryImageFile(selected);setCategoryImagePreview(URL.createObjectURL(selected));}}}/><small>JPG, PNG অথবা WebP · সর্বোচ্চ 8 MB · অথবা নিচে image URL দিন</small></label>
      <label>Image URL<input type="url" value={categoryForm.image_url} onChange={event=>{setCategoryImageFile(null);setCategoryImagePreview(event.target.value);setCategoryForm(value=>({...value,image_url:event.target.value}));}} placeholder="https://..."/></label>
      {categoryImagePreview&&<img className="ra-admin-image-preview" src={categoryImagePreview} alt="Category preview" onError={event=>{event.currentTarget.style.opacity='.35';}}/>}
      <div className="ra-admin-form-grid"><label>Image alt text<input value={categoryForm.image_alt} onChange={event=>setCategoryForm(value=>({...value,image_alt:event.target.value}))}/></label><label>Sort order<input type="number" step="1" value={categoryForm.sort_order} onChange={event=>setCategoryForm(value=>({...value,sort_order:event.target.value}))}/></label></div>
      <div className="ra-admin-editor-actions"><button type="button" onClick={()=>setCategoryEditorOpen(false)}>Cancel</button><button className="ra-admin-primary" type="submit" disabled={categorySaving}>{categorySaving?'Saving…':editingCategoryId?'Save changes':'Create category'}</button></div>
    </form></div>}
    {subcategoryEditorOpen&&<div className="ra-admin-editor-backdrop"><form className="ra-admin-editor" onSubmit={saveSubcategory}>
      <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">RAIFAORA CATEGORY STRUCTURE</span><h3>{editingSubcategoryId?'Edit subcategory':'Create subcategory'}</h3></div><button type="button" onClick={()=>setSubcategoryEditorOpen(false)}>✕</button></div>
      <label>Parent category *<select required value={subcategoryForm.category_id} disabled={!!editingSubcategoryId} onChange={e=>setSubcategoryForm(v=>({...v,category_id:e.target.value}))}>{categories.map(category=><option key={category.id} value={category.id}>{category.display_name||category.name}</option>)}</select></label>
      <label>English subcategory name *<input required value={subcategoryForm.name} onChange={e=>setSubcategoryForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Cookware"/></label>
      <label>বাংলা নাম<input value={subcategoryForm.name_bn} onChange={e=>setSubcategoryForm(v=>({...v,name_bn:e.target.value}))} placeholder="যেমন: রান্নার হাঁড়ি-পাতিল"/></label>
      <div className="ra-admin-form-grid"><label>English description<textarea rows="2" value={subcategoryForm.description} onChange={e=>setSubcategoryForm(v=>({...v,description:e.target.value}))}/></label><label>বাংলা বিবরণ<textarea rows="2" value={subcategoryForm.description_bn} onChange={e=>setSubcategoryForm(v=>({...v,description_bn:e.target.value}))}/></label></div>
      <div className="ra-admin-form-grid"><label>Sort order<input type="number" step="1" value={subcategoryForm.sort_order} onChange={e=>setSubcategoryForm(v=>({...v,sort_order:e.target.value}))}/></label><label className="ra-admin-module-check"><input type="checkbox" checked={!!subcategoryForm.active} onChange={e=>setSubcategoryForm(v=>({...v,active:e.target.checked}))}/> Active</label></div>
      <div className="ra-admin-editor-actions"><button type="button" onClick={()=>setSubcategoryEditorOpen(false)}>Cancel</button><button className="ra-admin-primary" type="submit" disabled={subcategorySaving}>{subcategorySaving?'Saving…':editingSubcategoryId?'Save changes':'Create subcategory'}</button></div>
    </form></div>}
    {editorOpen&&<div className="ra-admin-editor-backdrop"><form className="ra-admin-editor" onSubmit={saveProduct}>
      <div className="ra-admin-editor-head"><div><span className="ra-admin-kicker">PRODUCT CATALOGUE</span><h3>{editingId?'Edit product':'Add new product'}</h3></div><button type="button" onClick={()=>setEditorOpen(false)}>✕</button></div>
      <label>Product name *<input required value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Signature Stainless Steel Cookware Set"/></label>
      <div className="ra-admin-form-grid"><label>SKU *<input required value={form.sku} onChange={e=>setForm(v=>({...v,sku:e.target.value}))} placeholder="RAI-P-000065" disabled={!!editingId}/></label><label>Category *<select value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value,subcategory_id:''}))}>{categories.filter(category=>category.active||category.name===form.category).map(category=><option key={category.id} value={category.name}>{category.display_name||category.name}</option>)}</select></label><label>Subcategory<select value={form.subcategory_id||''} onChange={e=>setForm(v=>({...v,subcategory_id:e.target.value}))}><option value="">No subcategory</option>{subcategories.filter(item=>(item.active||item.id===form.subcategory_id)&&categories.find(c=>c.id===item.category_id)?.name===form.category).map(item=><option key={item.id} value={item.id}>{item.name_bn?item.name+' · '+item.name_bn:item.name}</option>)}</select><small>Optional. Only subcategories under the selected category are shown.</small></label></div>
      <div className="ra-admin-form-grid"><label>Price (৳) *<input required type="number" min="1" step="1" value={form.price} onChange={e=>setForm(v=>({...v,price:e.target.value}))}/></label><label>Old price (৳)<input type="number" min="0" step="1" value={form.old_price} onChange={e=>setForm(v=>({...v,old_price:e.target.value}))}/></label></div>
      <div className="ra-admin-form-grid">{editingId?<label>Current stock<input type="number" value={form.stock} readOnly disabled/><small>Existing product stock can only be changed from Inventory → Stock Adjustment, with a required reason.</small></label>:<label>Initial stock *<input required type="number" min="0" step="1" value={form.stock} onChange={e=>setForm(v=>({...v,stock:e.target.value}))}/><small>Set the opening quantity when creating a new product.</small></label>}<label>Sort order<input type="number" step="1" value={form.sort_order} onChange={e=>setForm(v=>({...v,sort_order:e.target.value}))}/></label></div>
      <label>Description<textarea rows="3" value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} placeholder="পণ্যের সংক্ষিপ্ত বিবরণ"/></label>
      <label>Product specifications (JSON)<textarea rows="5" value={form.attributes_json||"{}"} onChange={e=>setForm(v=>({...v,attributes_json:e.target.value}))} placeholder="Material, Colour, Size, Capacity"/></label>
      <small className="ra-admin-spec-help">ঐচ্ছিক। JSON object হিসেবে লিখুন। উদাহরণ: &#123;&quot;Material&quot;:&quot;Cotton&quot;,&quot;Size&quot;:&quot;XL&quot;&#125;</small>
      <label>Product image *<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file){if(file.size>8*1024*1024){setError('ছবির সাইজ ৮ MB-এর কম হতে হবে।');e.target.value='';return;}setImageFile(file);setImagePreview(URL.createObjectURL(file));}}}/><small>JPG, PNG অথবা WebP · সর্বোচ্চ 8 MB</small></label>
      <label>Additional product images<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>{const files=Array.from(e.target.files||[]);if(files.some(file=>file.size>8*1024*1024)){setError('প্রতিটি Gallery ছবির সাইজ ৮ MB-এর কম হতে হবে।');e.target.value='';return;}setGalleryFiles(current=>[...current,...files].slice(0,12));setGalleryPreviews(current=>[...current,...files.map(file=>URL.createObjectURL(file))].slice(0,12));e.target.value='';}}/><small>ঐচ্ছিক · একাধিক JPG, PNG অথবা WebP · প্রতিটি সর্বোচ্চ 8 MB · পুরোনো ছবি অক্ষত থাকবে</small></label>
      {galleryPreviews.length>0&&<div className="ra-admin-gallery-preview">{galleryPreviews.map((src,index)=><img key={src+index} src={src} alt={"Gallery preview "+(index+1)}/>)}</div>}
      {imagePreview&&<img className="ra-admin-image-preview" src={imagePreview} alt="Product preview"/>}
      <div className="ra-admin-form-checks"><label><input type="checkbox" checked={!!form.active} onChange={e=>setForm(v=>({...v,active:e.target.checked}))}/> Active / Storefront-এ দেখাবে</label><label><input type="checkbox" checked={!!form.featured} onChange={e=>setForm(v=>({...v,featured:e.target.checked}))}/> Featured product</label></div>
      <div className="ra-admin-editor-actions"><button type="button" onClick={()=>setEditorOpen(false)}>Cancel</button><button className="ra-admin-primary" type="submit" disabled={saving}>{saving?'Saving…':editingId?'Save changes':'Create product'}</button></div>
    </form></div>}
      </main>
    </div>
    <footer className="ra-admin-footer"><span>Protected by Supabase Auth · Admin allowlist enforced by database RLS</span><span>STAGING ENVIRONMENT</span></footer>
  </section>;
}

function OrderCard({order,busy,completed=false,onStatus,onPayment,onShipping,onArchive,onRestore}){
  const lines=Array.isArray(order.items)?order.items:[];
  const paymentIsPaid=order.payment_status==='paid';
  const [shippingProvider,setShippingProvider]=useState(order.shipping_provider||'');
  const [trackingNumber,setTrackingNumber]=useState(order.tracking_number||'');
  useEffect(()=>{setShippingProvider(order.shipping_provider||'');setTrackingNumber(order.tracking_number||'');},[order.shipping_provider,order.tracking_number]);
  const allowedStatuses=[order.status,...(allowedOrderTransitions[order.status]||[])];
  const shippingDirty=shippingProvider.trim()!==(order.shipping_provider||'')||trackingNumber.trim()!==(order.tracking_number||'');
  return <article className="ra-admin-order">
    <div className="ra-admin-order-top"><div><span className="ra-admin-order-code">{order.order_code||order.id}</span><small>{date(order.created_at)} {order.is_demo?'· DEMO':''}</small></div><strong>{money(order.total)}</strong></div>
    <div className="ra-admin-order-customer"><b>{order.customer_name}</b><span>{order.phone}</span><span>{[order.area,order.district].filter(Boolean).join(', ')}</span><p>{order.address}</p></div>
    <div className="ra-admin-order-items">{lines.map((line,index)=><span key={index}>{line.name} × {line.quantity} · {money(line.unit_price*line.quantity)}</span>)}</div>
    <div className="ra-admin-order-controls">
      {completed?<div className="ra-admin-order-locked"><span>Order status</span><b className="ra-admin-status-badge">DELIVERED</b></div>:<label>Order status<select disabled={busy||allowedStatuses.length===1} value={order.status} onChange={e=>onStatus(e.target.value)}>{allowedStatuses.map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label>}
      {paymentIsPaid?<div className="ra-admin-order-locked"><span>Payment</span><b className="ra-admin-paid-badge">PAID · LOCKED</b></div>:<label>Payment<select disabled={busy} value={order.payment_status||'pending'} onChange={e=>onPayment(e.target.value)}>{['pending','paid','failed','partially_refunded','refunded'].map(s=><option key={s} value={s}>{s.replaceAll('_',' ').toUpperCase()}</option>)}</select></label>}
      <span>{order.payment_method?.toUpperCase()||'—'} · Subtotal {money(order.subtotal)}</span>
    </div>
    <div className="ra-admin-shipping-editor">
      <div><span>DELIVERY & COURIER</span><b>Customer tracking details</b></div>
      <div className="ra-admin-shipping-fields">
        <label>Courier / Shipping Provider<input value={shippingProvider} maxLength={80} onChange={event=>setShippingProvider(event.target.value)} placeholder="e.g. Pathao, Steadfast, Sundarban"/></label>
        <label>Tracking Number<input value={trackingNumber} maxLength={120} onChange={event=>setTrackingNumber(event.target.value)} placeholder="Enter courier tracking / consignment ID"/></label>
      </div>
      <div className="ra-admin-shipping-save"><small>{order.shipping_provider||order.tracking_number? 'Saved tracking details are visible to the customer with their Secure Tracking Key.':'Add both details before marking this order as Shipped.'}</small><button type="button" disabled={busy||!shippingDirty||!shippingProvider.trim()||!trackingNumber.trim()} onClick={()=>onShipping(shippingProvider.trim(),trackingNumber.trim())}>{busy?'Saving…':'Save courier details'}</button></div>
    </div>
    <div className="ra-admin-order-archive-action">{order.archived_at?<button disabled={busy} onClick={onRestore}>↶ Restore Order</button>:<button className="danger" disabled={busy} onClick={onArchive}>Archive Order</button>}</div>
  </article>;
}