import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import raifaoraMonogram from './assets/raifaora-monogram.svg';
const AdminDashboard = React.lazy(() => import('./AdminDashboard.jsx'));
const CustomerVault = React.lazy(() => import('./CustomerVault.jsx'));
import { Search, ShoppingBag, Menu, X, ArrowRight, ArrowUpRight, Heart, Truck, ShieldCheck, Headphones, MessageCircle, ChevronDown, ChevronLeft, ChevronRight, Pause, Play, Plus, Minus, Trash2, SlidersHorizontal, CheckCircle2, LogIn, LogOut, UserRound, LockKeyhole, Home, LayoutGrid, Copy, BookOpen } from 'lucide-react';

const initialCategories = [
  { name: "All products", bn: "সব পণ্য" },
  { name: "Kitchen", bn: "কিচেন", label: "Kitchen", subline: "কুকওয়্যার, টেবিলওয়্যার, স্টোরেজ, ইউটিলিটি ও কিচেন অর্গানাইজার", image: "https://www.rflbd.com/Application/storage/app/public/relativeContentPath/products/8de7b681c104c657ba7232dcb49f51142.jpg", imageAlt: "RFL stainless steel saucepan from its Bangladesh kitchenware range" },
  { name: "Bedroom", bn: "বেডরুম", label: "Bedroom & Living", subline: "বেডশিট, কমফোর্টার, কুইল্ট, পর্দা, কুশন, কার্পেট ও হোম ডেকর", image: "https://img.drz.lazcdn.com/static/bd/p/c91b859c566448820713c7b8f2ce3f5b.jpg_720x720q80.jpg", imageAlt: "Blue and white patterned bedroom bedding set" },
  { name: "Women", bn: "নারী", label: "Women's Fashion", subline: "আবায়া, বোরখা, হিজাব, খিমার, নিকাব, চুড়ি, জুয়েলারি ও কসমেটিক্স", image: "https://wlfirxaowdvmwqybesjq.supabase.co/storage/v1/object/public/media/products/2026/sample-classic-nida-abaya-1.webp", imageAlt: "Black modest abaya from a Bangladesh modest-fashion collection" },
  { name: "Men", bn: "পুরুষ", label: "Men's Fashion", subline: "পাঞ্জাবি, শার্ট, পায়জামা, ক্যাজুয়াল ও উৎসবের পোশাক", image: "https://twelvebd.com/cdn/shop/files/MY-PANE-TM24-04F-47220_1.jpg?v=1756710553&width=1445", imageAlt: "Men's traditional panjabi from a Bangladeshi fashion collection" },
  { name: "Kids & Baby", bn: "শিশু ও বেবি", label: "Kids & Baby", subline: "শিশুদের পোশাক, নবজাতকের প্রয়োজনীয় পণ্য, খেলনা, ফিডিং ও কেয়ার", image: "https://image.monowamart.com/images/w_400___38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.webp?target=https%3A%2F%2Ferp.monowamart.com%2Fstorage%2Ffiles%2F1%2F38883aa-mami-baby-cotton-half-sleeve-romper-2pcs-thailand-0-3-months-3-6-months-6-12-months-6.jpg", imageAlt: "Baby cotton clothing set" }
];
// Slideshow image candidates remain in migration/Admin content until a
// Bangladesh-relevant, licensed image is reviewed and explicitly approved.
const homepageSlideStorageBase = 'https://kkoqjmgttzqovzkxylna.supabase.co/storage/v1/object/public/raifaora-homepage-slides/';
const approvedHomepageSlideImageUrls = new Set([
  '01-kids-baby-clean.jpg',
  '02-women.jpg',
  '03-men.jpg',
  '04-kitchen.jpg',
  '05-bedroom-home-living (2).jpg'
].map(name=>homepageSlideStorageBase+encodeURIComponent(name)));
const approvedCategoryImageUrls = [
  homepageSlideStorageBase+encodeURIComponent('04-kitchen.jpg'),
  homepageSlideStorageBase+encodeURIComponent('05-bedroom-home-living (2).jpg'),
  homepageSlideStorageBase+encodeURIComponent('03-men.jpg'),
  homepageSlideStorageBase+encodeURIComponent('02-women.jpg'),
  homepageSlideStorageBase+encodeURIComponent('01-kids-baby-clean.jpg')
];
const defaultHeroSlides = [
  { key:"kids", category:"Kids & Baby", title:"Little essentials. A lot of love.", bnTitle:"ছোট্টদের জন্য যত্নের আয়োজন।", description:"Kidswear, newborn essentials, toys, nursery, feeding and baby-care favourites.", bnDescription:"শিশুদের পোশাক, নবজাতকের সামগ্রী, খেলনা, নার্সারি, ফিডিং ও বেবি কেয়ার।", image:"", alt:"", position:"center" },
  { key:"women", category:"Women", displayLabel:"FASHION · WOMEN", title:"Modest style. Beautiful details.", bnTitle:"শালীন সাজে সৌন্দর্যের ছোঁয়া।", description:"Abayas, burqas, hijabs, khimars, niqabs, bangles, jewellery and selected cosmetics.", bnDescription:"আবায়া, বোরখা, হিজাব, খিমার, নিকাব, চুড়ি, গয়না ও নির্বাচিত কসমেটিক্স।", image:"", alt:"", position:"center" },
  { key:"men", category:"Men", displayLabel:"FASHION · MEN", title:"Tradition, with a modern point of view.", bnTitle:"ঐতিহ্যে আধুনিকতার ছোঁয়া।", description:"Panjabis, shirts, everyday essentials and occasion wear selected for men's style.", bnDescription:"পাঞ্জাবি, শার্ট, দৈনন্দিন পোশাক ও বিশেষ দিনের ফ্যাশন।", image:"", alt:"", position:"center" },
  { key:"kitchen", category:"Kitchen", title:"A little more ease in every meal.", bnTitle:"রান্নাঘরে প্রতিদিনের সহজতা।", description:"Cookware, tableware, storage, utensils and clever kitchen essentials for everyday cooking.", bnDescription:"কুকওয়্যার, টেবিলওয়্যার, স্টোরেজ, রান্নার সরঞ্জাম ও প্রয়োজনীয় কিচেন সামগ্রী।", image:"", alt:"", position:"center" },
  { key:"bedroom", category:"Bedroom", title:"Make room for better living.", bnTitle:"আরাম ও সৌন্দর্যে সাজুক ঘর।", description:"Beyond bedsheets: comforters, quilts, pillows, curtains, cushions, rugs and thoughtful home accents.", bnDescription:"শুধু বিছানার চাদর নয়—কমফোর্টার, কুইল্ট, বালিশ, পর্দা, কুশন, কার্পেট ও ঘর সাজানোর সামগ্রী।", image:"", alt:"", position:"center" }
];
const demoProductIds = new Set(['RAI-BD-001','RAI-BD-002','RAI-BD-003','RAI-BD-004','RAI-BD-005','RAI-BD-006','RAI-BD-007','RAI-BD-008','RAI-BD-009','RAI-BD-010','RAI-BD-011','RAI-BD-012','RAI-BD-013','RAI-BD-014','RAI-BD-015','RAI-BD-016','RAI-BD-017','RAI-BD-018','RAI-BD-019','RAI-BD-020','RAI-BD-021','RAI-BD-022','RAI-BD-023','RAI-BD-024','RAI-BD-025','RAI-BD-026','RAI-BD-027','RAI-BD-028','RAI-BD-029','RAI-BD-030','RAI-BD-031','RAI-BD-032','RAI-BD-033','RAI-BD-034','RAI-BD-035','RAI-BD-036','RAI-BD-037','RAI-BD-038','RAI-BD-039','RAI-BD-040','RAI-BD-041','RAI-BD-042','RAI-BD-043','RAI-BD-044','RAI-BD-045','RAI-BD-046','RAI-BD-047','RAI-BD-048','RAI-BD-049','RAI-BD-050']);
const normalizeSearchText = value => String(value??'').toLocaleLowerCase().normalize('NFKD').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const categoryGroup = value => {
  const text=normalizeSearchText(value);
  const aliases={
    Kitchen:['kitchen','kitchens','kitchen essentials','kitchen cookware','cookware'],
    Bedroom:['bedroom','bedrooms','bedroom living','bedroom and living','bedroom living collection'],
    Men:['men','man','mens','mans','mens fashion','mans fashion','men fashion','male'],
    Women:['women','woman','womens','womans','womens fashion','womans fashion','women fashion','ladies'],
    'Kids & Baby':['kids','kid','children','child','baby','babies','kids baby','kids and baby','kids baby collection','newborn']
  };
  return Object.entries(aliases).find(([,values])=>values.includes(text))?.[0]||'';
};
const categoryEntryGroup = item => categoryGroup(item.name)||categoryGroup(item.label)||categoryGroup(item.bn);
const resolveCategorySearch = (value,items) => {
  const group=categoryGroup(value);
  if(!group)return null;
  return items.find(item=>item.name!=='All products'&&categoryEntryGroup(item)===group)||null;
};
const photo = (id,width=900) => { if(typeof id!=='string')return ''; const value=id.trim(); if(/^https:\/\//i.test(value))return value; if(/^photo-[A-Za-z0-9-]+$/.test(value))return 'https://images.unsplash.com/'+value+'?auto=format&fit=crop&w='+Math.max(320,Math.min(1600,Number(width)||900))+'&q=85'; return ''; };
const money = n => '৳'+Number(n||0).toLocaleString('en-BD');
const trackingStageLabels = {
  order_confirmed: 'অর্ডার কনফার্মড', preparing: 'অর্ডার প্রস্তুত হচ্ছে', packaging_completed: 'প্যাকেজিং সম্পন্ন',
  handed_to_courier: 'কুরিয়ারের কাছে হস্তান্তর', in_transit: 'পথে রয়েছে', out_for_delivery: 'ডেলিভারির জন্য বের হয়েছে',
  delivered: 'ডেলিভারি সম্পন্ন', delivery_failed: 'ডেলিভারি চেষ্টা ব্যর্থ', delayed: 'ডেলিভারিতে বিলম্ব',
  returned: 'রিটার্ন করা হয়েছে', cancelled: 'অর্ডার বাতিল'
};
const readCart = () => { try { return JSON.parse(localStorage.getItem('raifaora-cart')||'[]'); } catch { return []; } };
const readWishlist = () => { try { const value=JSON.parse(localStorage.getItem('raifaora-wishlist')||'[]'); return Array.isArray(value)?value.filter(id=>typeof id==='string'):[]; } catch { return []; } };
const readWishlistProducts = () => { try { const value=JSON.parse(localStorage.getItem('raifaora-wishlist-products')||'{}'); return value&&typeof value==='object'&&!Array.isArray(value)?value:{}; } catch { return {}; } };
const createCustomerVaultToken = () => {
  try {
    const existing = localStorage.getItem('raifaora-private-vault-v1') || '';
    if (/^[A-Za-z0-9_-]{43}$/.test(existing)) return existing;
    if (!globalThis.crypto?.getRandomValues) return '';
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(32));
    const token = btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    localStorage.setItem('raifaora-private-vault-v1', token);
    return token;
  } catch { return ''; }
};
const saveCustomerTrackingKey = (orderCode, token) => {
  if (!orderCode || !/^[A-Za-z0-9_-]{43}$/.test(token||'')) return;
  try {
    const saved = JSON.parse(localStorage.getItem('raifaora-tracking-keys-v1') || '{}');
    saved[orderCode] = token;
    localStorage.setItem('raifaora-tracking-keys-v1', JSON.stringify(saved));
  } catch { /* Encrypted server-side vault recovery remains available. */ }
};
const forgetCustomerTrackingKey = orderCode => {
  try {
    const saved = JSON.parse(localStorage.getItem('raifaora-tracking-keys-v1') || '{}');
    delete saved[orderCode];
    localStorage.setItem('raifaora-tracking-keys-v1', JSON.stringify(saved));
  } catch { /* Ignore unavailable local storage. */ }
};
const copyCustomerSecret = async value => {
  try { await navigator.clipboard.writeText(value); return true; }
  catch {
    try {
      const field=document.createElement('textarea');field.value=value;field.style.position='fixed';field.style.opacity='0';
      document.body.appendChild(field);field.select();const ok=document.execCommand('copy');field.remove();return ok;
    } catch { return false; }
  }
};

function App() {
  const [menuOpen,setMenuOpen]=useState(false), [searchOpen,setSearchOpen]=useState(false), [query,setQuery]=useState('');
  const [mobileMenuOpen,setMobileMenuOpen]=useState(false), [mobileSearchOpen,setMobileSearchOpen]=useState(false), [trackingOpen,setTrackingOpen]=useState(false);
  const [wishlistOpen,setWishlistOpen]=useState(false), [wishlist,setWishlist]=useState(readWishlist);
  const [wishlistProducts,setWishlistProducts]=useState(readWishlistProducts);
  const [lang,setLang]=useState('EN'), [category,setCategory]=useState('All products'), [selectedSubcategory,setSelectedSubcategory]=useState(''), [sort,setSort]=useState('featured'), [featuredOnly,setFeaturedOnly]=useState(false);
  const [categories,setCategories]=useState(initialCategories);
  const [subcategories,setSubcategories]=useState([]);
  const [heroSlides,setHeroSlides]=useState(defaultHeroSlides);
  const [heroIndex,setHeroIndex]=useState(0), [heroPaused,setHeroPaused]=useState(false), [heroInteractionPaused,setHeroInteractionPaused]=useState(false);
  const heroTouchStartX=useRef(null);
  const [heroReducedMotion,setHeroReducedMotion]=useState(()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false);
  const [cart,setCart]=useState(readCart), [cartOpen,setCartOpen]=useState(false), [checkoutOpen,setCheckoutOpen]=useState(false), [checkoutItems,setCheckoutItems]=useState(null);
  const [products,setProducts]=useState([]);
  const [storeSettings,setStoreSettings]=useState({delivery_settings:{default_charge:80,free_delivery_minimum:null},public_payment_settings:{cod:true,bkash:false,nagad:false,rocket:false,upay:false,card:false},support_phone:'',whatsapp_number:''});
  const [sitePages,setSitePages]=useState([]);
  const [catalogueStatus,setCatalogueStatus]=useState('loading');
  const [payment,setPayment]=useState('cod'), [notice,setNotice]=useState(''), [submitting,setSubmitting]=useState(false);
  const [form,setForm]=useState({name:'',phone:'',district:'',area:'',address:'',note:'',senderPhone:'',transactionId:''});
  const [orderResult,setOrderResult]=useState(null);
  const [trackingToken,setTrackingToken]=useState('');
  const [trackingResult,setTrackingResult]=useState(null);
  const [trackingBusy,setTrackingBusy]=useState(false);
  const [trackingMessage,setTrackingMessage]=useState('');
  const [customerSession,setCustomerSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('raifaora-customer-auth-session')||'null');}catch{return null;}});
  const [vaultToken,setVaultToken]=useState(createCustomerVaultToken);
  const orderAttemptRef=useRef(null);
  const orderDeskRef=useRef(null);
  const submitLockRef=useRef(false);
  const [selectedProduct,setSelectedProduct]=useState(null);
  const [detailQty,setDetailQty]=useState(1);
  const [zoomedImage,setZoomedImage]=useState('');
  const [detailImageIndex,setDetailImageIndex]=useState(0);
  const [reviewSummaries,setReviewSummaries]=useState({});
  const [salesSummaries,setSalesSummaries]=useState({});
  const [productReviews,setProductReviews]=useState([]);
  const [reviewLoading,setReviewLoading]=useState(false);
  const [reviewSubmitting,setReviewSubmitting]=useState(false);
  const [reviewNotice,setReviewNotice]=useState('');
  const [reviewRating,setReviewRating]=useState(5);
  const [reviewForm,setReviewForm]=useState({orderCode:'',phone:'',text:''});
  const overlayHistoryRef=useRef(false);
  const dialogReturnFocusRef=useRef(new WeakMap());
  const dialogLastFocusRef=useRef(new WeakMap());
  const modalReturnTargetRef=useRef(null);

  useEffect(()=>{
    const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if(!preference)return;
    const update=()=>setHeroReducedMotion(preference.matches);
    update();
    if(preference.addEventListener)preference.addEventListener('change',update);
    else preference.addListener?.(update);
    return()=>{
      if(preference.removeEventListener)preference.removeEventListener('change',update);
      else preference.removeListener?.(update);
    };
  },[]);
  useEffect(()=>{
    if(heroPaused||heroInteractionPaused||heroReducedMotion)return;
    const timer=window.setTimeout(()=>{
      if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
      setHeroIndex(current=>(current+1)%heroSlides.length);
    },5000);
    return ()=>window.clearTimeout(timer);
  },[heroPaused,heroInteractionPaused,heroReducedMotion,heroIndex,heroSlides.length]);
  const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
  const reviewsEnabled=import.meta.env.VITE_REVIEWS_ENABLED==='true';
  const supabaseHeaders={apikey:supabaseKey,Authorization:'Bearer '+supabaseKey};
  const [authSession,setAuthSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('raifaora-auth-session')||'null');}catch{return null;}});
  const [adminState,setAdminState]=useState('checking');
  const [adminPanelOpen,setAdminPanelOpen]=useState(()=>window.location.pathname.replace(/\/+$/,'')==='/raifaora-control');
  const [authBusy,setAuthBusy]=useState(false);
  const [authMessage,setAuthMessage]=useState('');
  useEffect(()=>{
    // Search is a pinned discovery panel, not a modal: keep the page scrollable
    // so customers can continue browsing while search is open.
    const hasBlockingOverlay=Boolean(checkoutOpen||orderResult||selectedProduct||cartOpen||wishlistOpen||menuOpen||mobileMenuOpen||trackingOpen);
    if(!hasBlockingOverlay)return;
    const previousOverflow=document.body.style.overflow;
    const previousOverscroll=document.body.style.overscrollBehavior;
    document.body.style.overflow='hidden';
    document.body.style.overscrollBehavior='none';
    return()=>{
      document.body.style.overflow=previousOverflow;
      document.body.style.overscrollBehavior=previousOverscroll;
    };
  },[checkoutOpen,orderResult,selectedProduct,cartOpen,wishlistOpen,menuOpen,mobileMenuOpen,trackingOpen]);
  useEffect(()=>{
    const hasOverlay=Boolean(checkoutOpen||orderResult||selectedProduct||cartOpen||wishlistOpen||searchOpen||menuOpen||mobileMenuOpen||mobileSearchOpen||trackingOpen);
    const closeTopOverlay=()=>{
      if(!overlayHistoryRef.current)return;
      overlayHistoryRef.current=false;
      if(checkoutOpen){setCheckoutOpen(false);return;}
      if(orderResult){setOrderResult(null);return;}
      if(selectedProduct){setSelectedProduct(null);return;}
      if(cartOpen){setCartOpen(false);return;}
      if(wishlistOpen){setWishlistOpen(false);return;}
      if(searchOpen){setSearchOpen(false);return;}
      if(menuOpen){setMenuOpen(false);return;}
      if(mobileMenuOpen){setMobileMenuOpen(false);return;}
      if(mobileSearchOpen){setMobileSearchOpen(false);return;}
      if(trackingOpen){setTrackingOpen(false);}
    };
    const onPopState=()=>{
      if(hasOverlay)closeTopOverlay();
    };
    const navigation=window.navigation;
    const onNavigate=(event)=>{
      if(!hasOverlay||event.navigationType!=='traverse'||!event.canIntercept||!event.destination?.sameDocument)return;
      try{event.intercept({handler:()=>closeTopOverlay()});}catch{/* popstate remains the fallback */}
    };
    window.addEventListener('popstate',onPopState);
    navigation?.addEventListener?.('navigate',onNavigate);
    if(hasOverlay&&!overlayHistoryRef.current){
      window.history.pushState({...(window.history.state||{}),raifaoraOverlay:true},'',window.location.href);
      overlayHistoryRef.current=true;
    }else if(!hasOverlay&&overlayHistoryRef.current){
      overlayHistoryRef.current=false;
      if(window.history.state?.raifaoraOverlay)window.history.back();
    }
    return()=>{
      window.removeEventListener('popstate',onPopState);
      navigation?.removeEventListener?.('navigate',onNavigate);
    };
  },[checkoutOpen,orderResult,selectedProduct,cartOpen,wishlistOpen,searchOpen,menuOpen,mobileMenuOpen,mobileSearchOpen,trackingOpen]);
  useEffect(()=>{
    const dialogs=[...document.querySelectorAll('[role="dialog"][aria-modal="true"]')];
    const dialog=dialogs[dialogs.length-1];
    if(!dialog)return;
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
    if(previous&&!dialogReturnFocusRef.current.has(dialog))dialogReturnFocusRef.current.set(dialog,previous);
    if(previous&&!previous.closest('[role="dialog"][aria-modal="true"]')&&previous!==document.body&&previous!==document.documentElement)modalReturnTargetRef.current=previous;
    const getFocusables=()=>[...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>element.getClientRects().length>0&&getComputedStyle(element).visibility!=='hidden');
    const focusInitial=()=>{
      const target=dialog.querySelector('[data-dialog-autofocus]')||getFocusables()[0];
      if(target instanceof HTMLElement)target.focus({preventScroll:true});
      else{dialog.setAttribute('tabindex','-1');dialog.focus({preventScroll:true});}
    };
    const onFocusIn=event=>{if(dialog.contains(event.target))dialogLastFocusRef.current.set(dialog,event.target);};
    const onKeyDown=event=>{
      if(event.key==='Escape'){
        event.preventDefault();event.stopPropagation();
        if(zoomedImage){setZoomedImage('');return;}
        const topDialogLabel=dialog.getAttribute('aria-label');
        if(topDialogLabel==='Secure checkout'){setCheckoutOpen(false);return;}
        if(topDialogLabel==='Order confirmation'){setOrderResult(null);return;}
        if(topDialogLabel==='Shopping bag'){setCartOpen(false);return;}
        if(topDialogLabel==='Product details'){setSelectedProduct(null);return;}
        if(topDialogLabel==='Wishlist'){setWishlistOpen(false);return;}
        if(topDialogLabel==='Order tracking'){setTrackingOpen(false);return;}
        if(checkoutOpen){setCheckoutOpen(false);return;}
        if(orderResult){setOrderResult(null);return;}
        if(selectedProduct){setSelectedProduct(null);return;}
        if(cartOpen){setCartOpen(false);return;}
        if(wishlistOpen){setWishlistOpen(false);return;}
        if(adminPanelOpen){setAdminPanelOpen(false);return;}
        if(mobileMenuOpen){setMobileMenuOpen(false);return;}
        if(trackingOpen)setTrackingOpen(false);
        return;
      }
      if(event.key!=='Tab')return;
      const focusables=getFocusables();
      if(!focusables.length){event.preventDefault();dialog.focus({preventScroll:true});return;}
      const first=focusables[0],last=focusables[focusables.length-1],active=document.activeElement;
      if(event.shiftKey&&(active===first||!dialog.contains(active))){event.preventDefault();last.focus({preventScroll:true});}
      else if(!event.shiftKey&&(active===last||!dialog.contains(active))){event.preventDefault();first.focus({preventScroll:true});}
    };
    document.addEventListener('keydown',onKeyDown,true);
    document.addEventListener('focusin',onFocusIn,true);
    focusInitial();
    return()=>{

      document.removeEventListener('keydown',onKeyDown,true);
      document.removeEventListener('focusin',onFocusIn,true);
      const next=[...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].at(-1);
      const target=next?(dialogLastFocusRef.current.get(next)||null):(modalReturnTargetRef.current||dialogReturnFocusRef.current.get(dialog));
      if(!next)modalReturnTargetRef.current=null;
      if(target instanceof HTMLElement&&target.isConnected)window.setTimeout(()=>{if(target.isConnected)target.focus({preventScroll:true});},30);
    };
  },[checkoutOpen,orderResult,selectedProduct,zoomedImage,cartOpen,wishlistOpen,adminPanelOpen,mobileMenuOpen,trackingOpen]);
  const adminRoutePath='/raifaora-control';
  const closeAdminPanel=()=>{
    setAdminPanelOpen(false);
    if(window.location.pathname.replace(/\/+$/,'')===adminRoutePath)window.history.replaceState({},'', '/');
  };
  useEffect(()=>{
    const syncAdminRoute=()=>setAdminPanelOpen(window.location.pathname.replace(/\/+$/,'')===adminRoutePath);
    syncAdminRoute();
    window.addEventListener('popstate',syncAdminRoute);
    return()=>window.removeEventListener('popstate',syncAdminRoute);
  },[]);
  const authHeaders=(token)=>({apikey:supabaseKey,Authorization:'Bearer '+token,'Content-Type':'application/json'});
  const verifyAdminSession=async(session,openPanel=true)=>{
    if(openPanel)setAdminPanelOpen(true);
    if(!session?.access_token||!supabaseUrl||!supabaseKey){setAdminState('signed-out');setAuthMessage('Admin sign-in session পাওয়া যায়নি। আবার Google দিয়ে sign in করুন।');return;}
    try{
      const [userResponse,adminResponse,superResponse]=await Promise.all([
        fetch(supabaseUrl+'/auth/v1/user',{headers:authHeaders(session.access_token)}),
        fetch(supabaseUrl+'/rest/v1/rpc/is_raifaora_admin',{method:'POST',headers:authHeaders(session.access_token),body:'{}'}),
        fetch(supabaseUrl+'/rest/v1/rpc/is_raifaora_super_admin',{method:'POST',headers:authHeaders(session.access_token),body:'{}'})
      ]);
      if(!userResponse.ok)throw new Error('Your sign-in session is no longer valid. Please sign in again.');
      const user=await userResponse.json();
      if(!adminResponse.ok){
        const detail=(await adminResponse.text()).slice(0,240);
        throw new Error('Admin Allowlist যাচাই করা যায়নি ('+adminResponse.status+'). '+detail);
      }
      const admin=await adminResponse.json();
      const superAdmin=superResponse.ok?await superResponse.json():false;
      if(!admin){
        const next={...session,user};localStorage.setItem('raifaora-auth-session',JSON.stringify(next));setAuthSession(next);
        setAdminState('denied');setAuthMessage('এই Google account-টি RAIFAORA Admin Allowlist-এ সক্রিয় নেই।');
        return;
      }
      const next={...session,user,role:superAdmin?'super_admin':'admin'};localStorage.setItem('raifaora-auth-session',JSON.stringify(next));setAuthSession(next);
      setAdminState(superAdmin?'super-admin':'admin');
      setAuthMessage('');
    }catch(error){setAdminState('error');setAuthMessage(error.message||'Admin access যাচাই করা যায়নি।');}
  };
  const startGoogleSignIn=async()=>{
    if(!supabaseUrl||!supabaseKey){setAuthMessage('Supabase environment configuration পাওয়া যায়নি।');return;}
    setAuthBusy(true);setAuthMessage('');
    try{
      const randomBytes=crypto.getRandomValues(new Uint8Array(48));
      const verifier=Array.from(randomBytes).map(x=>x.toString(16).padStart(2,'0')).join('');
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
      const challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      sessionStorage.setItem('raifaora-pkce-verifier',verifier);
      const redirectTo=window.location.origin+window.location.pathname;
      const params=new URLSearchParams({provider:'google',redirect_to:redirectTo,code_challenge:challenge,code_challenge_method:'s256'});
      window.location.assign(supabaseUrl+'/auth/v1/authorize?'+params.toString());
    }catch(error){setAuthMessage(error.message||'Google sign-in শুরু করা যায়নি।');setAuthBusy(false);}
  };
  const signOutAdmin=async()=>{
    const token=authSession?.access_token;
    try{if(token)await fetch(supabaseUrl+'/auth/v1/logout',{method:'POST',headers:authHeaders(token)});}catch{/* local sign-out still clears this browser session */}
    localStorage.removeItem('raifaora-auth-session');setAuthSession(null);setAdminState('signed-out');setAdminPanelOpen(window.location.pathname==='/raifaora-control');setAuthMessage('');
  };
  useEffect(()=>{
    let active=true;
    const finishAuth=async()=>{
      const params=new URLSearchParams(window.location.search);
      const code=params.get('code');
      const oauthError=params.get('error_description')||params.get('error');
      if(oauthError){window.history.replaceState({},'',window.location.pathname+window.location.hash);if(active){setAdminPanelOpen(true);setAdminState('error');setAuthMessage(decodeURIComponent(oauthError.replace(/\\+/g,' ')));}return;}
      if(code){
        const verifier=sessionStorage.getItem('raifaora-pkce-verifier');
        sessionStorage.removeItem('raifaora-pkce-verifier');
        window.history.replaceState({},'',window.location.pathname+window.location.hash);
        if(!verifier){setAdminPanelOpen(true);setAdminState('error');setAuthMessage('নিরাপদ sign-in verifier পাওয়া যায়নি। আবার চেষ্টা করুন।');return;}
        setAuthBusy(true);
        try{
          const response=await fetch(supabaseUrl+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:verifier})});
          const data=await response.json();
          if(!response.ok)throw new Error(data.msg||data.message||'Google sign-in ব্যর্থ হয়েছে।');
          const next={...data,expires_at:Math.floor(Date.now()/1000)+(Number(data.expires_in)||3600)};
          localStorage.setItem('raifaora-auth-session',JSON.stringify(next));
          if(active){setAuthSession(next);await verifyAdminSession(next);}
        }catch(error){if(active){setAdminPanelOpen(true);setAdminState('error');setAuthMessage(error.message);}}
        finally{if(active)setAuthBusy(false);}
        return;
      }
      if(authSession?.access_token){
        let current=authSession;
        if(current.expires_at&&current.expires_at<Math.floor(Date.now()/1000)+60&&current.refresh_token){
          try{
            const response=await fetch(supabaseUrl+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:current.refresh_token})});
            const data=await response.json();
            if(!response.ok)throw new Error('Session refresh failed');
            current={...data,expires_at:Math.floor(Date.now()/1000)+(Number(data.expires_in)||3600)};
            localStorage.setItem('raifaora-auth-session',JSON.stringify(current));if(active)setAuthSession(current);
          }catch{localStorage.removeItem('raifaora-auth-session');if(active){setAuthSession(null);setAdminState('signed-out');}return;}
        }
        if(active)await verifyAdminSession(current,window.location.pathname.replace(/\/+$/,'')==='/raifaora-control');
      }else if(active)setAdminState('signed-out');
    };
    finishAuth();
    return()=>{active=false;};
  },[]);

  useEffect(()=>{
    let active=true;
    if(!supabaseUrl||!supabaseKey)return ()=>{active=false;};
    const loadManagedStoreContent=async()=>{
      try{
        const [categoryResponse,slideResponse,settingsResponse]=await Promise.all([
          fetch(supabaseUrl+'/rest/v1/categories?select=slug,name,display_name,name_bn,description,description_bn,image_url,image_alt,sort_order&active=eq.true&order=sort_order.asc',{headers:supabaseHeaders}),
          fetch(supabaseUrl+'/rest/v1/homepage_slides?select=slug,category_slug,title,title_bn,description,description_bn,image_url,image_alt,image_position,sort_order&active=eq.true&order=sort_order.asc',{headers:supabaseHeaders}),
          fetch(supabaseUrl+'/rest/v1/store_settings?select=store_name,tagline,tagline_bn,support_phone,whatsapp_number,delivery_settings,public_payment_settings,maintenance_mode&singleton=eq.true&limit=1',{headers:supabaseHeaders})
        ]);
        if(!categoryResponse.ok||!slideResponse.ok)throw new Error('Managed store content is not available yet');
        const [categoryRows,slideRows]=await Promise.all([categoryResponse.json(),slideResponse.json()]);
        const subcategoryResponse=await fetch(supabaseUrl+'/rest/v1/category_subcategories?select=id,category_id,slug,name,name_bn,sort_order&active=eq.true&order=sort_order.asc',{headers:supabaseHeaders});
        const subcategoryRows=subcategoryResponse.ok?await subcategoryResponse.json():[];
        if(settingsResponse.ok){const settingsRows=await settingsResponse.json();if(settingsRows[0])setStoreSettings(settingsRows[0]);}
        if(!active)return;
        const categoryPriority=new Map([['Kids & Baby',1],['Women',2],['Men',3],['Kitchen',4],['Bedroom',5]]);
        if(Array.isArray(categoryRows)){
          // An empty successful response means every category is inactive; do not
          // resurrect the built-in fallback departments in that case.
          const managed=categoryRows.map(row=>({
            id:row.id,slug:row.slug,name:row.name,bn:row.name_bn||row.name,label:row.display_name||row.name,
            subline:row.description_bn||row.description||'',description:row.description||'',
            image:photo(row.image_url),imageAlt:row.image_alt||row.display_name||row.name
          }));
          setCategories([{name:'All products',bn:'সব পণ্য'},...managed]);
          setSubcategories(Array.isArray(subcategoryRows)?subcategoryRows:[]);
        }
        if(Array.isArray(slideRows)&&slideRows.length){
          const names=new Map((categoryRows||[]).map(row=>[row.slug,row.name]));
          const managedSlides=slideRows.map(row=>({
            key:row.slug,category:names.get(row.category_slug)||row.category_slug||'All products',
            displayLabel:names.get(row.category_slug)||row.category_slug||'RAIFAORA',
            title:row.title,bnTitle:row.title_bn||row.title,description:row.description||'',
            bnDescription:row.description_bn||row.description||'',image:approvedHomepageSlideImageUrls.has(row.image_url)?photo(row.image_url):'',
            alt:approvedHomepageSlideImageUrls.has(row.image_url)?(row.image_alt||row.title):'',imagePosition:row.image_position||'center',position:row.image_position||'center'
          })).sort((a,b)=>(categoryPriority.get(a.category)||99)-(categoryPriority.get(b.category)||99));
          if(managedSlides.length)setHeroSlides(managedSlides);
        }
      }catch(error){
        // Keep the existing, known-good storefront content until the admin-managed
        // tables have been deployed and populated in the connected Staging project.
        console.info('RAIFAORA is using its built-in category and hero fallback.',error);
      }
    };
    loadManagedStoreContent();
    const loadPublishedPages=()=>fetch(supabaseUrl+'/rest/v1/site_pages?select=slug,title,title_bn,content,content_bn,updated_at&published=eq.true',{headers:supabaseHeaders}).then(response=>response.ok?response.json():[]).then(rows=>{if(active&&Array.isArray(rows))setSitePages(rows);}).catch(()=>{});
    loadPublishedPages();
    window.addEventListener('focus',loadManagedStoreContent);
    window.addEventListener('focus',loadPublishedPages);
    return ()=>{active=false;window.removeEventListener('focus',loadManagedStoreContent);window.removeEventListener('focus',loadPublishedPages);};
  },[supabaseUrl,supabaseKey]);
  useEffect(()=>{
    let active=true;
    if(!supabaseUrl||!supabaseKey){setCatalogueStatus('error');return ()=>{active=false;};}
    const managedQuery=supabaseUrl+'/rest/v1/products?select=id,sku,name,category,subcategory_id,price,old_price,image,gallery_images,description,stock,active,is_demo,archived_at,featured,sort_order,attributes&active=eq.true&is_demo=eq.false&archived_at=is.null&order=sort_order.asc,created_at.asc';
    const legacyQuery=supabaseUrl+'/rest/v1/products?select=id,sku,name,category,price,old_price,image,description,stock,active&active=eq.true&order=created_at.asc';
    const refreshCatalogue=()=>{
      fetch(managedQuery,{headers:supabaseHeaders})
        .then(response=>response.ok?response.json():fetch(legacyQuery,{headers:supabaseHeaders}).then(fallback=>{if(!fallback.ok)throw new Error('Catalogue request failed');return fallback.json();}))
        .then(rows=>{
          if(!active)return;
          if(!Array.isArray(rows))throw new Error('Catalogue response was invalid');
          const approvedCategories=categories.filter(item=>item.name!=='All products');
          const mapped=rows.filter(row=>(row.is_demo===true?false:(row.is_demo===false?true:!demoProductIds.has(row.id)))&&row.archived_at==null&&row.image&&row.name&&Number(row.price)>0&&Number(row.stock)>0).map(row=>({
            id:row.id,sku:row.sku||row.id,name:row.name,category:approvedCategories.find(item=>categoryEntryGroup(item)===categoryGroup(row.category))?.name||row.category,subcategoryId:row.subcategory_id||'',price:Number(row.price),old:row.old_price==null?null:Number(row.old_price),image:row.image,galleryImages:Array.isArray(row.gallery_images)?row.gallery_images.filter(url=>typeof url==='string'&&url.trim()):[],description:row.description||'',stock:Math.max(0,Number(row.stock)||0),active:row.active===true,featured:row.featured===true,sortOrder:Number(row.sort_order)||0,attributes:row.attributes||{}
          }));
          setProducts(mapped);
          setCatalogueStatus('ready');
          setCart(current=>current.flatMap(item=>{
            const fresh=mapped.find(product=>product.id===item.id);
            if(!fresh||fresh.stock<1)return [];
            return [{...fresh,qty:Math.min(Math.max(1,Number(item.qty)||1),fresh.stock)}];
          }));
        })
        .catch(error=>{if(!active)return;console.error('RAIFAORA catalogue unavailable; storefront is fail-closed.',error);setProducts([]);setCatalogueStatus('error');});
    };
    refreshCatalogue();
    window.addEventListener('focus',refreshCatalogue);
    return ()=>{active=false;window.removeEventListener('focus',refreshCatalogue);};
  },[categories,supabaseUrl,supabaseKey]);
  useEffect(()=>{
    if(catalogueStatus!=='ready'||!products.length)return;
    const requested=new URLSearchParams(window.location.search).get('product');
    if(!requested)return;
    const match=products.find(product=>product.sku===requested||product.id===requested);
    if(match)setSelectedProduct(match);
  },[catalogueStatus,products]);
  useEffect(()=>{
    if(!supabaseUrl||!supabaseKey)return;
    const loadSocialProof=async()=>{
      try{
        const [ratings,sales]=await Promise.all([
          fetch(supabaseUrl+'/rest/v1/product_review_summary?select=product_id,average_rating,review_count',{headers:supabaseHeaders}),
          fetch(supabaseUrl+'/rest/v1/product_sales_summary?select=product_id,units_sold,completed_orders',{headers:supabaseHeaders})
        ]);
        if(ratings.ok){const rows=await ratings.json();setReviewSummaries(Object.fromEntries(rows.map(x=>[x.product_id,x])));}
        if(sales.ok){const rows=await sales.json();setSalesSummaries(Object.fromEntries(rows.map(x=>[x.product_id,x])));}
      }catch(err){console.warn('RAIFAORA social proof unavailable',err);}
    };
    loadSocialProof();
  },[]);
  useEffect(()=>{setDetailQty(1);setDetailImageIndex(0);},[selectedProduct]);
  useEffect(()=>{
    if(!selectedProduct||!supabaseUrl||!supabaseKey){setProductReviews([]);return;}
    let active=true;setReviewLoading(true);setReviewNotice('');
    fetch(supabaseUrl+'/rest/v1/product_reviews?select=id,reviewer_name,rating,review_text,created_at&product_id=eq.'+encodeURIComponent(selectedProduct.id)+'&published=eq.true&order=created_at.desc',{headers:supabaseHeaders})
      .then(r=>r.ok?r.json():Promise.reject(new Error('Reviews are temporarily unavailable')))
      .then(rows=>{if(active)setProductReviews(rows);})
      .catch(err=>{if(active)setReviewNotice(err.message);})
      .finally(()=>{if(active)setReviewLoading(false);});
    return ()=>{active=false;};
  },[selectedProduct]);
  useEffect(()=>{localStorage.setItem('raifaora-cart',JSON.stringify(cart));},[cart]);
  useEffect(()=>{localStorage.setItem('raifaora-wishlist',JSON.stringify(wishlist));},[wishlist]);
  useEffect(()=>{localStorage.setItem('raifaora-wishlist-products',JSON.stringify(wishlistProducts));},[wishlistProducts]);
  const filtered=useMemo(()=>{
    const normalizedQuery=normalizeSearchText(query);
    const hasQuery=Boolean(normalizedQuery);
    const typedCategoryGroup=categoryGroup(query);
    const selectedGroup=categoryGroup(category);
    let list=products.filter(p=>{
      const productGroup=categoryGroup(p.category);
      const searchable=normalizeSearchText([p.name,p.category,p.description,p.sku,JSON.stringify(p.attributes||{})].join(' '));
      // Search is global: a previous category, subcategory or Featured filter must not hide matches.
      const categoryMatch=hasQuery
        ? (typedCategoryGroup
            ? productGroup===typedCategoryGroup||searchable.includes(normalizedQuery)||searchable.includes(normalizeSearchText(typedCategoryGroup))
            : searchable.includes(normalizedQuery))
        : (selectedGroup?productGroup===selectedGroup:(category==='All products'||p.category===category));
      const subcategoryMatch=hasQuery||!selectedSubcategory||p.subcategoryId===selectedSubcategory;
      const featuredMatch=hasQuery||!featuredOnly||p.featured;
      return categoryMatch&&subcategoryMatch&&featuredMatch;
    });
    if(sort==='price-low') list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==='price-high') list=[...list].sort((a,b)=>b.price-a.price);
    if(sort==='name') list=[...list].sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='featured') list=[...list].sort((a,b)=>Number(b.featured)-Number(a.featured)||a.sortOrder-b.sortOrder);
    return list;
  },[products,query,category,selectedSubcategory,sort,featuredOnly]);
  const count=cart.reduce((n,x)=>n+x.qty,0), subtotal=cart.reduce((n,x)=>n+x.price*x.qty,0);
  const checkoutCart=checkoutItems??cart;
  const checkoutSubtotal=checkoutCart.reduce((n,x)=>n+x.price*x.qty,0);
  const deliverySettings=storeSettings.delivery_settings||{};
  const freeDeliveryMinimum=deliverySettings.free_delivery_minimum==null?null:Number(deliverySettings.free_delivery_minimum);
  const delivery=cart.length?(freeDeliveryMinimum!==null&&subtotal>=freeDeliveryMinimum?0:Number(deliverySettings.default_charge??80)):0;
  const checkoutDelivery=checkoutCart.length?(freeDeliveryMinimum!==null&&checkoutSubtotal>=freeDeliveryMinimum?0:Number(deliverySettings.default_charge??80)):0;
  const paymentSettings=storeSettings.public_payment_settings||{cod:true,bkash:false,nagad:false,rocket:false,upay:false,card:false};
  const supportPhoneRaw=String(storeSettings.support_phone||'').trim(), whatsappRaw=String(storeSettings.whatsapp_number||'').trim();
  const paymentEnabled=paymentSettings[payment]===true;
  useEffect(()=>{if(!paymentEnabled)setPayment(paymentSettings.cod===true?'cod':['bkash','nagad','rocket','upay'].find(method=>paymentSettings[method]===true)||'');},[paymentEnabled,paymentSettings.cod,paymentSettings.bkash,paymentSettings.nagad,paymentSettings.rocket,paymentSettings.upay]);
  const supportPhoneDigits=supportPhoneRaw.replace(/\D/g,''), whatsappDigitsRaw=whatsappRaw.replace(/\D/g,'');
  const supportPhoneIntl=supportPhoneDigits.startsWith('880')?supportPhoneDigits:supportPhoneDigits.startsWith('0')?'88'+supportPhoneDigits:supportPhoneDigits;
  const whatsappIntl=whatsappDigitsRaw.startsWith('880')?whatsappDigitsRaw:whatsappDigitsRaw.startsWith('0')?'88'+whatsappDigitsRaw:whatsappDigitsRaw;
  const add=(p,requestedQty=1)=>{if(!p.stock){setNotice('এই পণ্যটি এখন অর্ডারের জন্য উপলভ্য নয়।');return;}const quantity=Math.max(1,Math.min(Number(requestedQty)||1,p.stock));setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+quantity,p.stock)}:x):[...old,{...p,qty:quantity}]});setNotice(p.name+' added to your bag');setCartOpen(true);};
  const changeQty=(id,delta)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:Math.max(1,Math.min(x.stock,x.qty+delta))}:x));
  const toggleWishlist=(product)=>{const exists=wishlist.includes(product.id);if(exists){setWishlist(old=>old.filter(id=>id!==product.id));setWishlistProducts(old=>{const next={...old};delete next[product.id];return next;});setNotice('Wishlist থেকে পণ্যটি সরানো হয়েছে।');}else{setWishlist(old=>[...old,product.id]);setWishlistProducts(old=>({...old,[product.id]:product}));setNotice('Wishlist-এ পণ্যটি সংরক্ষিত হয়েছে।');}};
  const remove=(id)=>setCart(old=>old.filter(x=>x.id!==id));
  const setField=(key,value)=>setForm(old=>({...old,[key]:value}));
  const loadOrderTracking=async(tokenValue=trackingToken)=>{
    const token=String(tokenValue||'').trim();
    if(!/^[A-Za-z0-9_-]{43}$/.test(token)){setTrackingResult(null);setTrackingMessage('সঠিক Secure Tracking Key দিন।');return;}
    if(!supabaseUrl||!supabaseKey){setTrackingMessage('Tracking service এখন সংযুক্ত নয়।');return;}
    setTrackingBusy(true);setTrackingMessage('');setTrackingResult(null);
    try{
      const response=await fetch(supabaseUrl.replace(/\/+$/,'')+'/rest/v1/rpc/get_raifaora_order_tracking_timeline',{method:'POST',headers:{'Content-Type':'application/json','apikey':supabaseKey,'Authorization':'Bearer '+supabaseKey},body:JSON.stringify({p_tracking_token:token})});
      if(!response.ok)throw new Error('Tracking lookup failed');
      const result=await response.json();
      if(!result?.found){setTrackingMessage('এই Tracking Key-এর জন্য কোনো অর্ডার পাওয়া যায়নি।');return;}
      setTrackingResult(result);
      if(String(result.status).toLowerCase()==='delivered'){
        forgetCustomerTrackingKey(result.order_code);
        setTrackingToken('');
      }else{
        saveCustomerTrackingKey(result.order_code,token);
      }
      if(vaultToken){
        try{
          const linked=await fetch(supabaseUrl.replace(/\/+$/,'')+'/rest/v1/rpc/link_raifaora_order_to_vault',{method:'POST',headers:{'Content-Type':'application/json','apikey':supabaseKey,'Authorization':'Bearer '+supabaseKey},body:JSON.stringify({p_order_code:result.order_code,p_tracking_token:token,p_vault_token:vaultToken})});
          if(!linked.ok)console.warn('RAIFAORA private vault link could not be refreshed:',await linked.text());
        }catch(linkError){console.warn('RAIFAORA private vault link could not be refreshed:',linkError);}
      }
    }catch(error){console.error('RAIFAORA order tracking failed:',error);setTrackingMessage('এখন অর্ডারের তথ্য পাওয়া যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।');}
    finally{setTrackingBusy(false);}
  };
  const lookupOrderTracking=async(e)=>{e.preventDefault();await loadOrderTracking();};
  const submitOrder=async(e)=>{
    e.preventDefault();setNotice('');
    if(submitLockRef.current||!checkoutCart.length)return;
    if(paymentSettings[payment]!==true){setNotice('এই Payment Method বর্তমানে চালু নেই। অনুগ্রহ করে সক্রিয় পদ্ধতি নির্বাচন করুন।');return;}
    if(!vaultToken){setNotice('এই Browser-এ নিরাপদ Private Vault তৈরি করা যাচ্ছে না। Browser-এর Private/Incognito mode বন্ধ করে আবার চেষ্টা করুন।');return;}
    if(catalogueStatus!=='ready'){setNotice('পণ্যের তালিকা যাচাই করা যাচ্ছে না। নিরাপত্তার জন্য অর্ডার সাময়িকভাবে বন্ধ আছে; কিছুক্ষণ পর আবার চেষ্টা করুন।');return;}
    const customerName=form.name.trim();
    const phone=form.phone.replace(/\s/g,'');
    const district=form.district.trim();
    const area=form.area.trim();
    const address=form.address.trim();
    const note=form.note.trim();
    if(customerName.length<2||customerName.length>120){setNotice('আপনার নাম ২–১২০ অক্ষরের মধ্যে লিখুন।');return;}
    if(!/^01[3-9]\d{8}$/.test(phone)){setNotice('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন।');return;}
    if(district.length<2||district.length>100){setNotice('জেলার নাম ২–১০০ অক্ষরের মধ্যে লিখুন।');return;}
    if(area.length<2||area.length>120){setNotice('এলাকা বা থানার নাম ২–১২০ অক্ষরের মধ্যে লিখুন।');return;}
    if(address.length<5||address.length>500){setNotice('পূর্ণ ঠিকানা কমপক্ষে ৫ এবং সর্বোচ্চ ৫০০ অক্ষরে লিখুন।');return;}
    if(note.length>500){setNotice('ডেলিভারি নির্দেশনা সর্বোচ্চ ৫০০ অক্ষরের মধ্যে লিখুন।');return;}
    const sender=form.senderPhone.replace(/\s/g,'');
    const transactionId=form.transactionId.trim();
    if(payment==='cod'&&(sender||transactionId)){setNotice('Cash on Delivery-এর ক্ষেত্রে Sender Number বা Transaction ID দেওয়ার প্রয়োজন নেই।');return;}
    if(payment!=='cod'&&((sender&&!transactionId)||(!sender&&transactionId))){setNotice('পেমেন্টের Sender Number ও Transaction ID—দুটিই দিন, অথবা পেমেন্ট এখনো না করলে দুটিই খালি রাখুন।');return;}
    if(payment!=='cod'&&sender&&!/^01[3-9]\d{8}$/.test(sender)){setNotice('সঠিক ১১ সংখ্যার বাংলাদেশি Sender Number দিন।');return;}
    if(transactionId&&!/^[A-Za-z0-9._-]{4,100}$/.test(transactionId)){setNotice('Transaction ID ৪–১০০ অক্ষরের বৈধ ফরম্যাটে দিন।');return;}
    const orderBase={customer_name:customerName,phone,district,area,address,note,payment_method:payment,payment_sender:sender,payment_transaction_id:transactionId,items:checkoutCart.map(({id,qty})=>({product_id:id,quantity:qty}))};
    const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
    if(!url||!key){setNotice('অর্ডার গ্রহণ এখনো চালু হয়নি। Backend সংযোগের জন্য Supabase সেটআপ প্রয়োজন। আপনার কার্ট সংরক্ষিত আছে।');return;}
    if(!globalThis.crypto?.randomUUID||!globalThis.crypto?.getRandomValues||!globalThis.crypto?.subtle?.digest){setNotice('এই Browser-এ নিরাপদ Order Request ID তৈরি করা যাচ্ছে না। আধুনিক Browser ব্যবহার করুন।');return;}
    submitLockRef.current=true;
    setSubmitting(true);
    try{
      const payloadText=JSON.stringify(orderBase);
      const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(payloadText));
      const fingerprint=Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,'0')).join('');
      let savedAttempt=orderAttemptRef.current;
      if(!savedAttempt){
        try{savedAttempt=JSON.parse(sessionStorage.getItem('raifaora-order-attempt')||'null');}catch{savedAttempt=null;}
      }
      const makeTrackingToken=()=>{const bytes=globalThis.crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');};
      const attempt=savedAttempt?.fingerprint===fingerprint&&/^[A-Za-z0-9_-]{43}$/.test(savedAttempt.trackingToken||'')
        ?savedAttempt
        :{key:globalThis.crypto.randomUUID(),fingerprint,trackingToken:makeTrackingToken()};
      const order={...orderBase,tracking_token:attempt.trackingToken,customer_vault_token:vaultToken};
      orderAttemptRef.current=attempt;
      try{sessionStorage.setItem('raifaora-order-attempt',JSON.stringify(attempt));}catch{/* In-memory idempotency remains active if session storage is unavailable. */}
      const response=await fetch(url.replace(/\/$/,'')+'/rest/v1/rpc/submit_raifaora_order',{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+(customerSession?.access_token||key)},body:JSON.stringify({p_order:order,p_idempotency_key:attempt.key})});
      if(!response.ok)throw new Error(await response.text());
      const receipt=await response.json();
      if(!receipt?.order_code||!Array.isArray(receipt.items))throw new Error('The order receipt could not be confirmed. Please contact support before retrying.');
      orderAttemptRef.current=null;
      try{sessionStorage.removeItem('raifaora-order-attempt');}catch{/* Ignore unavailable session storage. */}
      saveCustomerTrackingKey(receipt.order_code,attempt.trackingToken);
      if(vaultToken){
        try{
          const linked=await fetch(url.replace(/\/$/,'')+'/rest/v1/rpc/link_raifaora_order_to_vault',{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+key},body:JSON.stringify({p_order_code:receipt.order_code,p_tracking_token:attempt.trackingToken,p_vault_token:vaultToken})});
          if(!linked.ok)console.warn('RAIFAORA private vault link will need retry:',await linked.text());
        }catch(linkError){console.warn('RAIFAORA private vault link will need retry:',linkError);}
      }
      setOrderResult({...receipt,tracking_token:attempt.trackingToken});if(checkoutItems===null)setCart([]);setCheckoutItems(null);setCheckoutOpen(false);setCartOpen(false);setForm({name:'',phone:'',district:'',area:'',address:'',note:'',senderPhone:'',transactionId:''});
    }catch(err){console.error('RAIFAORA order submission failed:',err);const detail=String(err?.message||'Network request failed').replace(/\s+/g,' ').slice(0,220);setNotice('অর্ডার ব্যর্থ: '+detail+' একই তথ্য রেখে আবার চেষ্টা করলে duplicate order তৈরি হবে না।');}
    finally{submitLockRef.current=false;setSubmitting(false);}
  };
  const openProductDetails=(product)=>{if(!product?.id)return;setDetailQty(1);setSelectedProduct(product);setNotice('');};
  const buyNow=(product,quantity=1)=>{if(!product?.id||!product.stock){setNotice('এই পণ্যটি এখন অর্ডারের জন্য উপলভ্য নয়।');return;}const qty=Math.max(1,Math.min(Number(quantity)||1,product.stock));setCheckoutItems([{...product,qty}]);setSelectedProduct(null);setCartOpen(false);setWishlistOpen(false);setNotice('');setCheckoutOpen(true);};
  useEffect(()=>{
    const token=window.location.hash.startsWith('#track=')?window.location.hash.slice(7):'';
    if(!token)return;
    setTrackingOpen(true);setTrackingToken(token);loadOrderTracking(token);
    window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
  },[]);
  const bn=lang==='বাং';
  const selectedGalleryImages=selectedProduct?[selectedProduct.image,...(selectedProduct.galleryImages||[])].filter((url,index,array)=>typeof url==='string'&&url.trim()&&array.indexOf(url)===index):[];
  const requestedPageSlug=window.location.pathname.match(/^\/pages\/([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase()||'';
  const requestedPage=sitePages.find(page=>page.slug===requestedPageSlug)||null;
  const renderProductCard=(p)=><article className="product-card" key={p.id}><div className="product-image"><img src={photo(p.image,700)} alt={p.name} loading="lazy" decoding="async"/>{p.tag&&<span className="tag">{p.tag}</span>}<button className="quick-add" type="button" onClick={()=>add(p)} disabled={!p.stock}><span>{p.stock?"ADD TO BAG":"DEMO ONLY"}</span>{p.stock?<Plus size={17}/>:null}</button><button className={wishlist.includes(p.id)?'wish active':'wish'} type="button" aria-label={wishlist.includes(p.id)?'Remove from wishlist':'Add to wishlist'} aria-pressed={wishlist.includes(p.id)} onClick={()=>toggleWishlist(p)}><Heart size={17} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button><button className="product-view-hint" type="button" onClick={()=>openProductDetails(p)}>VIEW DETAILS</button></div><div className="product-info"><div><span className="product-category">{p.category}</span><h3>{p.name}</h3><div className="product-card-rating">{reviewSummaries[p.id]?.review_count?<><span className="stars">★★★★★</span><b>{reviewSummaries[p.id].average_rating}</b><small>({reviewSummaries[p.id].review_count})</small></>:<small>{bn?'এখনো কোনো রিভিউ নেই':'No reviews yet'}</small>}</div><p className="product-desc">{p.description}</p></div><div className="price">{money(p.price)}{p.old>p.price&&<del>{money(p.old)}</del>}</div><button type="button" className="product-card-shop-now" disabled={!p.stock} aria-label={'Shop now: '+p.name} onClick={event=>{event.preventDefault();event.stopPropagation();openProductDetails(p);}}>{p.stock?"SHOP NOW":"OUT OF STOCK"} <ArrowRight size={15}/></button></div></article>;

  useEffect(()=>{document.documentElement.lang=bn?'bn':'en';},[bn]);
  if(adminPanelOpen) return <React.Suspense fallback={<main className="ra-admin-portal" aria-busy="true"><div className="ra-admin-portal-main">Loading secure admin workspace…</div></main>}><div className="ra-admin-portal" role="application" aria-label="RAIFAORA Admin Control Center">
    <div className="ra-admin-portal-glow ra-admin-portal-glow-one" aria-hidden="true"></div>
    <div className="ra-admin-portal-glow ra-admin-portal-glow-two" aria-hidden="true"></div>
    <header className="ra-admin-portal-bar">
      <a className="ra-admin-portal-brand" href="/raifaora-control" aria-label="RAIFAORA Admin home">
        <span className="ra-admin-portal-monogram">R</span>
        <span><b>RAIFAORA</b><small>ADMIN CONTROL CENTER</small></span>
      </a>
      <div className="ra-admin-portal-secure"><ShieldCheck size={16}/> SECURE WORKSPACE <i></i> STAGING</div>
    </header>
    <main className="ra-admin-portal-main">
      {adminState==='super-admin'||adminState==='admin'?
        <AdminDashboard supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} session={authSession} onSignOut={signOutAdmin}/>:
        <section className="ra-admin-login-card" aria-labelledby="ra-admin-login-title">
          <div className="ra-admin-login-emblem"><ShieldCheck size={30}/></div>
          <span className="ra-admin-login-kicker">PRIVATE ADMINISTRATOR ACCESS</span>
          <h1 id="ra-admin-login-title">Welcome to your<br/><em>control center.</em></h1>
          <p>Manage your RAIFAORA store from one secure workspace.</p>
          {authSession?.user?.email&&<div className="ra-admin-login-account"><UserRound size={16}/>{authSession.user.email}</div>}
          <button className="ra-admin-login-google" type="button" onClick={startGoogleSignIn} disabled={authBusy}>
            <LogIn size={18}/>{authBusy?'CONNECTING SECURELY…':'CONTINUE WITH GOOGLE'}<ArrowRight size={17}/>
          </button>
          {authMessage&&<div className="ra-admin-login-message" role="alert">{authMessage}</div>}
          {adminState==='denied'&&<p className="ra-admin-login-help">This account is not on the active Admin Allowlist. Contact the Super Admin.</p>}
          {authBusy&&<p className="ra-admin-login-progress">Secure authentication in progress…</p>}
          <div className="ra-admin-login-divider"><span></span>PROTECTED SESSION<span></span></div>
          <small className="ra-admin-login-foot"><LockKeyhole size={13}/> Supabase Auth · Server-side role verification · No public admin registration</small>
        </section>}
    </main>
    <footer className="ra-admin-portal-footer"><span>© {new Date().getFullYear()} RAIFAORA</span><span>THOUGHTFULLY CHOSEN. JOYFULLY YOURS.</span><span>STAGING ENVIRONMENT · NOT LIVE</span></footer>
  </div></React.Suspense>;

  if(requestedPageSlug) return requestedPage?<main className="ra-public-page">
    <header><a href="/" className="ra-public-page-brand"><span>R</span> RAIFAORA</a><a href="/">← Back to store</a></header>
    <article><span className="ra-public-page-kicker">RAIFAORA · CUSTOMER INFORMATION</span><h1>{bn&&requestedPage.title_bn?requestedPage.title_bn:requestedPage.title}</h1>
      {bn&&requestedPage.content_bn?<p className="ra-public-page-content">{requestedPage.content_bn}</p>:<p className="ra-public-page-content">{requestedPage.content}</p>}
      <small>Last updated: {new Date(requestedPage.updated_at).toLocaleDateString(bn?'bn-BD':'en-BD')}</small>
    </article><footer>© {new Date().getFullYear()} RAIFAORA · THOUGHTFULLY CHOSEN. JOYFULLY YOURS.</footer>
  </main>:<main className="ra-public-page"><header><a href="/" className="ra-public-page-brand"><span>R</span> RAIFAORA</a><a href="/">← Back to store</a></header><article><span className="ra-public-page-kicker">CUSTOMER INFORMATION</span><h1>Page unavailable</h1><p>This page may be unpublished or the address may be incorrect.</p></article></main>;

  if(storeSettings.maintenance_mode) return <div className="ra-store-maintenance">
    <div className="ra-store-maintenance-mark">R</div>
    <span>RAIFAORA · STORE EXPERIENCE</span>
    <h1>Something beautiful<br/><em>is being prepared.</em></h1>
    <p>We are making a few thoughtful improvements. Please check back soon.</p>
    {supportPhoneRaw&&<div className="ra-store-maintenance-contact">For assistance: <a href={'tel:+'+supportPhoneIntl}>{supportPhoneRaw}</a></div>}
    <small>THOUGHTFULLY CHOSEN. JOYFULLY YOURS.</small>
  </div>;

  return <div className={bn?'site lang-bn':'site'}>
    <div className="announcement" id="top" aria-label="RAIFAORA brand promise"><span className="announcement-en">THOUGHTFULLY CHOSEN. JOYFULLY YOURS.</span><i aria-hidden="true"></i><span className="announcement-bn">যত্নে বেছে নেওয়া, আপনার আনন্দের জন্য।</span></div>
    <header className="header premium-header">
      
      <a className="brand" href="#" aria-label={bn?"RAIFAORA হোম":"RAIFAORA home"}><span className="brand-emblem"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA R monogram"/><span className="brand-emblem-glint" aria-hidden="true"></span></span><span className="brand-name"><span className="brand-name-text" aria-label="RAIFAORA">{Array.from("RAIFAORA").map((letter,index)=><span className="brand-name-letter" style={{"--letter-index":index}} key={index}>{letter}</span>)}</span><small>SMART SHOPPING. BETTER LIVING.</small></span></a>
      <nav className={menuOpen?'nav open':'nav'} aria-label={bn?"প্রধান নেভিগেশন":"Main navigation"}><a href="#shop" onClick={()=>setMenuOpen(false)}>{bn?"শপ":"Shop"} <ChevronDown size={13}/></a><a href="#categories" onClick={()=>setMenuOpen(false)}>{bn?"বিভাগসমূহ":"Categories"}</a><a href="#story" onClick={()=>setMenuOpen(false)}>{bn?"আমাদের গল্প":"Our Story"}</a><a href="#contact" onClick={()=>setMenuOpen(false)}>{bn?"যোগাযোগ":"Contact"}</a></nav>
      <div className="actions"><button className="language-switch" type="button" onClick={()=>setLang(current=>current==='EN'?'বাং':'EN')} aria-label={bn?"Switch language to English":"Switch language to Bangla"}><span className={!bn?"selected":""}>EN</span><i aria-hidden="true"></i><span className={bn?"selected":""}>বাংলা</span></button><button className="icon-btn wishlist-action" onClick={()=>setWishlistOpen(true)} aria-label={'Wishlist, '+wishlist.length+' saved products'}><Heart/>{wishlist.length>0&&<i>{wishlist.length}</i>}</button></div>
    </header>

    <section className="top-trust-bar" aria-label={bn?"RAIFAORA-এর সেবাসমূহ":"The RAIFAORA service experience"}>
      <div className="top-trust-inner">
        <div className="top-trust-item">
          <span className="top-trust-icon trust-icon-delivery"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M6 20h31v24H6z"/><path d="M37 27h10l11 10v7H37z"/><path d="M44 28v9h13"/><circle cx="19" cy="47" r="5"/><circle cx="47" cy="47" r="5"/><path d="M24 47h18M12 14h17"/><path d="M10 9h11M8 34h25"/><path d="m48 12 3 3 6-7" strokeWidth="2.4"/></svg><i>01</i></span>
          <span className="top-trust-copy"><em>{bn?"ডেলিভারি":"DELIVERY"}</em><b>{bn?"সারা দেশে ডেলিভারি":"Nationwide Delivery"}</b><small>{bn?"বাংলাদেশজুড়ে":"Across Bangladesh"}</small></span>
        </div>
        <span className="top-trust-divider" aria-hidden="true"></span>
        <div className="top-trust-item">
          <span className="top-trust-icon trust-icon-care"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 5 52 13v15c0 14-8 23-20 30C20 51 12 42 12 28V13z"/><rect x="20" y="29" width="24" height="18" rx="4"/><path d="M24 29v-6a8 8 0 0 1 16 0v6"/><circle cx="32" cy="36" r="2.5"/><path d="M32 39v4M44 14l3 3 5-6"/></svg><i>02</i></span>
          <span className="top-trust-copy"><em>{bn?"গ্রাহকসেবা":"CUSTOMER CARE"}</em><b>{bn?"নিরাপদ অর্ডার তথ্য":"Secure Order Details"}</b><small>{bn?"গ্রাহককে অগ্রাধিকার":"Customer-first service"}</small></span>
        </div>
        <span className="top-trust-divider" aria-hidden="true"></span>
        <div className="top-trust-item">
          <span className="top-trust-icon trust-icon-living"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="m6 28 26-21 26 21"/><path d="M13 26v30h38V26"/><path d="M25 56V39h14v17"/><path d="M18 32h8v8h-8zM38 32h8v8h-8z"/><path d="M9 56h46"/><path d="m47 8 1.5 4.5L53 14l-4.5 1.5L47 20l-1.5-4.5L41 14l4.5-1.5z"/></svg><i>03</i></span>
          <span className="top-trust-copy"><em>{bn?"দৈনন্দিন জীবন":"LIFESTYLE"}</em><b>{bn?"দৈনন্দিন জীবনের জন্য":"Made for Living"}</b><small>{bn?"প্রতিদিনের প্রয়োজনীয় পণ্য":"Everyday essentials"}</small></span>
        </div>
        <span className="top-trust-divider" aria-hidden="true"></span>
        <div className="top-trust-item">
          <span className="top-trust-icon trust-icon-support"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M9 34v-7a23 23 0 0 1 46 0v7"/><path d="M9 31h11v18h-6a5 5 0 0 1-5-5zM55 31H44v18h6a5 5 0 0 0 5-5z"/><path d="M44 49c-3 7-9 10-18 10h-3"/><rect x="18" y="53" width="11" height="7" rx="3"/><path d="M26 15q6-5 12 0M45 9l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></svg><i>04</i></span>
          <span className="top-trust-copy"><em>{bn?"সহায়তা":"WE ARE HERE"}</em><b>{bn?"সহায়তায় পাশে আছি":"Here to Help"}</b><small>{bn?"বন্ধুত্বপূর্ণ গ্রাহকসেবা":"Friendly support"}</small></span>
        </div>
      </div>
    </section>

    {adminPanelOpen&&<div className="shop-overlay admin-auth-overlay" role="dialog" aria-modal="true" aria-label="RAIFAORA Admin access"><section className={adminState==='super-admin'||adminState==='admin'?"admin-auth-panel admin-auth-panel-dashboard":"admin-auth-panel"}>
      <button className="admin-auth-close" type="button" onClick={closeAdminPanel} aria-label="Close admin panel"><X size={20}/></button>
      <span className="eyebrow">RAIFAORA · SECURE ADMIN</span><h2>Admin access</h2>
      <p className="admin-auth-intro">Sign in with the Google account approved in the RAIFAORA Admin Allowlist.</p>
      {authSession?.user?.email&&<div className="admin-account"><UserRound size={17}/><span>{authSession.user.email}</span></div>}
      {adminState==='super-admin'||adminState==='admin'?<React.Suspense fallback={<p role="status">Loading secure admin workspace…</p>}><AdminDashboard supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} session={authSession} onSignOut={signOutAdmin}/></React.Suspense>:<button className="btn dark admin-google-btn" type="button" onClick={startGoogleSignIn} disabled={authBusy}>{authBusy?'CONNECTING...':<><LogIn size={17}/> CONTINUE WITH GOOGLE</>}</button>}
      {authMessage&&<p className="admin-auth-message" role="alert">{authMessage}</p>}
      {adminState==='denied'&&<p className="admin-auth-help">Access is blocked by default. Ask the Super Admin to activate this email in admin_allowlist.</p>}
      {authSession&&<button className="admin-signout-btn" type="button" onClick={signOutAdmin}><LogOut size={15}/> Sign out</button>}
      <small className="admin-auth-foot">Protected by Supabase Auth and server-side role checks. No service-role key is used in the browser.</small>
    </section></div>}
    {searchOpen&&<div className="searchbar" role="search" aria-label={bn?"পণ্য খুঁজুন":"Search the RAIFAORA catalogue"}><div className="searchbar-input-row"><Search size={18}/><input autoFocus placeholder={bn?"পণ্যের নাম, ক্যাটাগরি বা পণ্যের ধরন লিখুন...":"Search any product, category or item type..."} value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label={bn?"সার্চ বন্ধ করুন":"Close search"} onClick={()=>{setSearchOpen(false);setQuery("");setCategory("All products");}}><X size={18}/></button></div><div className="search-results-panel" aria-live="polite"></div></div>}
    <main>
      <section className="hero hero-editorial hero-product-led hero-carousel" aria-label={bn?"RAIFAORA পণ্যের বিভাগসমূহ":"RAIFAORA collection highlights"} aria-roledescription="carousel" onMouseEnter={()=>setHeroInteractionPaused(true)} onMouseLeave={()=>setHeroInteractionPaused(false)} onFocusCapture={()=>setHeroInteractionPaused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setHeroInteractionPaused(false);}} onTouchStart={event=>{heroTouchStartX.current=event.touches[0]?.clientX??null;setHeroInteractionPaused(true);}} onTouchEnd={event=>{const start=heroTouchStartX.current,end=event.changedTouches[0]?.clientX;if(start!==null&&typeof end==="number"&&Math.abs(end-start)>45)setHeroIndex(index=>(index+(end<start?1:-1)+heroSlides.length)%heroSlides.length);heroTouchStartX.current=null;window.setTimeout(()=>setHeroInteractionPaused(false),1500);}}>
        <div className="hero-visual" aria-hidden="true" style={{'--hero-position':heroSlides[heroIndex]?.position||'center','--hero-position-mobile':heroSlides[heroIndex]?.mobilePosition||heroSlides[heroIndex]?.position||'center'}}>{heroSlides.map((slide,index)=>slide.image?<img className={index===heroIndex?"hero-img active":"hero-img"} key={slide.key} src={slide.image} alt="" style={{objectPosition:slide.position}} loading={index===heroIndex?"eager":"lazy"} fetchPriority={index===heroIndex?"high":"low"} decoding="async" />:null)}</div>
        <div className="hero-shade" aria-hidden="true"></div>
        <div className="hero-content" key={heroSlides[heroIndex].key} role="group" aria-roledescription={bn?"স্লাইড":"slide"} aria-label={bn?`${heroSlides[heroIndex].category} স্লাইড ${heroIndex+1}, মোট ${heroSlides.length}টি`:`${heroSlides[heroIndex].category} slide ${heroIndex+1} of ${heroSlides.length}`} aria-live={heroPaused||heroInteractionPaused?"polite":"off"}>
          {!heroSlides[heroIndex].image&&<span className="hero-image-pending">{bn?'যাচাইকৃত বাংলাদেশি ছবির অনুমোদনের অপেক্ষায়':'AWAITING APPROVED BANGLADESH IMAGERY'}</span>}
          <span className="eyebrow light hero-kicker">{bn?'রাইফাওরা · '+heroSlides[heroIndex].category:'RAIFAORA · '+(heroSlides[heroIndex].displayLabel||heroSlides[heroIndex].category.toUpperCase())}</span>
          <h1>{bn?heroSlides[heroIndex].bnTitle:heroSlides[heroIndex].title}</h1>
          <p>{bn?heroSlides[heroIndex].bnDescription:heroSlides[heroIndex].description}</p>
          
        </div>
        <div className="hero-carousel-controls">
          <span className="hero-count">{String(heroIndex+1).padStart(2,'0')} / {String(heroSlides.length).padStart(2,'0')}</span>
          <div className="hero-progress" role="group" aria-label={bn?"স্লাইড নির্বাচন করুন":"Choose homepage slide"}>{heroSlides.map((slide,index)=><button key={slide.key} type="button" className={index===heroIndex?"active":""} aria-label={bn?slide.category+" বিভাগের ছবি দেখুন":"Show "+slide.category+" slide"} aria-pressed={index===heroIndex} onClick={()=>setHeroIndex(index)}><i/></button>)}</div>
          <div className="hero-arrows"><button type="button" aria-label={bn?"আগের স্লাইড":"Previous slide"} onClick={()=>setHeroIndex(index=>(index-1+heroSlides.length)%heroSlides.length)}><ChevronLeft size={20}/></button><button type="button" aria-label={bn?"পরের স্লাইড":"Next slide"} onClick={()=>setHeroIndex(index=>(index+1)%heroSlides.length)}><ChevronRight size={20}/></button><button type="button" className="hero-pause" aria-label={heroPaused?(bn?"স্লাইডশো চালু করুন":"Resume slideshow"):(bn?"স্লাইডশো থামান":"Pause slideshow")} aria-pressed={heroPaused} onClick={()=>setHeroPaused(value=>!value)}>{heroPaused?<Play size={15}/>:<Pause size={15}/>}</button></div>
        </div>
      </section>
      {searchOpen&&(query.trim()||category!=="All products")&&<section className="section search-results-inline" aria-label={bn?"সার্চের ফলাফল":"Search results"} aria-live="polite"><div className="search-results-heading"><strong>{category!=="All products"?(bn?category+' বিভাগের পণ্য':category+' products'):(bn?'সার্চের ফলাফল':'Search results')}</strong><span>{filtered.length} {bn?'টি পণ্য':'products'}</span></div>{catalogueStatus==='loading'?<p className="search-results-state">{bn?'পণ্য লোড হচ্ছে...':'Loading products...'}</p>:catalogueStatus==='error'?<p className="search-results-state">{bn?'পণ্যের তালিকা পাওয়া যাচ্ছে না।':'The product catalogue is temporarily unavailable.'}</p>:filtered.length?<div className="search-results-grid">{filtered.map(renderProductCard)}</div>:<p className="search-results-state">{bn?'এই ক্যাটাগরি বা সার্চে কোনো যাচাইকৃত পণ্য পাওয়া যায়নি।':'No verified products match this search yet.'}</p>}</section>}

      <section className="section products" id="shop"><div className="section-head"><div><span className="eyebrow">{bn?"সম্পূর্ণ RAIFAORA সংগ্রহ":"THE COMPLETE RAIFAORA EDIT"}</span><h2>{bn?<>বাংলাদেশি <em>পণ্যের সংগ্রহ</em></>:<>Shop the <em>Collection.</em></>}</h2><p>{bn?"পাঁচটি বিভাগে RAIFAORA-র বাছাই করা সংগ্রহ ঘুরে দেখুন।":"Explore the RAIFAORA collection across five departments."}</p></div><span className="product-count">{catalogueStatus==="ready"&&products.length===0?(bn?"সংগ্রহ প্রস্তুত হচ্ছে":"COLLECTION PREPARING"):`${filtered.length} PRODUCTS`}</span></div>
        {catalogueStatus==="ready"&&<div className="catalog-tools"><div className="category-pills">{categories.map(c=><button className={category===c.name?'active':''} key={c.name} onClick={()=>{setCategory(c.name);setSelectedSubcategory('');}}>{bn?c.bn:c.name}</button>)}<button className={featuredOnly?'active':''} type="button" aria-pressed={featuredOnly} onClick={()=>setFeaturedOnly(value=>!value)}>{bn?'নির্বাচিত':'Featured'}</button></div>{category!=='All products'&&subcategories.some(item=>item.category_id===categories.find(c=>c.name===category)?.id)&&<div className="subcategory-pills"><button type="button" className={!selectedSubcategory?'active':''} onClick={()=>setSelectedSubcategory('')}>{bn?'সব':'All'}</button>{subcategories.filter(item=>item.category_id===categories.find(c=>c.name===category)?.id).map(item=><button type="button" key={item.id} className={selectedSubcategory===item.id?'active':''} onClick={()=>setSelectedSubcategory(item.id)}>{bn?(item.name_bn||item.name):item.name}</button>)}</div>}<label className="sort-control"><SlidersHorizontal size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">{bn?"নির্বাচিত":"Featured"}</option><option value="price-low">{bn?"দাম: কম থেকে বেশি":"Price: low to high"}</option><option value="price-high">{bn?"দাম: বেশি থেকে কম":"Price: high to low"}</option><option value="name">{bn?"নাম":"Name"}</option></select></label></div>}
         
         {catalogueStatus==='loading'&&<p className="catalogue-state" role="status">{bn?"পণ্যের তালিকা লোড হচ্ছে...":"Loading the product collection..."}</p>}{catalogueStatus==='error'&&<p className="catalogue-state catalogue-error" role="alert">{bn?"পণ্যের তালিকা এখন পাওয়া যাচ্ছে না। নিরাপত্তার জন্য কোনো ডেমো পণ্য দেখানো বা অর্ডার নেওয়া হচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।":"The product collection is temporarily unavailable. Demo products and checkout are disabled for your safety. Please try again later."}</p>}{catalogueStatus==='ready'&&(products.length===0?<div className="catalog-empty"><span className="catalog-empty-kicker">{bn?'যত্নে প্রস্তুত হচ্ছে':'THOUGHTFULLY IN THE MAKING'}</span><h3>{bn?'আমাদের সংগ্রহ আসছে শিগগিরই।':'A considered collection is on its way.'}</h3><p>{bn?'প্রকৃত পণ্যের ছবি, বিবরণ, মূল্য ও মজুত যাচাই সম্পন্ন হলেই RAIFAORA-তে যুক্ত করা হবে।':'We are preparing our first verified collection. Every product will be added only after its images, details, pricing and availability are confirmed.'}</p><a href="#categories" className="catalog-empty-link">{bn?'বিভাগগুলো ঘুরে দেখুন':'EXPLORE DEPARTMENTS'} <ArrowUpRight size={15}/></a></div>:<>{query&&<p className="results">Showing matches for “{query}”</p>}<div className="product-grid">{filtered.map(p=>renderProductCard(p))}</div>{filtered.length===0&&<p className="empty">{bn?'এই ফিল্টারে এখনো কোনো যাচাইকৃত পণ্য পাওয়া যায়নি। অন্য বিভাগ বা ফিল্টার বেছে দেখুন।':'No verified products match these filters yet. Try another department or clear the Featured filter.'}</p>}</>)}</section>

      <section className="section categories" id="categories"><div className="section-head"><div><span className="eyebrow">{bn?"RAIFAORA সংগ্রহ":"SHOP THE RAIFAORA EDIT"}</span><h2>{bn?<>পছন্দের <em>বিভাগ</em></>:<>Shop by <em>Categories</em></>}</h2><p>{bn?"কিচেন · বেডরুম · পুরুষ ও নারীদের ফ্যাশন · শিশু ও বেবি—দৈনন্দিন জীবনের প্রয়োজন অনুযায়ী সাজানো।":"Kitchen · Bedroom · Fashion for Men & Women · Kids & Baby — thoughtfully arranged for everyday life."}</p></div><a className="text-link" href="#shop">{bn?"সব পণ্য দেখুন":"VIEW ALL PRODUCTS"} <ArrowUpRight size={15}/></a></div><div className="category-grid category-grid-five">{categories.slice(1).map((c,i)=><a className={'category-card category-card-led category-tone-'+i} href="#shop" key={c.name} onClick={()=>setCategory(c.name)}><div className="category-photo-wrap"><img className="category-photo-image" src={approvedCategoryImageUrls[i]} alt={c.imageAlt||c.label||c.name} loading="lazy" decoding="async" onError={event=>{event.currentTarget.style.visibility='hidden';}} /></div><div className="category-overlay"><span>RAIFAORA DEPARTMENT · 0{i+1}</span><h3>{bn?(c.name==='Men'?'পুরুষদের ফ্যাশন':c.name==='Women'?'নারীদের ফ্যাশন':c.bn):c.label}</h3><p>{bn?c.subline:(c.description||c.bn)}</p><b>{bn?'পণ্য দেখুন':'EXPLORE COLLECTION'} <ArrowUpRight size={15}/></b></div></a>)}</div></section>

      {products.some(p=>p.featured&&!(p.old&&p.old>p.price&&p.stock>0))&&<section className="section curated-section" id="featured"><div className="section-head"><div><span className="eyebrow">{bn?"আপনার জন্য বাছাই করা":"HANDPICKED FOR YOU"}</span><h2>{bn?<>নির্বাচিত <em>পণ্য</em></>:<>The RAIFAORA <em>Edit</em></>}</h2><p>{bn?'যাচাইকৃত সংগ্রহ থেকে যত্নে বেছে নেওয়া পণ্য।':'A considered selection from our verified collection.'}</p></div><a className="text-link" href="#shop">{bn?"সব পণ্য দেখুন":"SHOP ALL"} <ArrowUpRight size={15}/></a></div><div className="product-grid curated-grid">{products.filter(p=>p.featured&&!(p.old&&p.old>p.price&&p.stock>0)).slice(0,5).map(p=>renderProductCard(p))}</div></section>}

      {products.some(p=>(salesSummaries[p.id]?.units_sold||0)>0)&&<section className="section curated-section bestseller-section"><div className="section-head"><div><span className="eyebrow">LOVED BY SHOPPERS</span><h2>{bn?<>জনপ্রিয় <em>পণ্য</em></>:<>Best <em>Sellers</em></>}</h2><p>{bn?"শুধু সম্পন্ন ও যাচাইকৃত বিক্রির পণ্য এখানে দেখানো হয়।":"Only products with completed, verified sales appear in this collection."}</p></div><a className="text-link" href="#shop">DISCOVER MORE <ArrowUpRight size={15}/></a></div><div className="product-grid curated-grid">{products.filter(p=>(salesSummaries[p.id]?.units_sold||0)>0).sort((x,y)=>(salesSummaries[y.id]?.units_sold||0)-(salesSummaries[x.id]?.units_sold||0)).slice(0,5).map(p=>renderProductCard(p))}</div>{!products.some(p=>(salesSummaries[p.id]?.units_sold||0)>0)&&<p className="social-proof-empty">প্রকৃত ডেলিভারি সম্পন্ন অর্ডার থেকে বিক্রির তথ্য যুক্ত হলে এখানে সর্বাধিক বিক্রিত পণ্য দেখা যাবে।</p>}</section>}

      {products.some(p=>(reviewSummaries[p.id]?.review_count||0)>0)&&<section className="section curated-section top-rated-section"><div className="section-head"><div><span className="eyebrow">CUSTOMER LOVE</span><h2>{bn?<>সর্বোচ্চ <em>রেটিং</em></>:<>Top <em>Rated</em> Products</>}</h2><p>{bn?"যাচাইকৃত ক্রেতাদের অভিজ্ঞতায় নির্বাচিত পণ্য।":"A selection shaped by verified customer experiences."}</p></div><span className="offer-mark">1–5 STAR REVIEWS</span></div><div className="product-grid curated-grid">{products.filter(p=>(reviewSummaries[p.id]?.review_count||0)>0).sort((x,y)=>(Number(reviewSummaries[y.id]?.average_rating)||0)-(Number(reviewSummaries[x.id]?.average_rating)||0)).slice(0,5).map(p=>renderProductCard(p))}</div>{!products.some(p=>(reviewSummaries[p.id]?.review_count||0)>0)&&<p className="social-proof-empty">যাচাইকৃত ক্রেতাদের রিভিউ জমা হলে সর্বোচ্চ রেটিং পাওয়া পণ্য এখানে দেখা যাবে।</p>}</section>}

      {products.some(p=>p.old&&p.old>p.price&&p.stock>0)&&<section className="section offers-section"><div className="section-head"><div><span className="eyebrow">A LITTLE SOMETHING EXTRA</span><h2>{bn?<>বিশেষ <em>অফার</em></>:<>Special <em>Offers</em></>}</h2><p>{bn?"আপনার জন্য বাছাই করা বিশেষ কিছু পণ্য।":"Thoughtful finds, selected for a little something extra."}</p></div><span className="offer-mark">{bn?"যাচাইকৃত ছাড়":"VERIFIED SAVINGS"}</span></div><div className="product-grid curated-grid">{products.filter(p=>p.old&&p.old>p.price&&p.stock>0).slice(0,5).map(p=>renderProductCard(p))}</div></section>}



      <section className="story story-bengal story-product-led" id="story"><div className="story-copy"><span className="eyebrow">{bn?'আমাদের অঙ্গীকার · আপনার দৈনন্দিন জীবন':'OUR PROMISE · EVERYDAY LIVING'}</span><h2>{bn?<>যা প্রয়োজন,<br/>তা-ই হোক <em>সেরা পছন্দ।</em></>:<>Less noise.<br/><em>Better choices.</em></>}</h2><p>{bn?'RAIFAORA-তে আমরা গুরুত্ব দিই আপনার বাস্তব প্রয়োজনকে। কিচেন, বেডরুম, ফ্যাশন ও শিশুদের ব্যবহার্য পণ্য—প্রতিটি পণ্যের ছবি, বিবরণ, দাম ও মজুত যাচাই করেই সংগ্রহে যুক্ত করা হবে।':'RAIFAORA is focused on useful products for real everyday life. Kitchen, bedroom, fashion and kids’ essentials will appear here only when their product details, images, prices and availability are ready to be verified.'}</p><p className="bangla">{bn?'কোনো অপ্রাসঙ্গিক ছবি নয়, কোনো কাল্পনিক পণ্য নয়—শুধু আমাদের প্রকৃত সংগ্রহ, সঠিক তথ্যসহ।':'No unrelated stock imagery. No invented listings. Just our actual collection, presented with clear and accurate information.'}</p><a className="btn dark" href="#categories">{bn?'বিভাগ বেছে নিন':'SHOP BY DEPARTMENT'} <ArrowUpRight size={16}/></a></div><div className="story-product-seal" aria-hidden="true"><span>THOUGHTFULLY CHOSEN</span><img src={raifaoraMonogram} alt=""/><small>RAIFAORA · BANGLADESH</small></div></section>

      <section className="newsletter" id="contact"><div><span className="eyebrow light">{bn?"যোগাযোগ রাখুন":"LET’S STAY CONNECTED"}</span><h2>{bn?<>সুন্দর কিছু <em>আসছে শিগগিরই।</em></>:<>Something good is <em>on its way.</em></>}</h2><p>{bn?"পণ্য সম্পর্কে জানতে বা অর্ডারের সহায়তায় যোগাযোগের মাধ্যম এখানে প্রকাশ করা হবে।":"Official customer support contact options will appear here once configured."}</p></div><div className="contact-actions support-cards">{!supportPhoneRaw&&!whatsappRaw&&<p className="support-unavailable" role="status">{bn?"গ্রাহক সহায়তার যোগাযোগের তথ্য প্রস্তুত করা হচ্ছে।":"Customer support contact details are being prepared."}</p>}{supportPhoneRaw&&<a className="support-card support-call" href={'tel:+'+supportPhoneIntl}><span className="support-icon"><Headphones size={20}/></span><span><small>{bn?"গ্রাহক সহায়তা":"CUSTOMER HELPLINE"}</small><b>{supportPhoneRaw}</b><em>{bn?"অর্ডারের সহায়তায় কল করুন":"Call for order assistance"}</em></span><ArrowUpRight size={17}/></a>}{whatsappRaw&&<a className="support-card support-whatsapp" href={'https://wa.me/'+whatsappIntl} target="_blank" rel="noopener noreferrer"><span className="support-icon"><MessageCircle size={20}/></span><span><small>{bn?"অফিশিয়াল হোয়াটসঅ্যাপ":"OFFICIAL WHATSAPP"}</small><b>{whatsappRaw}</b><em>{bn?"আমাদের সাপোর্ট টিমের সঙ্গে কথা বলুন":"Chat with our support team"}</em></span><ArrowUpRight size={17}/></a>}</div></section>
    </main>
    {createPortal(<>
      {mobileMenuOpen&&<div className="mobile-action-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setMobileMenuOpen(false);}}><section className="mobile-action-sheet" role="dialog" aria-modal="true" aria-label={bn?"শপিং মেনু":"Shopping menu"}><div className="mobile-sheet-head"><div><small>RAIFAORA</small><h2>{bn?"কোথায় যেতে চান?":"Explore RAIFAORA"}</h2></div><button type="button" onClick={()=>setMobileMenuOpen(false)} aria-label={bn?"মেনু বন্ধ করুন":"Close menu"}><X/></button></div><div className="mobile-menu-group-label">{bn?"কেনাকাটা":"DISCOVER"}</div><a className="mobile-menu-link" href="#shop" onClick={()=>setMobileMenuOpen(false)}><span className="mobile-menu-link-icon"><ShoppingBag/></span><span className="mobile-menu-link-copy">{bn?"সব পণ্য":"Shop all products"}<small>{bn?"সম্পূর্ণ সংগ্রহ দেখুন":"Explore the full collection"}</small></span><ArrowRight className="mobile-menu-link-arrow"/></a><a className="mobile-menu-link" href="#categories" onClick={()=>setMobileMenuOpen(false)}><span className="mobile-menu-link-icon"><LayoutGrid/></span><span className="mobile-menu-link-copy">{bn?"বিভাগসমূহ":"Shop by category"}<small>{bn?"পছন্দের বিভাগ বেছে নিন":"Find your department"}</small></span><ArrowRight className="mobile-menu-link-arrow"/></a><div className="mobile-menu-group-label mobile-menu-group-secondary">{bn?"RAIFAORA সম্পর্কে":"THE BRAND"}</div><a className="mobile-menu-link" href="#story" onClick={()=>setMobileMenuOpen(false)}><span className="mobile-menu-link-icon"><BookOpen/></span><span className="mobile-menu-link-copy">{bn?"আমাদের গল্প":"Our story"}<small>{bn?"আমাদের ভাবনা ও অঙ্গীকার":"Our values and promise"}</small></span><ArrowRight className="mobile-menu-link-arrow"/></a><a className="mobile-menu-link" href="#contact" onClick={()=>setMobileMenuOpen(false)}><span className="mobile-menu-link-icon"><Headphones/></span><span className="mobile-menu-link-copy">{bn?"যোগাযোগ ও সহায়তা":"Contact & support"}<small>{bn?"আমরা সহায়তায় পাশে আছি":"We're here to help"}</small></span><ArrowRight className="mobile-menu-link-arrow"/></a></section></div>}

{trackingOpen&&<div className="mobile-action-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setTrackingOpen(false);}}><section className="mobile-action-sheet" role="dialog" aria-modal="true" aria-label={bn?"অর্ডার ট্র্যাকিং":"Order tracking"}><div className="mobile-sheet-head"><div><small>RAIFAORA · ORDER TRACKING</small><h2>{bn?"আপনার অর্ডার ট্র্যাক করুন":"Track your order"}</h2></div><button type="button" onClick={()=>setTrackingOpen(false)} aria-label="Close tracking"><X/></button></div><div className="customer-tracking-intro"><ShieldCheck/><div><b>{bn?"নিরাপদ অর্ডার ট্র্যাকিং":"Secure order tracking"}</b><p>{bn?"অর্ডার কনফার্মেশনে পাওয়া ৪৩-অক্ষরের Secure Tracking Key এখানে দিন।":"Enter the 43-character Secure Tracking Key shown in your order confirmation. Only someone with this private key can view the order status."}</p></div></div><form className="customer-tracking-form" onSubmit={lookupOrderTracking}><label>Secure Tracking Key<input value={trackingToken} onChange={e=>{setTrackingToken(e.target.value.trim());setTrackingResult(null);setTrackingMessage('');}} autoComplete="off" spellCheck="false" placeholder="Paste your private tracking key" maxLength={43} required/></label><button className="btn dark" type="submit" disabled={trackingBusy||trackingToken.trim().length!==43}>{trackingBusy?(bn?"খোঁজা হচ্ছে...":"LOOKING UP..."):(bn?"অর্ডার খুঁজুন":"TRACK ORDER")} <ArrowRight size={15}/></button></form>{trackingMessage&&<p className="tracking-message" role="status">{trackingMessage}</p>}{trackingResult&&<div className="tracking-result"><div className="tracking-result-head"><span>{bn?"অর্ডার রেফারেন্স":"ORDER REFERENCE"}</span><b>{trackingResult.order_code}</b></div>{String(trackingResult.status).toLowerCase()!=='delivered'&&trackingToken.trim().length===43&&<div className="tracking-key-panel"><label>SECURE TRACKING KEY <span>KEEP UNTIL DELIVERY SUCCESS</span></label><div><input readOnly value={trackingToken}/><button type="button" onClick={async()=>{const ok=await copyCustomerSecret(trackingToken);setTrackingMessage(ok?'Tracking Key copied.':'Copy failed.');}}><Copy size={14}/> COPY</button></div><small>এই Key ডেলিভারি সফল হওয়া পর্যন্ত দেখা ও Copy করা যাবে।</small></div>}<div className="tracking-result-grid"><div><small>{bn?"অর্ডারের অবস্থা":"ORDER STATUS"}</small><strong>{trackingResult.status}</strong></div><div><small>{bn?"পেমেন্ট":"PAYMENT"}</small><strong>{trackingResult.payment_status}</strong></div><div><small>{bn?"মোট":"TOTAL"}</small><strong>{money(trackingResult.total)}</strong></div><div><small>{bn?"অর্ডারের তারিখ":"PLACED ON"}</small><strong>{new Date(trackingResult.created_at).toLocaleDateString('en-BD')}</strong></div></div>{Array.isArray(trackingResult.events)&&<section className="customer-tracking-timeline" aria-label={bn?"অর্ডারের অগ্রগতি":"Order progress"}><div className="customer-tracking-timeline-head"><b>{bn?"অর্ডারের অগ্রগতি":"ORDER JOURNEY"}</b><span>{trackingResult.events.length} {bn?"টি আপডেট":"UPDATES"}</span></div>{trackingResult.events.length===0?<p className="customer-tracking-no-events">{bn?"এখনো কোনো নতুন শিপমেন্ট আপডেট নেই। অর্ডারের অগ্রগতি এখানে দেখানো হবে।":"No shipment updates yet. New progress updates will appear here."}</p>:<ol className="customer-tracking-event-list">{trackingResult.events.map((event,index)=><li className="customer-tracking-event" key={event.id||index}><span className="customer-tracking-event-dot" aria-hidden="true"/><div className="customer-tracking-event-copy"><b>{trackingStageLabels[event.stage]||event.stage}</b><time dateTime={event.event_at}>{new Date(event.event_at).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short'})}</time>{event.location_label&&<span className="customer-tracking-event-location">{event.location_label}</span>}{event.customer_note&&<p>{event.customer_note}</p>}</div></li>)}</ol>}</section>}<div className="tracking-courier"><div><small>{bn?"কুরিয়ার / ডেলিভারি পার্টনার":"COURIER / DELIVERY PARTNER"}</small><strong>{trackingResult.shipping_provider|| (bn?"এখনো নির্ধারণ করা হয়নি":"Not assigned yet")}</strong></div><div><small>{bn?"ট্র্যাকিং নম্বর":"TRACKING NUMBER"}</small><strong>{trackingResult.tracking_number|| (bn?"পার্সেল পাঠানোর পর এখানে দেখাবে":"Will appear after dispatch")}</strong></div></div><div className="tracking-items">{(trackingResult.items||[]).map((item,index)=><div key={item.product_id||index}><span>{item.name} × {item.quantity}</span><b>{money(item.unit_price*item.quantity)}</b></div>)}</div></div>}<div className="tracking-account-section"><div className="tracking-account-section-head"><span>MY RAIFAORA</span><h3>{bn?"আপনার ব্যক্তিগত অর্ডার হিস্টোরি":"Your private order history"}</h3><p>{bn?"Verification ছাড়াই এই Browser-এর Private Vault-এ অর্ডার ও Tracking Key সংরক্ষিত থাকবে।":"Your orders and recoverable Tracking Keys are kept in a private, passwordless browser vault."}</p></div><React.Suspense fallback={<p role="status">Loading your private order vault…</p>}><CustomerVault supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} vaultToken={vaultToken} onVaultTokenChange={value=>{try{localStorage.setItem('raifaora-private-vault-v1',value);}catch{}setVaultToken(value);}}/></React.Suspense></div><a href="#contact" onClick={()=>setTrackingOpen(false)}>{bn?"সহায়তার জন্য যোগাযোগ করুন":"Contact customer support"}<ArrowRight/></a></section></div>}
    </>,document.body)}
    {createPortal(<nav className="mobile-bottom-nav" aria-label={bn?"মোবাইল নেভিগেশন":"Mobile navigation"}>
      <a className="mobile-bottom-item" href="#top" aria-label={bn?"হোম":"Home"}><Home size={20}/><span>{bn?"হোম":"HOME"}</span></a>
      <button className={mobileMenuOpen?"mobile-bottom-item active":"mobile-bottom-item"} type="button" onClick={()=>{setMobileMenuOpen(true);setMobileSearchOpen(false);}} aria-label={bn?"মেনু খুলুন":"Open menu"} aria-expanded={mobileMenuOpen}><LayoutGrid size={20}/><span>{bn?"মেনু":"MENU"}</span></button>
      <button className="mobile-bottom-item mobile-bottom-cart" type="button" onClick={()=>{setCartOpen(true);setMobileMenuOpen(false);setMobileSearchOpen(false);}} aria-label={(bn?"কার্ট, ":"Cart, ")+count+(bn?"টি পণ্য":" items")}><ShoppingBag size={20}/>{count>0&&<i>{count}</i>}<span>{bn?"কার্ট":"CART"}</span></button>
      <button className={mobileSearchOpen?"mobile-bottom-item active":"mobile-bottom-item"} type="button" onClick={()=>{setSearchOpen(value=>!value);setMobileMenuOpen(false);setMobileSearchOpen(false);setWishlistOpen(false);setCartOpen(false);}} aria-label={bn?"উপরে সার্চ খুলুন":"Open search at top"} aria-expanded={mobileSearchOpen}><Search size={20}/><span>{bn?"খুঁজুন":"SEARCH"}</span></button>
      <button className={trackingOpen?"mobile-bottom-item active":"mobile-bottom-item"} type="button" onClick={()=>{setTrackingOpen(true);setMobileMenuOpen(false);setMobileSearchOpen(false);}} aria-label={bn?"অর্ডার ট্র্যাকিং":"Order tracking"} aria-expanded={trackingOpen}><Truck size={20}/><span>{bn?"ট্র্যাকিং":"TRACK"}</span></button>
    </nav>,document.body)}
    <footer className="premium-footer">
  <div className="footer-main">
    <div className="footer-brand-block">
      <a className="brand footer-logo" href="#" aria-label="RAIFAORA home"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA logo"/><span className="brand-name">RAIFAORA<small>SMART SHOPPING. BETTER LIVING.</small></span></a>
      <p className="footer-brand-copy">{bn?"প্রতিদিনের জীবনকে আরও সুন্দর করতে যত্নে বাছাই করা প্রয়োজনীয় পণ্য।":"Thoughtful essentials for a better everyday. Discover considered finds for every corner of life."}</p>
      <div className="footer-location"><span className="footer-location-dot"></span>{bn?"বাংলাদেশে অবস্থিত":"BASED IN BANGLADESH"} <span>·</span> {bn?"সারা দেশে ডেলিভারি":"NATIONWIDE DELIVERY"}</div>
    </div>
    <div className="footer-link-column">
      <h4>{bn?"ঘুরে দেখুন":"DISCOVER"}</h4>
      <a href="#shop">{bn?"সব পণ্য":"Shop all products"} <ArrowUpRight size={13}/></a>
      <a href="#categories">{bn?"বিভাগসমূহ":"Explore categories"} <ArrowUpRight size={13}/></a>
      <a href="#shop">{bn?"সম্পূর্ণ সংগ্রহ":"Shop the collection"} <ArrowUpRight size={13}/></a>
      <a href="#story">{bn?"আমাদের গল্প":"Our story"} <ArrowUpRight size={13}/></a>
    </div>
    <div className="footer-link-column">
      <h4>{bn?"গ্রাহকসেবা":"CUSTOMER CARE"}</h4>
      <a href="#contact">{bn?"যোগাযোগ ও সহায়তা":"Contact & support"} <ArrowUpRight size={13}/></a>
      <a href="#shop">{bn?"পণ্যের তথ্য":"Product information"} <ArrowUpRight size={13}/></a>
      <a href="#contact">{bn?"বাংলাদেশজুড়ে ডেলিভারি":"Delivery across Bangladesh"} <ArrowUpRight size={13}/></a>
      {sitePages.map(page=><a key={page.slug} href={"/pages/"+page.slug}>{bn&&page.title_bn?page.title_bn:page.title} <ArrowUpRight size={13}/></a>)}
    </div>
    <div className="footer-social-block">
      <span className="footer-kicker">{bn?"RAIFAORA-র সঙ্গে যুক্ত থাকুন":"CONNECT WITH RAIFAORA"}</span>
      <h3>{bn?"আমাদের পথচলায় সঙ্গী হোন।":"Follow our journey."}</h3>
      <p>{bn?"নতুন পণ্য, বাছাই করা সংগ্রহ ও প্রতিদিনের অনুপ্রেরণা আবিষ্কার করুন।":"Discover new arrivals, thoughtful finds and everyday inspiration."}</p>
      <div className="footer-social-links">
        {import.meta.env.VITE_FACEBOOK_URL ? <a href={import.meta.env.VITE_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="RAIFAORA on Facebook"><span className="social-icon social-facebook">f</span><span><b>Facebook</b><small>{bn?"আমাদের পেজ অনুসরণ করুন":"Follow our page"}</small></span><ArrowUpRight size={15}/></a> : <span className="footer-social-soon"><span className="social-icon social-facebook">f</span><span><b>Facebook</b><small>{bn?"শিগগিরই আসছে":"Coming soon"}</small></span></span>}
        {import.meta.env.VITE_INSTAGRAM_URL ? <a href={import.meta.env.VITE_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="RAIFAORA on Instagram"><span className="social-icon social-instagram">◎</span><span><b>Instagram</b><small>{bn?"আমাদের প্রোফাইল অনুসরণ করুন":"Follow our profile"}</small></span><ArrowUpRight size={15}/></a> : <span className="footer-social-soon"><span className="social-icon social-instagram">◎</span><span><b>Instagram</b><small>Coming soon</small></span></span>}
      </div>
    </div>
  </div>
  <div className="footer-bottom">
    <span>© {new Date().getFullYear()} RAIFAORA. ALL RIGHTS RESERVED.</span>
    <span className="footer-made">A BETTER EVERYDAY, THOUGHTFULLY CHOSEN.</span>
    <a href="#" className="footer-back-top">BACK TO TOP ↑</a>
  </div>
</footer>
    {selectedProduct&&createPortal(<div className="shop-overlay product-detail-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedProduct(null);}}><section className="product-detail-panel" role="dialog" aria-modal="true" aria-label="Product details"><div className="panel-head"><div><span className="eyebrow">RAIFAORA PRODUCT EXPERIENCE</span><h2>Product details</h2></div><button className="icon-btn" onClick={()=>setSelectedProduct(null)} aria-label="Close product details"><X/></button></div><div className="product-detail-hero"><div className="detail-gallery"><button type="button" className="detail-image-trigger" onClick={()=>setZoomedImage(photo(selectedGalleryImages[detailImageIndex]||selectedProduct.image,1600))} aria-label={"Zoom image of "+selectedProduct.name}><img src={photo(selectedGalleryImages[detailImageIndex]||selectedProduct.image,1100)} alt={selectedProduct.name}/><span>VIEW FULL IMAGE <ArrowUpRight size={13}/></span></button>{selectedGalleryImages.length>1&&<div className="detail-gallery-thumbnails" aria-label="Product image gallery">{selectedGalleryImages.map((url,index)=><button type="button" key={url} className={detailImageIndex===index?'active':''} onClick={()=>setDetailImageIndex(index)} aria-label={"View product image "+(index+1)}><img src={photo(url,220)} alt={selectedProduct.name+" view "+(index+1)}/></button>)}</div>}</div><div className="product-detail-copy"><span className="product-category">{selectedProduct.category}</span><p className="detail-sku">PRODUCT CODE <b>{selectedProduct.sku||selectedProduct.id}</b></p><h2>{selectedProduct.name}</h2><p>{selectedProduct.description}</p>{Object.entries(selectedProduct.attributes||{}).filter(([key,value])=>String(key||'').trim()&&value!==null&&value!==undefined&&['string','number','boolean'].includes(typeof value)&&String(value).trim()!=='').length>0&&<section className="detail-specifications"><span className="eyebrow">PRODUCT SPECIFICATIONS</span><dl>{Object.entries(selectedProduct.attributes||{}).filter(([key,value])=>String(key||'').trim()&&value!==null&&value!==undefined&&['string','number','boolean'].includes(typeof value)&&String(value).trim()!=='').map(([key,value])=><div key={key}><dt>{String(key).replace(/[_-]+/g,' ')}</dt><dd>{String(value)}</dd></div>)}</dl></section>}<div className="detail-rating">{(reviewSummaries[selectedProduct.id]?.review_count||0)>0&&<><span className="stars">{'★'.repeat(Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}<span className="muted-stars">{'★'.repeat(5-Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}</span></span><b>{Number(reviewSummaries[selectedProduct.id]?.average_rating).toFixed(1)}</b></>}<small>{reviewSummaries[selectedProduct.id]?.review_count||0} verified reviews</small></div><div className="detail-price">{money(selectedProduct.price)}{selectedProduct.old>selectedProduct.price&&<><del>{money(selectedProduct.old)}</del><span className="detail-saving">SAVE {Math.round((1-selectedProduct.price/selectedProduct.old)*100)}%</span></>}</div><div className="detail-availability"><span className={selectedProduct.stock>0?"availability-dot available":"availability-dot"}></span><span>{selectedProduct.stock>0?"In stock · "+selectedProduct.stock+" available":"Currently out of stock"}</span></div><div className="detail-quantity"><span>QUANTITY</span><div><button type="button" aria-label="Decrease quantity" disabled={detailQty<=1} onClick={()=>setDetailQty(q=>Math.max(1,q-1))}><Minus size={15}/></button><b>{detailQty}</b><button type="button" aria-label="Increase quantity" disabled={detailQty>=selectedProduct.stock} onClick={()=>setDetailQty(q=>Math.min(selectedProduct.stock,q+1))}><Plus size={15}/></button></div></div><button className="btn gold detail-add-button" disabled={!selectedProduct.stock} onClick={()=>add(selectedProduct,detailQty)}>ADD TO BAG <Plus size={16}/></button><section ref={orderDeskRef} className="detail-order-card" aria-label="Product ordering options"><div className="detail-order-heading"><span>THE RAIFAORA ORDER DESK</span><b>Make it yours</b><small>Choose your preferred way to order this product.</small></div><div className="product-order-choices">{selectedProduct.stock>0?<><button type="button" className="product-order-buy-now" onClick={()=>buyNow(selectedProduct,detailQty)}>SHOP NOW · BUY NOW <ArrowRight size={15}/></button>{whatsappRaw&&<a className="product-order-whatsapp" href={"https://wa.me/"+whatsappIntl+"?text="+encodeURIComponent("Hello RAIFAORA, I would like to order this product.\nProduct: "+selectedProduct.name+"\nSKU: "+(selectedProduct.sku||selectedProduct.id)+"\nQuantity: "+detailQty+"\nProduct link: "+window.location.origin+window.location.pathname+"?product="+encodeURIComponent(selectedProduct.sku||selectedProduct.id)+"#shop")} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> ORDER VIA WHATSAPP <ArrowUpRight size={15}/></a>}{supportPhoneRaw&&<a className="product-order-call" href={'tel:+'+supportPhoneIntl}><Headphones size={17}/> CALL TO ORDER · {supportPhoneRaw}</a>}</>:<p className="detail-order-disabled">Online, WhatsApp and phone ordering will be available when this product is in stock.</p>}</div></section><div className="detail-service-note"><Truck size={16}/><span>Nationwide delivery across Bangladesh</span><ShieldCheck size={16}/><span>Order details handled securely</span></div></div></div><div className="detail-reviews"><div className="detail-review-heading"><div><span className="eyebrow">REAL CUSTOMER EXPERIENCES</span><h3>Ratings & Reviews</h3></div><div className="detail-rating">{(reviewSummaries[selectedProduct.id]?.review_count||0)>0&&<><span className="stars">{"★".repeat(Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}<span className="muted-stars">{"★".repeat(5-Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}</span></span><b>{Number(reviewSummaries[selectedProduct.id]?.average_rating).toFixed(1)}</b></>}<small>{reviewSummaries[selectedProduct.id]?.review_count||0} verified reviews</small></div></div>{reviewLoading?<p className="social-proof-empty">রিভিউ লোড হচ্ছে...</p>:productReviews.length?productReviews.map(r=><article className="customer-review" key={r.id}><div><b>{r.reviewer_name}</b><span className="verified-label"><ShieldCheck size={12}/> VERIFIED PURCHASE</span></div><div className="stars">{'★'.repeat(r.rating)}<span className="muted-stars">{'★'.repeat(5-r.rating)}</span></div><p>{r.review_text}</p><small>{new Date(r.created_at).toLocaleDateString('en-BD')}</small></article>):<p className="social-proof-empty">এই পণ্যে এখনো কোনো যাচাইকৃত রিভিউ নেই। পণ্যটি কিনে সন্তুষ্ট হলে আপনার অভিজ্ঞতা শেয়ার করতে পারবেন।</p>}{reviewsEnabled?<form className="verified-review-form" onSubmit={async e=>{e.preventDefault();setReviewNotice('');if(!supabaseUrl||!supabaseKey){setReviewNotice('Review service is not configured yet.');return;}setReviewSubmitting(true);try{const res=await fetch(supabaseUrl+'/rest/v1/rpc/submit_raifaora_product_review',{method:'POST',headers:{...supabaseHeaders,'Content-Type':'application/json'},body:JSON.stringify({p_order_code:reviewForm.orderCode,p_phone:reviewForm.phone,p_product_id:selectedProduct.id,p_rating:reviewRating,p_review_text:reviewForm.text})});if(!res.ok)throw new Error((await res.text()).replace(/[{}"]/g,'').slice(0,220));setReviewNotice('ধন্যবাদ! আপনার রিভিউ জমা হয়েছে। যাচাই শেষে প্রকাশ করা হবে।');setReviewForm({orderCode:'',phone:'',text:''});const [rv,sm]=await Promise.all([fetch(supabaseUrl+'/rest/v1/product_reviews?select=id,reviewer_name,rating,review_text,created_at&product_id=eq.'+encodeURIComponent(selectedProduct.id)+'&published=eq.true&order=created_at.desc',{headers:supabaseHeaders}),fetch(supabaseUrl+'/rest/v1/product_review_summary?select=product_id,average_rating,review_count',{headers:supabaseHeaders})]);if(rv.ok)setProductReviews(await rv.json());if(sm.ok){const rows=await sm.json();setReviewSummaries(Object.fromEntries(rows.map(x=>[x.product_id,x])));}}catch(err){setReviewNotice('রিভিউ জমা হয়নি: '+err.message);}finally{setReviewSubmitting(false);}}}><span className="eyebrow">SHARE YOUR EXPERIENCE</span><h3>আপনার কেনাকাটার অভিজ্ঞতা জানান</h3><p>শুধু Delivered/Completed অর্ডারের ক্রেতা Order Reference ও অর্ডারের মোবাইল নম্বর দিয়ে রিভিউ দিতে পারবেন।</p><div className="review-form-grid"><label>Order reference<input required value={reviewForm.orderCode} onChange={e=>setReviewForm(v=>({...v,orderCode:e.target.value}))} placeholder="RAI-XXXXXXXX"/></label><label>Order mobile number<input required inputMode="tel" value={reviewForm.phone} onChange={e=>setReviewForm(v=>({...v,phone:e.target.value}))} placeholder="01XXXXXXXXX"/></label></div><div className="review-star-picker" aria-label="Choose a rating"><span>Your rating</span>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' stars'} className={n<=reviewRating?'selected':''} onClick={()=>setReviewRating(n)}>★</button>)}<b>{reviewRating}/5</b></div><label className="review-text-label">Your review<textarea required minLength={5} maxLength={1200} rows={3} value={reviewForm.text} onChange={e=>setReviewForm(v=>({...v,text:e.target.value}))} placeholder="পণ্যটি কেমন লেগেছে? আপনার সৎ অভিজ্ঞতা লিখুন..."/></label>{reviewNotice&&<p className="form-notice">{reviewNotice}</p>}<button className="btn dark" disabled={reviewSubmitting}>{reviewSubmitting?'SUBMITTING REVIEW...':'SUBMIT VERIFIED REVIEW'}</button></form>:<p className="review-moderation-note">রিভিউ জমা দেওয়ার সুবিধা নিরাপদ moderation ব্যবস্থা চালু হলে সক্রিয় হবে।</p>}</div></section></div>,document.body)}
    {zoomedImage&&createPortal(<div className="image-zoom-overlay" role="dialog" aria-modal="true" aria-label="Product image preview" onMouseDown={e=>{if(e.target===e.currentTarget)setZoomedImage("");}}><button type="button" className="image-zoom-close" onClick={()=>setZoomedImage("")} aria-label="Close image preview"><X/></button><img src={zoomedImage} alt={selectedProduct?.name||"Product preview"}/></div>,document.body)}
    {wishlistOpen&&createPortal(<div className="shop-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setWishlistOpen(false)}}><aside className="cart-panel wishlist-panel" role="dialog" aria-modal="true" aria-label="Wishlist"><div className="panel-head wishlist-panel-head"><div><span className="eyebrow">YOUR SAVED FINDS</span><h2>Wishlist ({wishlist.length})</h2></div><button type="button" className="icon-btn panel-close-btn wishlist-close-btn" onClick={()=>setWishlistOpen(false)} aria-label="Close wishlist"><X/></button></div>{wishlist.length===0?<div className="empty-cart"><Heart size={36}/><h3>Your wishlist is empty</h3><p>Tap the heart on a product to save it here.</p><button className="btn dark" onClick={()=>setWishlistOpen(false)}>CONTINUE SHOPPING</button></div>:<>{catalogueStatus==="loading"&&<div className="wishlist-status" role="status"><span className="wishlist-loader"/><span>আপনার পছন্দের পণ্যগুলো লোড হচ্ছে...</span></div>}{catalogueStatus==="error"&&<div className="wishlist-status wishlist-status-error" role="status">পণ্যের তালিকা এখন লোড করা যাচ্ছে না। সংরক্ষিত পণ্যের তথ্য দেখানো হচ্ছে।</div>}<div className="cart-items">{wishlist.map(id=>{const item=products.find(p=>p.id===id)||wishlistProducts[id];return item?<div className="cart-item wishlist-cart-item" key={id}><img src={photo(item.image)} alt={item.name||"Saved product"}/><div className="cart-item-info"><b>{item.name||"Saved product"}</b><small>{item.price!=null?money(item.price):"Price unavailable"}</small><div className="wishlist-item-actions"><button type="button" disabled={!products.some(p=>p.id===id)} onClick={()=>{const current=products.find(p=>p.id===id)||item;setSelectedProduct(current);setWishlistOpen(false)}}>VIEW</button><button type="button" onClick={()=>toggleWishlist({id})}>REMOVE</button></div>{catalogueStatus==="ready"&&!products.some(p=>p.id===id)&&<small className="wishlist-unavailable">বর্তমানে ক্যাটালগে নেই</small>}</div></div>:<div className="cart-item wishlist-cart-item wishlist-missing-item" key={id}><div className="wishlist-missing-thumb"><Heart size={22}/></div><div className="cart-item-info"><b>Saved product</b><small>Product ID: {id}</small><div className="wishlist-item-actions"><button type="button" onClick={()=>toggleWishlist({id})}>REMOVE</button></div><small className="wishlist-unavailable">পণ্যের বিবরণ পাওয়া যাচ্ছে না</small></div></div>;})}</div></>}</aside></div>,document.body)}
    {cartOpen&&createPortal(<div className="shop-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="cart-panel bag-panel" role="dialog" aria-modal="true" aria-label="Shopping bag"><div className="panel-head bag-panel-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Shopping bag ({count})</h2></div><button type="button" className="icon-btn panel-close-btn bag-close-btn" onClick={()=>setCartOpen(false)} aria-label="Close shopping bag"><X size={21}/></button></div>{cart.length===0?<div className="empty-cart"><ShoppingBag size={36}/><h3>Your bag is waiting</h3><p>Add a few thoughtful finds to get started.</p><button className="btn dark" onClick={()=>setCartOpen(false)}>CONTINUE SHOPPING</button></div>:<><div className="cart-items">{cart.map(item=><div className="cart-item" key={item.id}><img src={photo(item.image,240)} alt={item.name}/><div className="cart-item-info"><b>{item.name}</b><small>{money(item.price)}</small><div className="qty-control"><button onClick={()=>changeQty(item.id,-1)}><Minus size={13}/></button><span>{item.qty}</span><button onClick={()=>changeQty(item.id,1)}><Plus size={13}/></button><button className="remove-item" onClick={()=>remove(item.id)}><Trash2 size={14}/></button></div></div></div>)}</div><div className="cart-summary"><p><span>Subtotal</span><b>{money(subtotal)}</b></p><p><span>Delivery charge</span><b>{money(delivery)}</b></p><p className="grand-total"><span>Total</span><b>{money(subtotal+delivery)}</b></p><button className="btn gold checkout-btn" onClick={()=>{const cartTrigger=document.querySelector('button[aria-label^="Cart,"]');if(cartTrigger instanceof HTMLElement)modalReturnTargetRef.current=cartTrigger;setCartOpen(false);setCheckoutOpen(true)}}>PROCEED TO CHECKOUT <ArrowRight size={16}/></button><small>Delivery charge shown is an initial estimate and may vary by destination.</small></div></>}</aside></div>,document.body)}
    {checkoutOpen&&createPortal(<div className="shop-overlay checkout-overlay"><section className="checkout-panel checkout-panel-compact" role="dialog" aria-modal="true" aria-label="Secure checkout"><div className="panel-head checkout-panel-head"><div><span className="eyebrow">ALMOST THERE</span><h2>Secure checkout</h2></div><button type="button" className="icon-btn checkout-close-btn" onClick={()=>{setCheckoutOpen(false);setCheckoutItems(null)}} aria-label="Close checkout"><X size={21}/></button></div><form onSubmit={submitOrder}><div className="checkout-order-preview"><div className="checkout-preview-heading"><span className="eyebrow">YOUR SELECTION</span><b>{checkoutCart.length} product(s)</b></div>{checkoutCart.map(item=><div className="checkout-preview-item" key={item.id}><img src={photo(item.image,180)} alt={item.name}/><div><b>{item.name}</b><small>Qty {item.qty} · {money(item.price)} each</small></div><strong>{money(item.price*item.qty)}</strong></div>)}</div><div className="checkout-address-heading"><div><span className="eyebrow">DELIVERY DETAILS</span><h3>Where should we deliver?</h3></div><p>Nationwide delivery across Bangladesh</p></div><div className="checkout-grid"><label>Full name<input required minLength="2" maxLength="120" autoComplete="name" value={form.name} onChange={e=>setField('name',e.target.value)} placeholder="Your full name"/></label><label>Mobile number<input required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength="11" pattern="01[3-9][0-9]{8}" value={form.phone} onChange={e=>setField('phone',e.target.value)} placeholder="01XXXXXXXXX"/></label><label>District<input required minLength="2" maxLength="100" autoComplete="address-level1" value={form.district} onChange={e=>setField('district',e.target.value)} placeholder="e.g. Dhaka"/></label><label>Area / Thana<input required minLength="2" maxLength="120" autoComplete="address-level2" value={form.area} onChange={e=>setField('area',e.target.value)} placeholder="Your area or thana"/></label><label className="full-field">Full delivery address<textarea required minLength="5" maxLength="500" autoComplete="street-address" rows="3" value={form.address} onChange={e=>setField('address',e.target.value)} placeholder="House / flat, road, block, village and a nearby landmark"/></label><label className="full-field">Delivery instructions (optional)<textarea maxLength="500" rows="2" value={form.note} onChange={e=>setField('note',e.target.value)} placeholder="Floor, gate instructions or a convenient delivery time"/></label></div><div className="payment-choice checkout-payment-choice"><div className="payment-heading"><div><span className="eyebrow">FLEXIBLE & CONVENIENT</span><h3>Choose how to pay</h3></div><span className="secure-mark"><ShieldCheck size={15}/> SECURE ORDER</span></div><label hidden={paymentSettings.cod!==true} className={payment==='cod'?'payment-option cod-payment-option selected':'payment-option cod-payment-option'}><input type="radio" name="payment" checked={payment==='cod'} onChange={()=>setPayment('cod')}/><span className="payment-option-icon cod-icon"><Truck size={19}/></span><span><b>Cash on Delivery</b><small>Pay when your order arrives</small></span><i className="payment-radio-state"/></label><div className="payment-method-grid" hidden={!['bkash','nagad','rocket','upay'].some(method=>paymentSettings[method]===true)} aria-label="Mobile wallet payment methods"><label hidden={paymentSettings.bkash!==true} className={payment==='bkash'?'payment-method-card selected':'payment-method-card'}><input type="radio" name="payment" checked={payment==='bkash'} onChange={()=>setPayment('bkash')}/><img src="https://raw.githubusercontent.com/mdmubarokhosin/Bd-MFS-Logo/refs/heads/main/logos/png/bkash.png" alt="bKash logo"/><b>bKash</b><small>Manual payment</small><i className="payment-radio-state"/></label><label hidden={paymentSettings.nagad!==true} className={payment==='nagad'?'payment-method-card selected':'payment-method-card'}><input type="radio" name="payment" checked={payment==='nagad'} onChange={()=>setPayment('nagad')}/><img src="https://raw.githubusercontent.com/mdmubarokhosin/Bd-MFS-Logo/refs/heads/main/logos/png/nagad.png" alt="Nagad logo"/><b>Nagad</b><small>Manual payment</small><i className="payment-radio-state"/></label><label hidden={paymentSettings.rocket!==true} className={payment==='rocket'?'payment-method-card selected':'payment-method-card'}><input type="radio" name="payment" checked={payment==='rocket'} onChange={()=>setPayment('rocket')}/><img src="https://raw.githubusercontent.com/mdmubarokhosin/Bd-MFS-Logo/refs/heads/main/logos/png/rocket.png" alt="Rocket logo"/><b>Rocket</b><small>Manual payment</small><i className="payment-radio-state"/></label><label hidden={paymentSettings.upay!==true} className={payment==='upay'?'payment-method-card selected':'payment-method-card'}><input type="radio" name="payment" checked={payment==='upay'} onChange={()=>setPayment('upay')}/><img src="https://raw.githubusercontent.com/mdmubarokhosin/Bd-MFS-Logo/refs/heads/main/logos/png/upay.png" alt="upay logo"/><b>upay</b><small>Manual payment</small><i className="payment-radio-state"/></label><div className="payment-method-card payment-method-disabled" aria-label="Card payment coming soon"><span className="card-brand-logos"><img src="https://cdn.simpleicons.org/visa/1A1F71" alt="Visa"/><img src="https://cdn.simpleicons.org/mastercard/EB001B" alt="Mastercard"/></span><b>Card</b><span className="coming-soon-label">COMING SOON</span></div></div><p hidden={!['bkash','nagad','rocket','upay'].some(method=>paymentSettings[method]===true)} className="payment-caption">Wallet orders require manual verification. Card payments will be enabled after merchant gateway approval. Do not send money until our team confirms the official instructions.</p>{payment!=='cod'&&<div className="payment-notice"><b>{payment==='bkash'?'bKash':payment==='nagad'?'Nagad':payment==='rocket'?'Rocket':'upay'} payment details</b><p>Payment number activation is pending account verification. Please do not send money until the official payment number and instructions are confirmed. You can still submit your order; our team will contact you.</p><label>Sender mobile number<input value={form.senderPhone} onChange={e=>setField('senderPhone',e.target.value)} placeholder="01XXXXXXXXX"/></label><label>Transaction ID<input value={form.transactionId} onChange={e=>setField('transactionId',e.target.value)} placeholder="Enter transaction ID if already paid"/></label></div>}</div><div className="checkout-total"><span>Order total (incl. estimated delivery)</span><b>{money(checkoutSubtotal+checkoutDelivery)}</b></div>{notice&&<p className="form-notice">{notice}</p>}<button className="btn dark checkout-btn" disabled={submitting||!checkoutCart.length}>{submitting?'SUBMITTING...':'PLACE ORDER'} <ArrowRight size={16}/></button><p className="checkout-disclaimer">Your order is submitted securely. Wallet payment instructions will be confirmed by our team; an order confirmation does not mean payment has been verified.</p></form></section></div>,document.body)}{orderResult&&createPortal(<div className="shop-overlay success-overlay"><section className="order-success premium-success" role="dialog" aria-modal="true" aria-label="Order confirmation"><div className="success-emblem"><CheckCircle2 size={34}/></div><span className="eyebrow">RAIFAORA ORDER DESK</span><h2>Thank you for choosing us.</h2><p className="success-lead">Your order has been received. Our team will contact you shortly to confirm the details.</p><div className="success-reference"><span>ORDER REFERENCE</span><b>{orderResult.order_code}</b><small>Keep this reference for your records</small></div><div className="success-status-row"><div><span>ORDER STATUS</span><b><i/> Pending confirmation</b></div><div><span>PAYMENT</span><b>{orderResult.payment_method==='cod'?'Cash on Delivery':(orderResult.payment_sender&&orderResult.payment_transaction_id?'Awaiting verification':'Payment to be arranged')}</b></div></div><div className="success-receipt"><div className="receipt-title"><b>Order summary</b><span>{orderResult.items.length} item(s)</span></div>{orderResult.items.map((item,index)=><div className="receipt-item" key={item.product_id||index}><span>{item.name} <small>× {item.quantity}</small></span><b>{money(item.unit_price*item.quantity)}</b></div>)}<div className="receipt-line"><span>Subtotal</span><b>{money(orderResult.subtotal)}</b></div><div className="receipt-line"><span>Delivery</span><b>{money(orderResult.delivery_charge)}</b></div><div className="receipt-total"><span>Total</span><b>{money(orderResult.total)}</b></div></div><div className="success-tracking-key"><span>YOUR SECURE TRACKING KEY</span><b>{orderResult.tracking_token}</b><button type="button" onClick={async()=>{const ok=await copyCustomerSecret(orderResult.tracking_token);setNotice(ok?'Tracking Key copied.':'Copy failed.');}}><Copy size={14}/> COPY TRACKING KEY</button><small>এই Key নিরাপদে রাখুন। ডেলিভারি সফল হওয়া পর্যন্ত Tracking থেকে আবার দেখতে ও Copy করতে পারবেন।</small></div><div className="success-support"><a className="success-whatsapp" href={'/#track='+orderResult.tracking_token} onClick={e=>{e.preventDefault();const token=orderResult.tracking_token;setOrderResult(null);setTrackingToken(token);setTrackingOpen(true);loadOrderTracking(token);window.history.pushState(window.history.state,'','/#track='+token);}}><ShieldCheck size={17}/> TRACK THIS ORDER <ArrowUpRight size={15}/></a>{supportPhoneRaw&&<a className="success-call" href={'tel:+'+supportPhoneIntl}><Headphones size={17}/> Helpline: {supportPhoneRaw}</a>}{whatsappRaw&&<a className="success-whatsapp" href={"https://wa.me/"+whatsappIntl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp: {whatsappRaw} <ArrowUpRight size={15}/></a>}</div><button className="btn dark success-close" onClick={()=>setOrderResult(null)}>CONTINUE SHOPPING <ArrowRight size={15}/></button><p className="success-footnote"><ShieldCheck size={13}/> Your order details are securely submitted to RAIFAORA.</p></section></div>,document.body)}
    {notice&&!cartOpen&&!checkoutOpen&&!orderResult&&<div className="toast">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
  </div>;
}
export default App;
