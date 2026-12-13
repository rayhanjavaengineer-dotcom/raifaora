import React, { useEffect, useMemo, useRef, useState } from 'react';
import raifaoraMonogram from './assets/raifaora-monogram.svg';
import { Search, ShoppingBag, Menu, X, ArrowRight, ArrowUpRight, Heart, Truck, ShieldCheck, Headphones, MessageCircle, ChevronDown, ChevronLeft, ChevronRight, Plus, Minus, Trash2, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

const categories = [
  {
    "name": "All products",
    "bn": "সব পণ্য",
    "image": ""
  },
  {
    "name": "Kids & Baby",
    "bn": "শিশু ও বেবি",
    "image": "photo-1516627145497-ae6968895b74"
  },
  {
    "name": "Women",
    "bn": "নারী",
    "image": "photo-1539109136881-3be0616acf4b"
  },
  {
    "name": "Men",
    "bn": "পুরুষ",
    "image": "photo-1617137968427-85924c800a22"
  },
  {
    "name": "Kitchen",
    "bn": "কিচেন",
    "image": "photo-1556911220-e15b29be8c8f"
  },
  {
    "name": "Bedroom",
    "bn": "বেডরুম",
    "image": "photo-1616486338812-3dadae4b4ace"
  }
];
const demoProducts = [
  { id:'RAI-BD-001', name:"Baby Cotton Romper Set", category:"Kids & Baby", price:650, old:null, image:"photo-1503919005314-30d93d07d823", tag:"FEATURED", description:"Soft cotton romper set for everyday baby wear. Local supplier and Bangladesh origin to be confirmed.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-002', name:"Baby Nakshi Kantha Quilt", category:"Kids & Baby", price:1450, old:null, image:"photo-1519689680058-324335c77eba", tag:"DEMO", description:"Traditional-inspired baby quilt concept for a locally sourced nursery collection.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-003', name:"Soft Muslin Swaddle Set", category:"Kids & Baby", price:690, old:null, image:"photo-1516627145497-ae6968895b74", tag:"DEMO", description:"Lightweight muslin swaddles; Bangladesh-made supplier to be verified.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-004', name:"Cotton Baby Vest – 3 Pack", category:"Kids & Baby", price:650, old:null, image:"photo-1503454537195-1dcabb73ffb9", tag:"DEMO", description:"Everyday cotton baby vest multipack for the local baby essentials range.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-005', name:"Baby Hooded Bath Towel", category:"Kids & Baby", price:800, old:null, image:"photo-1519238263530-99bdd11df2ea", tag:"FEATURED", description:"Soft hooded towel for bath time; local textile sourcing to be confirmed.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-006', name:"Girls' Cotton Frock", category:"Kids & Baby", price:950, old:null, image:"photo-1516627145497-ae6968895b74", tag:"SPECIAL OFFER", description:"Comfortable cotton frock in a simple everyday silhouette.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-007', name:"Kids' Printed T-Shirt", category:"Kids & Baby", price:450, old:null, image:"photo-1503454537195-1dcabb73ffb9", tag:"DEMO", description:"Printed cotton tee concept for the locally sourced kidswear edit.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-008', name:"Boys' Cotton Pajama Set", category:"Kids & Baby", price:750, old:null, image:"photo-1519238263530-99bdd11df2ea", tag:"DEMO", description:"Breathable two-piece sleepwear set for children.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-009', name:"Baby Bedding Set – 5 Piece", category:"Kids & Baby", price:1380, old:null, image:"photo-1519689680058-324335c77eba", tag:"DEMO", description:"Five-piece nursery bedding set; Bangladesh supplier verification pending.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-010', name:"Wooden Shape Sorter Toy", category:"Kids & Baby", price:1250, old:null, image:"photo-1503454537195-1dcabb73ffb9", tag:"DEMO", description:"Early-learning wooden shape sorter; local workshop origin to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-011', name:"Floral Cotton Three-Piece", category:"Women", price:3250, old:null, image:"photo-1539109136881-3be0616acf4b", tag:"FEATURED", description:"Bangladeshi fashion retail reference: printed and embroidered three-piece styles.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-012', name:"Olive Grey Embroidered Three-Piece", category:"Women", price:5500, old:null, image:"photo-1483985988355-763728e1935b", tag:"DEMO", description:"Premium embroidered three-piece style inspired by local designer collections.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-013', name:"Coral Embroidered Kurti", category:"Women", price:1650, old:null, image:"photo-1551232864-3f0890e580d9", tag:"DEMO", description:"Contemporary kurti concept for a Bangladesh-made womenswear collection.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-014', name:"Classic Cotton Saree", category:"Women", price:2850, old:null, image:"photo-1490481651871-ab68de25d43d", tag:"DEMO", description:"Classic handloom-inspired saree concept; local weaving source to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-015', name:"Jamdani-Inspired Saree", category:"Women", price:4800, old:null, image:"photo-1539109136881-3be0616acf4b", tag:"FEATURED", description:"Premium Jamdani-inspired saree concept from Bangladesh's handloom tradition.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-016', name:"Block-Print Cotton Dupatta", category:"Women", price:850, old:1100, image:"photo-1551232864-3f0890e580d9", tag:"SPECIAL OFFER", description:"Lightweight dupatta concept with locally produced block-print styling.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-017', name:"Everyday Canvas Handbag", category:"Women", price:1250, old:null, image:"photo-1590874103328-eac38a683ce7", tag:"DEMO", description:"Everyday bag concept for a locally sourced accessories collection.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-018', name:"Nakshi Embroidered Clutch", category:"Women", price:1450, old:null, image:"photo-1483985988355-763728e1935b", tag:"DEMO", description:"Embroidered clutch concept featuring Bengali craft-inspired detailing.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-019', name:"Cotton Lounge Set", category:"Women", price:1850, old:null, image:"photo-1490481651871-ab68de25d43d", tag:"DEMO", description:"Comfortable cotton lounge set for everyday wear.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-020', name:"Handcrafted Brass Earrings", category:"Women", price:450, old:null, image:"photo-1535632066927-ab7c9ab60908", tag:"DEMO", description:"Lightweight handcrafted accessory concept; artisan source to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-021', name:"Classic Cotton Panjabi", category:"Men", price:2390, old:null, image:"photo-1617137968427-85924c800a22", tag:"FEATURED", description:"Bangladeshi menswear reference inspired by local cotton Panjabi collections.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-022', name:"White Embroidered Panjabi", category:"Men", price:2955, old:null, image:"photo-1516257984-b1b4d707412e", tag:"DEMO", description:"Traditional embroidered Panjabi style from a Bangladesh retail price reference.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-023', name:"Printed Casual Panjabi", category:"Men", price:2490, old:null, image:"photo-1617137968427-85924c800a22", tag:"DEMO", description:"Printed Panjabi concept based on current local brand catalogue pricing.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-024', name:"Premium Endi Cotton Panjabi", category:"Men", price:4050, old:null, image:"photo-1515886657613-9f3515b0c78f", tag:"FEATURED", description:"Premium Endi cotton Panjabi concept for festive and formal occasions.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-025', name:"Everyday Cotton Shirt", category:"Men", price:1650, old:null, image:"photo-1618354691373-d851c5c3a990", tag:"DEMO", description:"Smart casual cotton shirt concept for the local menswear edit.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-026', name:"Textured Executive Shirt", category:"Men", price:1625, old:2050, image:"photo-1516257984-b1b4d707412e", tag:"SPECIAL OFFER", description:"Textured executive shirt; price reference from a Bangladeshi retail listing.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-027', name:"Essential Cotton T-Shirt", category:"Men", price:650, old:null, image:"photo-1618354691373-d851c5c3a990", tag:"DEMO", description:"Everyday cotton tee concept for locally sourced basics.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-028', name:"Classic Polo Shirt", category:"Men", price:890, old:null, image:"photo-1515886657613-9f3515b0c78f", tag:"DEMO", description:"Classic polo concept for the Bangladesh-made menswear range.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-029', name:"Cotton Pajama", category:"Men", price:750, old:null, image:"photo-1617137968427-85924c800a22", tag:"DEMO", description:"Comfortable cotton pajama for daily wear.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-030', name:"Leather Wallet", category:"Men", price:1250, old:null, image:"photo-1516257984-b1b4d707412e", tag:"DEMO", description:"Minimal wallet concept; local leather workshop and origin to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-031', name:"RFL Italiano 28-Piece Melamine Dinner Set", category:"Kitchen", price:2490, old:null, image:"photo-1603199506016-b9a594b593c0", tag:"FEATURED", description:"RFL Italiano melamine dinnerware; manufacturer listing identifies Bangladesh as country of origin.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-032', name:"RFL Italiano 44-Piece Dinner Set", category:"Kitchen", price:3890, old:null, image:"photo-1556911220-e15b29be8c8f", tag:"DEMO", description:"Large-family melamine dinner set from a Bangladesh-origin manufacturer range.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-033', name:"Premium Ceramic Table Set", category:"Kitchen", price:2890, old:null, image:"photo-1495521821757-a1efb6729352", tag:"FEATURED", description:"Premium ceramic tableware concept; exact local manufacturer to be confirmed.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-034', name:"Everyday Tea Cup & Mug Set", category:"Kitchen", price:950, old:null, image:"photo-1556912172-45b7abe8b7e1", tag:"DEMO", description:"Everyday tableware concept for a locally sourced kitchen collection.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-035', name:"Kiam 7-Piece Cookware Set", category:"Kitchen", price:3900, old:null, image:"photo-1556911220-bff31c812dba", tag:"DEMO", description:"Kiam cookware reference range in Bangladesh; verify model and current price before launch.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-036', name:"Food-Grade Storage Container Set", category:"Kitchen", price:790, old:990, image:"photo-1556911220-e15b29be8c8f", tag:"SPECIAL OFFER", description:"Kitchen storage set concept; local manufacturer and food-grade certification to be verified.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-037', name:"RFL Melamine Serving Bowl Set", category:"Kitchen", price:650, old:null, image:"photo-1603199506016-b9a594b593c0", tag:"DEMO", description:"Melamine serving bowl concept from local householdware category.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-038', name:"Spice Jar & Rack Set", category:"Kitchen", price:1250, old:null, image:"photo-1556912172-45b7abe8b7e1", tag:"DEMO", description:"Countertop spice organisation set for the modern Bangladeshi kitchen.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-039', name:"Bamboo Serving Tray", category:"Kitchen", price:850, old:null, image:"photo-1610701596007-11502861dcfa", tag:"DEMO", description:"Bamboo serving tray concept; local artisan and material source to be verified.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-040', name:"Non-Stick Fry Pan", category:"Kitchen", price:1450, old:null, image:"photo-1556911220-bff31c812dba", tag:"DEMO", description:"Everyday cookware concept; Bangladesh-market model and manufacturer to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-041', name:"Hometex Pure Cotton Bedsheet", category:"Bedroom", price:2890, old:null, image:"photo-1616486338812-3dadae4b4ace", tag:"FEATURED", description:"Hometex Bangladesh cotton bedding reference; current design and price to be reconfirmed.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-042', name:"ORTHA Luxury Twill Bedsheet", category:"Bedroom", price:1299, old:null, image:"photo-1618221195710-dd6b41faaea6", tag:"DEMO", description:"ORTHA local home-textile retail reference for king-size twill bedsheets.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-043', name:"Premium Cotton Comforter", category:"Bedroom", price:3190, old:null, image:"photo-1615874694520-474822394e73", tag:"FEATURED", description:"Premium comforter price reference from a Bangladesh home-textile retailer.", stock:0, featured:true, bestSeller:false },
  { id:'RAI-BD-044', name:"Matching Pillow Cover Pair", category:"Bedroom", price:720, old:900, image:"photo-1617104678098-de229db51175", tag:"SPECIAL OFFER", description:"Cotton pillow-cover pair concept based on local home-textile listings.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-045', name:"Soft Microfiber Pillow", category:"Bedroom", price:900, old:null, image:"photo-1616594039964-ae9021a400a0", tag:"DEMO", description:"Microfiber pillow price reference from a Bangladesh home-textile retailer.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-046', name:"Decorative Cushion Cover", category:"Bedroom", price:750, old:null, image:"photo-1618221195710-dd6b41faaea6", tag:"DEMO", description:"Decorative cushion cover concept for a coordinated bedroom look.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-047', name:"Premium Bedroom Curtain", category:"Bedroom", price:650, old:null, image:"photo-1616486338812-3dadae4b4ace", tag:"DEMO", description:"Local curtain range reference; exact fabric and size to be confirmed.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-048', name:"Cotton Quilt / Comforter Set", category:"Bedroom", price:3449, old:null, image:"photo-1615874694520-474822394e73", tag:"DEMO", description:"Five-piece comforter set price reference from a Bangladesh retailer.", stock:0, featured:false, bestSeller:true },
  { id:'RAI-BD-049', name:"King Size Mosquito Net", category:"Bedroom", price:1999, old:null, image:"photo-1616594039964-ae9021a400a0", tag:"DEMO", description:"King-size mosquito-net combo reference from a Bangladesh bedding retailer.", stock:0, featured:false, bestSeller:false },
  { id:'RAI-BD-050', name:"Soft Bath Sheet Towel", category:"Bedroom", price:1350, old:null, image:"photo-1617104678098-de229db51175", tag:"DEMO", description:"Bath-sheet price reference from Hometex Bangladesh.", stock:0, featured:false, bestSeller:false }
];
const heroSlides = [
  { image: "https://mcprod.aarong.com/media/catalog/product/0/3/0380000204981.jpg", alt: "Aarong yellow cotton baby dress set", kicker: "KIDS & BABY • AARONG", title: "Little moments.|Made more special.", bnTitle: "শিশুর ছোট্ট দিন,|হোক আরও রঙিন।", description: "A cheerful cotton dress set from a Bangladeshi children’s collection.", bnDescription: "বাংলাদেশি শিশুদের পোশাকের সংগ্রহ থেকে আরামদায়ক ও রঙিন একটি আয়োজন।", label: "EXPLORE KIDS COLLECTION" },
  { image: "https://mcprod.aarong.com/media/catalog/product/0/3/0380000207180.jpg", alt: "Aarong newborn boys floral Panjabi pajama set", kicker: "KIDS & BABY • AARONG", title: "Tradition for|the little ones.", bnTitle: "ছোট্ট সোনার|ঐতিহ্যের সাজ।", description: "A printed Panjabi pajama set from Aarong’s newborn collection.", bnDescription: "আড়ংয়ের নবজাতক পোশাকের সংগ্রহ থেকে ঐতিহ্যবাহী পাঞ্জাবি-পায়জামা সেট।", label: "SHOP BABY ESSENTIALS" },
  { image: "https://mcprod.aarong.com/media/catalog/product/0/4/0430000122316_1.jpg", alt: "Aarong blue embroidered women’s three-piece outfit", kicker: "WOMEN • AARONG", title: "Elegance in|every detail.", bnTitle: "প্রতিটি নকশায়|নারীর আভিজাত্য।", description: "A blue embroidered ensemble celebrating Bangladeshi textile design.", bnDescription: "বাংলাদেশি বস্ত্রশিল্পের নকশায় সাজানো নীল রঙের নান্দনিক পোশাক।", label: "DISCOVER WOMEN’S EDIT" },
  { image: "https://mcprod.aarong.com/media/catalog/product/0/5/0550000173494.jpg", alt: "Aarong teal Jamdani saree", kicker: "WOMEN • JAMDANI", title: "A heritage woven|to be treasured.", bnTitle: "ঐতিহ্যের বুননে|চিরন্তন সৌন্দর্য।", description: "A Jamdani saree from a celebrated Bangladeshi handloom tradition.", bnDescription: "বাংলাদেশের ঐতিহ্যবাহী জামদানি বুননের অনন্য শাড়ি।", label: "EXPLORE JAMDANI" },
  { image: "https://mcprod.aarong.com/media/catalog/product/0/0/0040000105603.jpg", alt: "Aarong green patterned men’s Panjabi", kicker: "MEN • AARONG", title: "Rooted in culture.|Styled for today.", bnTitle: "শেকড়ে ঐতিহ্য,|সাজে আধুনিকতা।", description: "A patterned men’s Panjabi from a Bangladeshi fashion collection.", bnDescription: "বাংলাদেশি ফ্যাশন কালেকশনের নকশাদার পুরুষদের পাঞ্জাবি।", label: "SHOP MEN’S COLLECTION" },
  { image: "https://mcprod.aarong.com/media/catalog/product/0/0/0020000108342.jpg", alt: "Aarong orange festive men’s Panjabi", kicker: "MEN • FESTIVE COLLECTION", title: "Celebrate in|Bangladeshi style.", bnTitle: "উৎসবের সাজে|বাংলার ছোঁয়া।", description: "A festive Panjabi inspired by the colours and craft of Bangladesh.", bnDescription: "বাংলার রং ও নকশায় অনুপ্রাণিত উৎসবের পাঞ্জাবি।", label: "EXPLORE FESTIVE WEAR" },
  { image: "https://rflbd.com/Application/storage/app/public/relativeContentPath/products/75345a647be7b26dde034d574449e54dMarigold.jpg", alt: "RFL Italiano Marigold melamine dinner set", kicker: "KITCHEN • ITALIANO BY RFL", title: "Gather beautifully.|Dine every day.", bnTitle: "খাবার টেবিলে|সৌন্দর্যের আয়োজন।", description: "An elegant Italiano melamine dinner set from Bangladesh’s RFL Group.", bnDescription: "বাংলাদেশের RFL Group-এর Italiano মেলামাইন ডিনার সেট—প্রতিদিনের টেবিলে আভিজাত্য।", label: "SHOP KITCHEN COLLECTION" },
  { image: "https://rokbucket.rokomari.io/ProductNew20190903/260X372/Italiano_Couple_Set_12_pcs_Lilac-Winner-caa4d-300342.jpeg", alt: "Italiano lilac floral 12-piece melamine tableware set", kicker: "KITCHEN • ITALIANO", title: "Everyday dining,|beautifully set.", bnTitle: "প্রতিদিনের খাবারে|রঙিন পরিবেশ।", description: "A floral Italiano tableware set produced by Bangladesh’s RFL Group.", bnDescription: "বাংলাদেশের RFL Group-এর ফুলেল নকশার Italiano টেবিলওয়্যার সেট।", label: "DISCOVER TABLEWARE" },
  { image: "https://www.hometexltd.com/public/uploads/all/N7aAq55gpj5UXvnaUg8X5RIBulbUpDjuNK4JR2HD.webp", alt: "Home Tex Bangladesh blue floral bedsheet set", kicker: "BEDROOM • HOME TEX BANGLADESH", title: "A softer space.|A better rest.", bnTitle: "আরামদায়ক ঘর,|প্রশান্তির ঘুম।", description: "A floral bedsheet set from a Bangladeshi home-textile collection.", bnDescription: "বাংলাদেশি হোম-টেক্সটাইল সংগ্রহের ফুলেল নকশার বেডশিট সেট।", label: "STYLE YOUR BEDROOM" },
  { image: "https://www.hometexltd.com/public/uploads/all/kethlXezzjddMfaVdYNKpzlxhfhZFBABhb8e6MuN.jpg", alt: "Home Tex Bangladesh Night Jasmine comforter", kicker: "BEDROOM • HOME TEX BANGLADESH", title: "Comfort made|beautiful.", bnTitle: "আরামের ছোঁয়ায়|সুন্দর শয়নকক্ষ।", description: "A floral comforter from Home Tex Bangladesh’s bedroom collection.", bnDescription: "Home Tex Bangladesh-এর বেডরুম কালেকশনের আরামদায়ক ফুলেল কমফোর্টার।", label: "EXPLORE BEDDING" }
];
const photo = (id,w=900) => id && id.startsWith('http') ? id : id && id.startsWith('photo-') && !id.includes(' ') ? 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=85' : 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w='+w+'&q=85';
const money = n => '৳'+Number(n||0).toLocaleString('en-BD');
const readCart = () => { try { return JSON.parse(localStorage.getItem('raifaora-cart')||'[]'); } catch { return []; } };
const readWishlist = () => { try { const value=JSON.parse(localStorage.getItem('raifaora-wishlist')||'[]'); return Array.isArray(value)?value.filter(id=>typeof id==='string'):[]; } catch { return []; } };

function App() {
  const [menuOpen,setMenuOpen]=useState(false), [searchOpen,setSearchOpen]=useState(false), [query,setQuery]=useState('');
  const [wishlistOpen,setWishlistOpen]=useState(false), [wishlist,setWishlist]=useState(readWishlist);
  const [lang,setLang]=useState('EN'), [category,setCategory]=useState('All products'), [sort,setSort]=useState('featured');
  const [cart,setCart]=useState(readCart), [cartOpen,setCartOpen]=useState(false), [checkoutOpen,setCheckoutOpen]=useState(false);
  const [products,setProducts]=useState([]);
  const [catalogueStatus,setCatalogueStatus]=useState('loading');
  const [payment,setPayment]=useState('cod'), [notice,setNotice]=useState(''), [submitting,setSubmitting]=useState(false);
  const [form,setForm]=useState({name:'',phone:'',district:'',area:'',address:'',note:'',senderPhone:'',transactionId:''});
  const [orderResult,setOrderResult]=useState(null);
  const orderAttemptRef=useRef(null);
  const submitLockRef=useRef(false);
  const [heroIndex,setHeroIndex]=useState(0);
  const [selectedProduct,setSelectedProduct]=useState(null);
  const [detailQty,setDetailQty]=useState(1);
  const [zoomedImage,setZoomedImage]=useState('');
  const [reviewSummaries,setReviewSummaries]=useState({});
  const [salesSummaries,setSalesSummaries]=useState({});
  const [productReviews,setProductReviews]=useState([]);
  const [reviewLoading,setReviewLoading]=useState(false);
  const [reviewSubmitting,setReviewSubmitting]=useState(false);
  const [reviewNotice,setReviewNotice]=useState('');
  const [reviewRating,setReviewRating]=useState(5);
  const [reviewForm,setReviewForm]=useState({orderCode:'',phone:'',text:''});
  const overlayHistoryRef=useRef(false);
  useEffect(()=>{
    const hasOverlay=Boolean(checkoutOpen||orderResult||selectedProduct||cartOpen||wishlistOpen||searchOpen||menuOpen);
    const closeTopOverlay=()=>{
      if(!overlayHistoryRef.current)return;
      overlayHistoryRef.current=false;
      if(checkoutOpen){setCheckoutOpen(false);return;}
      if(orderResult){setOrderResult(null);return;}
      if(selectedProduct){setSelectedProduct(null);return;}
      if(cartOpen){setCartOpen(false);return;}
      if(wishlistOpen){setWishlistOpen(false);return;}
      if(searchOpen){setSearchOpen(false);return;}
      if(menuOpen){setMenuOpen(false);}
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
  },[checkoutOpen,orderResult,selectedProduct,cartOpen,wishlistOpen,searchOpen,menuOpen]);
  const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
  const reviewsEnabled=import.meta.env.VITE_REVIEWS_ENABLED==='true';
  const demoCatalogEnabled=import.meta.env.VITE_DEMO_CATALOG_ENABLED==='true';
  const supabaseHeaders={apikey:supabaseKey,Authorization:'Bearer '+supabaseKey};
  useEffect(()=>{
    let active=true;
    if(!supabaseUrl||!supabaseKey){setCatalogueStatus('error');return ()=>{active=false;};}
    fetch(supabaseUrl+'/rest/v1/products?select=id,sku,name,category,price,old_price,image,description,stock,active&active=eq.true&order=created_at.asc',{headers:supabaseHeaders})
      .then(response=>{if(!response.ok)throw new Error('Catalogue request failed');return response.json();})
      .then(rows=>{
        if(!active)return;
        if(!Array.isArray(rows))throw new Error('Catalogue response was invalid');
        // Only publish the five approved storefront departments. Legacy catalogue
        // rows remain in the database for historic orders until they are reviewed.
        const approvedCategories=new Set(categories.filter(item=>item.name!=='All products').map(item=>item.name));
        const mapped=rows.filter(row=>approvedCategories.has(row.category)&&(demoCatalogEnabled||!demoProducts.some(item=>item.id===row.id))).map(row=>{
          const demo=demoCatalogEnabled?(demoProducts.find(item=>item.id===row.id)||{}):{};
          return {...demo,id:row.id,sku:row.sku||row.id,name:row.name,category:row.category,price:Number(row.price),old:row.old_price==null?null:Number(row.old_price),image:row.image||demo.image||'',description:row.description||'',stock:Math.max(0,Number(row.stock)||0),active:row.active===true};
        });
        setProducts(mapped);
        setCatalogueStatus('ready');
        setCart(current=>current.flatMap(item=>{
          const fresh=mapped.find(product=>product.id===item.id);
          if(!fresh||fresh.stock<1)return [];
          return [{...fresh,qty:Math.min(Math.max(1,Number(item.qty)||1),fresh.stock)}];
        }));
      })
      .catch(error=>{if(!active)return;console.error('RAIFAORA catalogue unavailable; storefront is fail-closed.',error);setProducts([]);setCatalogueStatus('error');});
    return ()=>{active=false;};
  },[]);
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
  useEffect(()=>{setDetailQty(1);},[selectedProduct]);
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
  useEffect(()=>{
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer=setInterval(()=>setHeroIndex(index=>(index+1)%heroSlides.length),5600);
    return ()=>clearInterval(timer);
  },[]);
  const filtered=useMemo(()=>{
    let list=products.filter(p=>(category==='All products'||p.category===category)&& (p.name+' '+p.category).toLowerCase().includes(query.toLowerCase()));
    if(sort==='price-low') list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==='price-high') list=[...list].sort((a,b)=>b.price-a.price);
    if(sort==='name') list=[...list].sort((a,b)=>a.name.localeCompare(b.name));
    return list;
  },[query,category,sort]);
  const count=cart.reduce((n,x)=>n+x.qty,0), subtotal=cart.reduce((n,x)=>n+x.price*x.qty,0), delivery=cart.length?80:0;
  const add=(p,requestedQty=1)=>{if(!p.stock){setNotice('এই পণ্যটি এখন অর্ডারের জন্য উপলভ্য নয়।');return;}const quantity=Math.max(1,Math.min(Number(requestedQty)||1,p.stock));setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+quantity,p.stock)}:x):[...old,{...p,qty:quantity}]});setNotice(p.name+' added to your bag');setCartOpen(true);};
  const changeQty=(id,delta)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:Math.max(1,Math.min(x.stock,x.qty+delta))}:x));
  const toggleWishlist=(product)=>setWishlist(old=>{const exists=old.includes(product.id);setNotice(exists?'Wishlist থেকে পণ্যটি সরানো হয়েছে।':'Wishlist-এ পণ্যটি সংরক্ষিত হয়েছে।');return exists?old.filter(id=>id!==product.id):[...old,product.id];});
  const remove=(id)=>setCart(old=>old.filter(x=>x.id!==id));
  const setField=(key,value)=>setForm(old=>({...old,[key]:value}));
  const submitOrder=async(e)=>{
    e.preventDefault();setNotice('');
    if(submitLockRef.current||!cart.length)return;
    if(catalogueStatus!=='ready'){setNotice('পণ্যের তালিকা যাচাই করা যাচ্ছে না। নিরাপত্তার জন্য অর্ডার সাময়িকভাবে বন্ধ আছে; কিছুক্ষণ পর আবার চেষ্টা করুন।');return;}
    if(!/^01[3-9]\d{8}$/.test(form.phone.replace(/\s/g,''))){setNotice('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন।');return;}
    const sender=form.senderPhone.replace(/\s/g,'');
    const transactionId=form.transactionId.trim();
    if(payment==='cod'&&(sender||transactionId)){setNotice('Cash on Delivery-এর ক্ষেত্রে Sender Number বা Transaction ID দেওয়ার প্রয়োজন নেই।');return;}
    if(payment!=='cod'&&((sender&&!transactionId)||(!sender&&transactionId))){setNotice('পেমেন্টের Sender Number ও Transaction ID—দুটিই দিন, অথবা পেমেন্ট এখনো না করলে দুটিই খালি রাখুন।');return;}
    if(payment!=='cod'&&sender&&!/^01[3-9]\d{8}$/.test(sender)){setNotice('সঠিক ১১ সংখ্যার বাংলাদেশি Sender Number দিন।');return;}
    if(transactionId&&!/^[A-Za-z0-9._-]{4,100}$/.test(transactionId)){setNotice('Transaction ID ৪–১০০ অক্ষরের বৈধ ফরম্যাটে দিন।');return;}
    const order={customer_name:form.name,phone:form.phone,district:form.district,area:form.area,address:form.address,note:form.note,payment_method:payment,payment_sender:sender,payment_transaction_id:transactionId,items:cart.map(({id,qty})=>({product_id:id,quantity:qty}))};
    const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
    if(!url||!key){setNotice('অর্ডার গ্রহণ এখনো চালু হয়নি। Backend সংযোগের জন্য Supabase সেটআপ প্রয়োজন। আপনার কার্ট সংরক্ষিত আছে।');return;}
    if(!globalThis.crypto?.randomUUID||!globalThis.crypto?.subtle?.digest){setNotice('এই Browser-এ নিরাপদ Order Request ID তৈরি করা যাচ্ছে না। আধুনিক Browser ব্যবহার করুন।');return;}
    submitLockRef.current=true;
    setSubmitting(true);
    try{
      const payloadText=JSON.stringify(order);
      const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(payloadText));
      const fingerprint=Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,'0')).join('');
      let savedAttempt=orderAttemptRef.current;
      if(!savedAttempt){
        try{savedAttempt=JSON.parse(sessionStorage.getItem('raifaora-order-attempt')||'null');}catch{savedAttempt=null;}
      }
      const attempt=savedAttempt?.fingerprint===fingerprint
        ?savedAttempt
        :{key:globalThis.crypto.randomUUID(),fingerprint};
      orderAttemptRef.current=attempt;
      try{sessionStorage.setItem('raifaora-order-attempt',JSON.stringify(attempt));}catch{/* In-memory idempotency remains active if session storage is unavailable. */}
      const response=await fetch(url.replace(/\/$/,'')+'/rest/v1/rpc/submit_raifaora_order',{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+key},body:JSON.stringify({p_order:order,p_idempotency_key:attempt.key})});
      if(!response.ok)throw new Error(await response.text());
      const receipt=await response.json();
      if(!receipt?.order_code||!Array.isArray(receipt.items))throw new Error('The order receipt could not be confirmed. Please contact support before retrying.');
      orderAttemptRef.current=null;
      try{sessionStorage.removeItem('raifaora-order-attempt');}catch{/* Ignore unavailable session storage. */}
      setOrderResult(receipt);setCart([]);setCheckoutOpen(false);setCartOpen(false);setForm({name:'',phone:'',district:'',area:'',address:'',note:'',senderPhone:'',transactionId:''});
    }catch(err){console.error('RAIFAORA order submission failed:',err);const detail=String(err?.message||'Network request failed').replace(/\s+/g,' ').slice(0,220);setNotice('অর্ডার ব্যর্থ: '+detail+' একই তথ্য রেখে আবার চেষ্টা করলে duplicate order তৈরি হবে না।');}
    finally{submitLockRef.current=false;setSubmitting(false);}
  };
  const renderProductCard=(p)=><article className="product-card" key={p.id}><div className="product-image"><img src={photo(p.image,700)} alt={p.name}/>{p.tag&&<span className="tag">{p.tag}</span>}<button className="quick-add" onClick={()=>add(p)} disabled={!p.stock}><span>{p.stock?"ADD TO BAG":"DEMO ONLY"}</span>{p.stock?<Plus size={17}/>:null}</button><button className={wishlist.includes(p.id)?'wish active':'wish'} type="button" aria-label={wishlist.includes(p.id)?'Remove from wishlist':'Add to wishlist'} aria-pressed={wishlist.includes(p.id)} onClick={()=>toggleWishlist(p)}><Heart size={17} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button><button className="product-view-hint" type="button" onClick={()=>setSelectedProduct(p)}>VIEW DETAILS</button></div><div className="product-info"><div><span className="product-category">{p.category}</span><h3>{p.name}</h3><div className="product-card-rating">{reviewSummaries[p.id]?.review_count?<><span className="stars">★★★★★</span><b>{reviewSummaries[p.id].average_rating}</b><small>({reviewSummaries[p.id].review_count})</small></>:<small>Be the first to review</small>}</div><p className="product-desc">{p.description}</p></div><div className="price">{money(p.price)}{p.old&&<del>{money(p.old)}</del>}</div></div></article>;
  const bn=lang==='বাং';
  return <div className={bn?'site lang-bn':'site'}>
    <div className="announcement" aria-label="RAIFAORA brand promise"><span className="announcement-en">THOUGHTFULLY CHOSEN. JOYFULLY YOURS.</span><i aria-hidden="true"></i><span className="announcement-bn">যত্নে বেছে নেওয়া, আপনার আনন্দের জন্য।</span></div>
    <header className="header premium-header">
      <button className="icon-btn mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
      <a className="brand" href="#" aria-label="RAIFAORA home"><span className="brand-emblem"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA R monogram"/><span className="brand-emblem-glint" aria-hidden="true"></span></span><span className="brand-name">RAIFAORA<small>SMART SHOPPING. BETTER LIVING.</small></span></a>
      <nav className={menuOpen?'nav open':'nav'} aria-label="Main navigation"><a href="#shop" onClick={()=>setMenuOpen(false)}>Shop <ChevronDown size={13}/></a><a href="#categories" onClick={()=>setMenuOpen(false)}>Categories</a><a href="#story" onClick={()=>setMenuOpen(false)}>Our Story</a><a href="#contact" onClick={()=>setMenuOpen(false)}>Contact</a></nav>
      <div className="actions"><button className="icon-btn language" onClick={()=>setLang(bn?'EN':'বাং')} aria-label="Change language">{bn?'বাং':'EN'}</button><button className="icon-btn search-action" onClick={()=>setSearchOpen(!searchOpen)} aria-label="Search"><Search/></button><button className="icon-btn wishlist-action" onClick={()=>setWishlistOpen(true)} aria-label={'Wishlist, '+wishlist.length+' saved products'}><Heart/>{wishlist.length>0&&<i>{wishlist.length}</i>}</button><button className="icon-btn bag" onClick={()=>setCartOpen(true)} aria-label={'Shopping bag, '+count+' items'}><ShoppingBag/>{count>0&&<i>{count}</i>}</button></div>
    </header>
    {searchOpen&&<div className="searchbar"><Search size={18}/><input autoFocus placeholder="Search products..." value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>{setSearchOpen(false);setQuery('')}}><X size={18}/></button></div>}
    <main>
      <section className="hero hero-editorial" aria-label="RAIFAORA featured collections">
        <div className="hero-visual" aria-hidden="true">{heroSlides.map((slide,index)=><img key={slide.image} className={index===heroIndex?'hero-img active':'hero-img'} src={photo(slide.image,2200)} alt=""/>)}</div>
        <div className="hero-shade"></div>
        <div className="hero-content">
          <span className="eyebrow light hero-kicker">{bn?'রাইফাওরা • প্রতিদিনের সুন্দর':'RAIFAORA • '+heroSlides[heroIndex].kicker}</span>
          <h1 key={heroIndex}>{(bn?heroSlides[heroIndex].bnTitle:heroSlides[heroIndex].title).split('|')[0]}<br/><em>{(bn?heroSlides[heroIndex].bnTitle:heroSlides[heroIndex].title).split('|')[1]}</em></h1>
          <p key={'desc-'+heroIndex}>{bn?heroSlides[heroIndex].bnDescription:heroSlides[heroIndex].description}</p>
          <div className="hero-buttons"><a className="btn gold" href="#shop">{bn?'কালেকশন দেখুন':heroSlides[heroIndex].label} <ArrowUpRight size={16}/></a><a className="text-link light-link" href="#story">{bn?'আমাদের গল্প':'Discover RAIFAORA'} <ArrowRight size={15}/></a></div>
        </div>
        <div className="hero-bottomline"><span>{String(heroIndex+1).padStart(2,'0')} — {String(heroSlides.length).padStart(2,'0')}</span><div className="hero-progress">{heroSlides.map((slide,index)=><button key={slide.image} aria-label={'Show slide '+(index+1)} className={index===heroIndex?'active':''} onClick={()=>setHeroIndex(index)}><i/></button>)}</div><span>BANGLADESH PRODUCT EDIT</span></div>
        <div className="hero-arrows"><button aria-label="Previous slide" onClick={()=>setHeroIndex(index=>(index-1+heroSlides.length)%heroSlides.length)}><ChevronLeft/></button><button aria-label="Next slide" onClick={()=>setHeroIndex(index=>(index+1)%heroSlides.length)}><ChevronRight/></button></div>
      </section>

      <section className="section curated-section" id="featured"><div className="section-head"><div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>{bn?<>নির্বাচিত <em>পণ্য</em></>:<>Featured <em>Products</em></>}</h2><p>Our considered picks from Bangladesh's everyday essentials.</p></div><a className="text-link" href="#shop">SHOP ALL <ArrowUpRight size={15}/></a></div><div className="product-grid curated-grid">{products.filter(p=>p.featured).slice(0,5).map(p=>renderProductCard(p))}</div></section>

      <section className="promise"><div><Truck/><span><b>Nationwide Delivery</b><small>Across Bangladesh</small></span></div><div><ShieldCheck/><span><b>Secure Order Details</b><small>Customer-first service</small></span></div><div><Heart/><span><b>Made for Living</b><small>Everyday essentials</small></span></div><div><Headphones/><span><b>Here to Help</b><small>Friendly support</small></span></div></section>

      <section className="section categories" id="categories"><div className="section-head"><div><span className="eyebrow">SHOP THE RAIFAORA EDIT</span><h2>{bn?<>পছন্দের <em>বিভাগ</em></>:<>Shop by <em>Categories</em></>}</h2><p>Five thoughtful worlds. One beautiful shopping destination.</p></div><a className="text-link" href="#shop">VIEW ALL PRODUCTS <ArrowUpRight size={15}/></a></div><div className="category-grid category-grid-five">{categories.slice(1).map((c,i)=><a className="category-card" href="#shop" key={c.name} onClick={()=>setCategory(c.name)}><img src={photo(c.image,900)} alt={c.name}/><div className="category-overlay"><span>0{i+1} / COLLECTION</span><h3>{c.name}</h3><p>{c.bn}</p><b>EXPLORE <ArrowUpRight size={15}/></b></div></a>)}</div></section>

      <section className="section curated-section bestseller-section"><div className="section-head"><div><span className="eyebrow">LOVED BY SHOPPERS</span><h2>{bn?<>জনপ্রিয় <em>পণ্য</em></>:<>Best <em>Sellers</em></>}</h2><p>Customer favourites across our five collections.</p></div><a className="text-link" href="#shop">DISCOVER MORE <ArrowUpRight size={15}/></a></div><div className="product-grid curated-grid">{products.filter(p=>(salesSummaries[p.id]?.units_sold||0)>0).sort((x,y)=>(salesSummaries[y.id]?.units_sold||0)-(salesSummaries[x.id]?.units_sold||0)).slice(0,5).map(p=>renderProductCard(p))}</div>{!products.some(p=>(salesSummaries[p.id]?.units_sold||0)>0)&&<p className="social-proof-empty">প্রকৃত ডেলিভারি সম্পন্ন অর্ডার থেকে বিক্রির তথ্য যুক্ত হলে এখানে সর্বাধিক বিক্রিত পণ্য দেখা যাবে।</p>}</section>

      <section className="section curated-section top-rated-section"><div className="section-head"><div><span className="eyebrow">CUSTOMER LOVE</span><h2>{bn?<>সর্বোচ্চ <em>রেটিং</em></>:<>Top <em>Rated</em> Products</>}</h2><p>Real ratings from verified RAIFAORA customers.</p></div><span className="offer-mark">1–5 STAR REVIEWS</span></div><div className="product-grid curated-grid">{products.filter(p=>(reviewSummaries[p.id]?.review_count||0)>0).sort((x,y)=>(Number(reviewSummaries[y.id]?.average_rating)||0)-(Number(reviewSummaries[x.id]?.average_rating)||0)).slice(0,5).map(p=>renderProductCard(p))}</div>{!products.some(p=>(reviewSummaries[p.id]?.review_count||0)>0)&&<p className="social-proof-empty">যাচাইকৃত ক্রেতাদের রিভিউ জমা হলে সর্বোচ্চ রেটিং পাওয়া পণ্য এখানে দেখা যাবে।</p>}</section>

      <section className="section offers-section"><div className="section-head"><div><span className="eyebrow">A LITTLE SOMETHING EXTRA</span><h2>{bn?<>বিশেষ <em>অফার</em></>:<>Special <em>Offers</em></>}</h2><p>Selected demo offers. Final selling prices will be confirmed before launch.</p></div><span className="offer-mark">LIMITED EDITION</span></div><div className="product-grid curated-grid">{products.filter(p=>p.old).slice(0,5).map(p=>renderProductCard(p))}</div></section>

      <section className="section collection-section"><div className="section-head"><div><span className="eyebrow">CURATED LIVING</span><h2>{bn?<>প্রিমিয়াম <em>কালেকশন</em></>:<>Premium Product <em>Collections</em></>}</h2><p>Explore thoughtfully grouped collections for every part of life.</p></div></div><div className="collection-grid">{categories.slice(1).map((c,i)=><a className="collection-card" href="#shop" key={c.name} onClick={()=>setCategory(c.name)}><img src={photo(c.image,1000)} alt={c.name}/><div><span>RAIFAORA COLLECTION 0{i+1}</span><h3>{c.name}</h3><b>EXPLORE COLLECTION <ArrowUpRight size={15}/></b></div></a>)}</div></section>

      <section className="section products" id="shop"><div className="section-head"><div><span className="eyebrow">THE COMPLETE RAIFAORA EDIT</span><h2>{bn?<>বাংলাদেশি <em>পণ্যের সংগ্রহ</em></>:<>Shop the <em>Collection.</em></>}</h2><p>50 demo products across Kids, Women, Men, Kitchen and Bedroom.</p></div><span className="product-count">{filtered.length} PRODUCTS</span></div>
        <div className="catalog-tools"><div className="category-pills">{categories.map(c=><button className={category===c.name?'active':''} key={c.name} onClick={()=>setCategory(c.name)}>{bn?c.bn:c.name}</button>)}</div><label className="sort-control"><SlidersHorizontal size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label></div>
         {demoCatalogEnabled&&<p className="catalog-demo-note">STAGING DEMO CATALOGUE — Sample listings are for internal testing only. Confirm supplier, origin, product specifications, image rights, prices and stock before public launch. Demo products must remain inactive in Production.</p>}
         {catalogueStatus==='loading'&&<p className="catalogue-state" role="status">পণ্যের তালিকা লোড হচ্ছে...</p>}{catalogueStatus==='error'&&<p className="catalogue-state catalogue-error" role="alert">পণ্যের তালিকা এখন পাওয়া যাচ্ছে না। নিরাপত্তার জন্য কোনো Demo Product দেখানো বা অর্ডার নেওয়া হচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।</p>}{catalogueStatus==='ready'&&<>{query&&<p className="results">Showing matches for “{query}”</p>}<div className="product-grid">{filtered.map(p=>renderProductCard(p))}</div>{filtered.length===0&&<p className="empty">No products found. Try another search.</p>}</>}</section>

      <section className="story" id="story"><div className="story-image"><img src={photo('photo-1616486338812-3dadae4b4ace',1100)} alt="Curated home interior"/><div className="round-stamp">LIVE WELL<br/>EVERY DAY<br/>RAIFAORA</div></div><div className="story-copy"><span className="eyebrow">A THOUGHTFUL WAY TO SHOP</span><h2>{bn?<>ছোট ছোট ভালো জিনিস<br/>প্রতিদিনকে করে <em>আরও সুন্দর।</em></>:<>Good things make<br/>everyday <em>better.</em></>}</h2><p>We believe the things you bring into your home should earn their place. RAIFAORA is a growing collection of considered essentials — chosen to bring ease, warmth and a little delight to everyday life.</p><p className="bangla">আপনার প্রতিদিনের জীবনকে আরও সুন্দর ও সহজ করে তুলতেই আমাদের এই আয়োজন।</p><a className="btn dark" href="#categories">GET TO KNOW US <ArrowUpRight size={16}/></a></div></section>

      <section className="newsletter" id="contact"><div><span className="eyebrow light">LET’S STAY CONNECTED</span><h2>Something good is <em>on its way.</em></h2><p>For product enquiries and order support, reach us directly.</p></div><div className="contact-actions support-cards"><a className="support-card support-call" href="tel:+8801848607704"><span className="support-icon"><Headphones size={20}/></span><span><small>CUSTOMER HELPLINE</small><b>01848-607704</b><em>Call for order assistance</em></span><ArrowUpRight size={17}/></a><a className="support-card support-whatsapp" href="https://wa.me/8801744719959" target="_blank" rel="noreferrer"><span className="support-icon"><MessageCircle size={20}/></span><span><small>OFFICIAL WHATSAPP</small><b>01744-719959</b><em>Chat with our support team</em></span><ArrowUpRight size={17}/></a></div></section>
    </main>
    <footer className="premium-footer">
  <div className="footer-trust-strip">
    <div><span className="footer-trust-icon"><Truck size={19}/></span><span><b>Nationwide delivery</b><small>Across Bangladesh</small></span></div>
    <div><span className="footer-trust-icon"><Headphones size={19}/></span><span><b>Here to help</b><small>Customer support</small></span></div>
    <div><span className="footer-trust-icon"><ShieldCheck size={19}/></span><span><b>Thoughtful shopping</b><small>Clear product information</small></span></div>
  </div>
  <div className="footer-main">
    <div className="footer-brand-block">
      <a className="brand footer-logo" href="#" aria-label="RAIFAORA home"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA logo"/><span className="brand-name">RAIFAORA<small>SMART SHOPPING. BETTER LIVING.</small></span></a>
      <p className="footer-brand-copy">Thoughtful essentials for a better everyday. Discover considered finds for every corner of life.</p>
      <div className="footer-location"><span className="footer-location-dot"></span> DHAKA, BANGLADESH <span>·</span> NATIONWIDE DELIVERY</div>
      <a className="footer-whatsapp-cta" href="https://wa.me/8801744719959" target="_blank" rel="noreferrer"><MessageCircle size={17}/> CHAT WITH US <ArrowUpRight size={15}/></a>
    </div>
    <div className="footer-link-column">
      <h4>DISCOVER</h4>
      <a href="#shop">Shop all products <ArrowUpRight size={13}/></a>
      <a href="#categories">Explore categories <ArrowUpRight size={13}/></a>
      <a href="#featured">Featured collection <ArrowUpRight size={13}/></a>
      <a href="#story">Our story <ArrowUpRight size={13}/></a>
    </div>
    <div className="footer-link-column">
      <h4>CUSTOMER CARE</h4>
      <a href="tel:+8801848607704">Call customer helpline <ArrowUpRight size={13}/></a>
      <a href="https://wa.me/8801744719959" target="_blank" rel="noreferrer">WhatsApp support <ArrowUpRight size={13}/></a>
      <a href="#shop">Product information <ArrowUpRight size={13}/></a>
      <a href="#contact">Delivery across Bangladesh <ArrowUpRight size={13}/></a>
    </div>
    <div className="footer-contact-card">
      <span className="footer-kicker">WE ARE JUST A MESSAGE AWAY</span>
      <h3>Need a little help?</h3>
      <p>Our support team is ready to help with your shopping questions.</p>
      <a className="footer-phone" href="tel:+8801848607704"><span>CALL OUR HELPLINE</span><b>01848-607704</b><ArrowUpRight size={16}/></a>
      <a className="footer-wa-line" href="https://wa.me/8801744719959" target="_blank" rel="noreferrer">WhatsApp · 01744-719959</a>
    </div>
    <div className="footer-social-block">
      <span className="footer-kicker">CONNECT WITH RAIFAORA</span>
      <h3>Follow our journey.</h3>
      <p>Discover new arrivals, thoughtful finds and everyday inspiration.</p>
      <div className="footer-social-links">
        {import.meta.env.VITE_FACEBOOK_URL ? <a href={import.meta.env.VITE_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="RAIFAORA on Facebook"><span className="social-icon social-facebook">f</span><span><b>Facebook</b><small>Follow our page</small></span><ArrowUpRight size={15}/></a> : <span className="footer-social-soon"><span className="social-icon social-facebook">f</span><span><b>Facebook</b><small>Coming soon</small></span></span>}
        {import.meta.env.VITE_INSTAGRAM_URL ? <a href={import.meta.env.VITE_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="RAIFAORA on Instagram"><span className="social-icon social-instagram">◎</span><span><b>Instagram</b><small>Follow our profile</small></span><ArrowUpRight size={15}/></a> : <span className="footer-social-soon"><span className="social-icon social-instagram">◎</span><span><b>Instagram</b><small>Coming soon</small></span></span>}
      </div>
    </div>
  </div>
  <div className="footer-bottom">
    <span>© {new Date().getFullYear()} RAIFAORA. ALL RIGHTS RESERVED.</span>
    <span className="footer-made">A BETTER EVERYDAY, THOUGHTFULLY CHOSEN.</span>
    <a href="#" className="footer-back-top">BACK TO TOP ↑</a>
  </div>
</footer>
    {selectedProduct&&<div className="shop-overlay product-detail-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedProduct(null);}}><section className="product-detail-panel"><div className="panel-head"><div><span className="eyebrow">RAIFAORA PRODUCT EXPERIENCE</span><h2>Product details</h2></div><button className="icon-btn" onClick={()=>setSelectedProduct(null)} aria-label="Close product details"><X/></button></div><div className="product-detail-hero"><button type="button" className="detail-image-trigger" onClick={()=>setZoomedImage(photo(selectedProduct.image,1600))} aria-label={"Zoom image of "+selectedProduct.name}><img src={photo(selectedProduct.image,1100)} alt={selectedProduct.name}/><span>VIEW FULL IMAGE <ArrowUpRight size={13}/></span></button><div className="product-detail-copy"><span className="product-category">{selectedProduct.category}</span><p className="detail-sku">PRODUCT CODE <b>{selectedProduct.sku||selectedProduct.id}</b></p><h2>{selectedProduct.name}</h2><p>{selectedProduct.description}</p><div className="detail-rating">{(reviewSummaries[selectedProduct.id]?.review_count||0)>0&&<><span className="stars">{'★'.repeat(Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}<span className="muted-stars">{'★'.repeat(5-Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}</span></span><b>{Number(reviewSummaries[selectedProduct.id]?.average_rating).toFixed(1)}</b></>}<small>{reviewSummaries[selectedProduct.id]?.review_count||0} verified reviews</small></div><div className="detail-price">{money(selectedProduct.price)}{selectedProduct.old>selectedProduct.price&&<><del>{money(selectedProduct.old)}</del><span className="detail-saving">SAVE {Math.round((1-selectedProduct.price/selectedProduct.old)*100)}%</span></>}</div><div className="detail-availability"><span className={selectedProduct.stock>0?"availability-dot available":"availability-dot"}></span><span>{selectedProduct.stock>0?"In stock · "+selectedProduct.stock+" available":demoCatalogEnabled?"STAGING DEMO · NOT FOR SALE":"Currently out of stock"}</span></div><div className="detail-quantity"><span>QUANTITY</span><div><button type="button" aria-label="Decrease quantity" disabled={detailQty<=1} onClick={()=>setDetailQty(q=>Math.max(1,q-1))}><Minus size={15}/></button><b>{detailQty}</b><button type="button" aria-label="Increase quantity" disabled={detailQty>=selectedProduct.stock} onClick={()=>setDetailQty(q=>Math.min(selectedProduct.stock,q+1))}><Plus size={15}/></button></div></div><button className="btn gold detail-add-button" disabled={!selectedProduct.stock} onClick={()=>add(selectedProduct,detailQty)}>ADD TO BAG <Plus size={16}/></button><div className="product-order-choices">{selectedProduct.stock>0?<><a className="product-order-whatsapp" href={"https://wa.me/8801744719959?text="+encodeURIComponent("Hello RAIFAORA, I would like to order this product.\nProduct: "+selectedProduct.name+"\nSKU: "+(selectedProduct.sku||selectedProduct.id)+"\nQuantity: "+detailQty+"\nProduct link: "+window.location.origin+window.location.pathname+"?product="+encodeURIComponent(selectedProduct.sku||selectedProduct.id)+"#shop")} target="_blank" rel="noreferrer"><MessageCircle size={17}/> ORDER VIA WHATSAPP <ArrowUpRight size={15}/></a><a className="product-order-call" href="tel:+8801848607704"><Headphones size={17}/> CALL TO ORDER · 01848-607704</a></>:<p className="detail-order-disabled">Online, WhatsApp and phone ordering will be available when this product is in stock.</p>}</div><div className="detail-service-note"><Truck size={16}/><span>Nationwide delivery across Bangladesh</span><ShieldCheck size={16}/><span>Order details handled securely</span></div></div></div><div className="detail-reviews"><div className="detail-review-heading"><div><span className="eyebrow">REAL CUSTOMER EXPERIENCES</span><h3>Ratings & Reviews</h3></div><div className="detail-rating">{(reviewSummaries[selectedProduct.id]?.review_count||0)>0&&<><span className="stars">{"★".repeat(Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}<span className="muted-stars">{"★".repeat(5-Math.round(Number(reviewSummaries[selectedProduct.id]?.average_rating)||0))}</span></span><b>{Number(reviewSummaries[selectedProduct.id]?.average_rating).toFixed(1)}</b></>}<small>{reviewSummaries[selectedProduct.id]?.review_count||0} verified reviews</small></div></div>{reviewLoading?<p className="social-proof-empty">রিভিউ লোড হচ্ছে...</p>:productReviews.length?productReviews.map(r=><article className="customer-review" key={r.id}><div><b>{r.reviewer_name}</b><span className="verified-label"><ShieldCheck size={12}/> VERIFIED PURCHASE</span></div><div className="stars">{'★'.repeat(r.rating)}<span className="muted-stars">{'★'.repeat(5-r.rating)}</span></div><p>{r.review_text}</p><small>{new Date(r.created_at).toLocaleDateString('en-BD')}</small></article>):<p className="social-proof-empty">এই পণ্যে এখনো কোনো যাচাইকৃত রিভিউ নেই। পণ্যটি কিনে সন্তুষ্ট হলে আপনার অভিজ্ঞতা শেয়ার করতে পারবেন।</p>}{reviewsEnabled?<form className="verified-review-form" onSubmit={async e=>{e.preventDefault();setReviewNotice('');if(!supabaseUrl||!supabaseKey){setReviewNotice('Review service is not configured yet.');return;}setReviewSubmitting(true);try{const res=await fetch(supabaseUrl+'/rest/v1/rpc/submit_raifaora_product_review',{method:'POST',headers:{...supabaseHeaders,'Content-Type':'application/json'},body:JSON.stringify({p_order_code:reviewForm.orderCode,p_phone:reviewForm.phone,p_product_id:selectedProduct.id,p_rating:reviewRating,p_review_text:reviewForm.text})});if(!res.ok)throw new Error((await res.text()).replace(/[{}"]/g,'').slice(0,220));setReviewNotice('ধন্যবাদ! আপনার রিভিউ জমা হয়েছে। যাচাই শেষে প্রকাশ করা হবে।');setReviewForm({orderCode:'',phone:'',text:''});const [rv,sm]=await Promise.all([fetch(supabaseUrl+'/rest/v1/product_reviews?select=id,reviewer_name,rating,review_text,created_at&product_id=eq.'+encodeURIComponent(selectedProduct.id)+'&published=eq.true&order=created_at.desc',{headers:supabaseHeaders}),fetch(supabaseUrl+'/rest/v1/product_review_summary?select=product_id,average_rating,review_count',{headers:supabaseHeaders})]);if(rv.ok)setProductReviews(await rv.json());if(sm.ok){const rows=await sm.json();setReviewSummaries(Object.fromEntries(rows.map(x=>[x.product_id,x])));}}catch(err){setReviewNotice('রিভিউ জমা হয়নি: '+err.message);}finally{setReviewSubmitting(false);}}}><span className="eyebrow">SHARE YOUR EXPERIENCE</span><h3>আপনার কেনাকাটার অভিজ্ঞতা জানান</h3><p>শুধু Delivered/Completed অর্ডারের ক্রেতা Order Reference ও অর্ডারের মোবাইল নম্বর দিয়ে রিভিউ দিতে পারবেন।</p><div className="review-form-grid"><label>Order reference<input required value={reviewForm.orderCode} onChange={e=>setReviewForm(v=>({...v,orderCode:e.target.value}))} placeholder="RAI-XXXXXXXX"/></label><label>Order mobile number<input required inputMode="tel" value={reviewForm.phone} onChange={e=>setReviewForm(v=>({...v,phone:e.target.value}))} placeholder="01XXXXXXXXX"/></label></div><div className="review-star-picker" aria-label="Choose a rating"><span>Your rating</span>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' stars'} className={n<=reviewRating?'selected':''} onClick={()=>setReviewRating(n)}>★</button>)}<b>{reviewRating}/5</b></div><label className="review-text-label">Your review<textarea required minLength={5} maxLength={1200} rows={3} value={reviewForm.text} onChange={e=>setReviewForm(v=>({...v,text:e.target.value}))} placeholder="পণ্যটি কেমন লেগেছে? আপনার সৎ অভিজ্ঞতা লিখুন..."/></label>{reviewNotice&&<p className="form-notice">{reviewNotice}</p>}<button className="btn dark" disabled={reviewSubmitting}>{reviewSubmitting?'SUBMITTING REVIEW...':'SUBMIT VERIFIED REVIEW'}</button></form>:<p className="review-moderation-note">রিভিউ জমা দেওয়ার সুবিধা নিরাপদ moderation ব্যবস্থা চালু হলে সক্রিয় হবে।</p>}</div></section></div>}
    {zoomedImage&&<div className="image-zoom-overlay" role="dialog" aria-modal="true" aria-label="Product image preview" onMouseDown={e=>{if(e.target===e.currentTarget)setZoomedImage("");}}><button type="button" className="image-zoom-close" onClick={()=>setZoomedImage("")} aria-label="Close image preview"><X/></button><img src={zoomedImage} alt={selectedProduct?.name||"Product preview"}/></div>}
    {wishlistOpen&&<div className="shop-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setWishlistOpen(false)}}><aside className="cart-panel wishlist-panel"><div className="panel-head"><div><span className="eyebrow">YOUR SAVED FINDS</span><h2>Wishlist ({wishlist.length})</h2></div><button className="icon-btn" onClick={()=>setWishlistOpen(false)} aria-label="Close wishlist"><X/></button></div>{wishlist.length===0?<div className="empty-cart"><Heart size={36}/><h3>Your wishlist is empty</h3><p>Tap the heart on a product to save it here.</p><button className="btn dark" onClick={()=>setWishlistOpen(false)}>CONTINUE SHOPPING</button></div>:<div className="cart-items">{wishlist.map(id=>products.find(p=>p.id===id)).filter(Boolean).map(item=><div className="cart-item" key={item.id}><img src={photo(item.image,240)} alt={item.name}/><div className="cart-item-info"><b>{item.name}</b><small>{money(item.price)}</small><div className="wishlist-item-actions"><button type="button" onClick={()=>{setSelectedProduct(item);setWishlistOpen(false)}}>VIEW</button><button type="button" onClick={()=>toggleWishlist(item)}>REMOVE</button></div></div></div>)}</div>}</aside></div>}
    {cartOpen&&<div className="shop-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="cart-panel"><div className="panel-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Shopping bag ({count})</h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>{cart.length===0?<div className="empty-cart"><ShoppingBag size={36}/><h3>Your bag is waiting</h3><p>Add a few thoughtful finds to get started.</p><button className="btn dark" onClick={()=>setCartOpen(false)}>CONTINUE SHOPPING</button></div>:<><div className="cart-items">{cart.map(item=><div className="cart-item" key={item.id}><img src={photo(item.image,240)} alt={item.name}/><div className="cart-item-info"><b>{item.name}</b><small>{money(item.price)}</small><div className="qty-control"><button onClick={()=>changeQty(item.id,-1)}><Minus size={13}/></button><span>{item.qty}</span><button onClick={()=>changeQty(item.id,1)}><Plus size={13}/></button><button className="remove-item" onClick={()=>remove(item.id)}><Trash2 size={14}/></button></div></div></div>)}</div><div className="cart-summary"><p><span>Subtotal</span><b>{money(subtotal)}</b></p><p><span>Delivery charge</span><b>{money(delivery)}</b></p><p className="grand-total"><span>Total</span><b>{money(subtotal+delivery)}</b></p><button className="btn gold checkout-btn" onClick={()=>{setCartOpen(false);setCheckoutOpen(true)}}>PROCEED TO CHECKOUT <ArrowRight size={16}/></button><small>Delivery charge shown is an initial estimate and may vary by destination.</small></div></>}</aside></div>}
    {checkoutOpen&&<div className="shop-overlay checkout-overlay"><section className="checkout-panel"><div className="panel-head"><div><span className="eyebrow">ALMOST THERE</span><h2>Secure checkout</h2></div><button className="icon-btn" onClick={()=>setCheckoutOpen(false)}><X/></button></div><form onSubmit={submitOrder}><div className="checkout-order-preview"><div className="checkout-preview-heading"><span className="eyebrow">YOUR SELECTION</span><b>{cart.length} product(s)</b></div>{cart.map(item=><div className="checkout-preview-item" key={item.id}><img src={photo(item.image,180)} alt={item.name}/><div><b>{item.name}</b><small>Qty {item.qty} · {money(item.price)} each</small></div><strong>{money(item.price*item.qty)}</strong></div>)}</div><div className="checkout-grid"><label>Full name<input required value={form.name} onChange={e=>setField('name',e.target.value)} placeholder="Your name"/></label><label>Mobile number<input required inputMode="tel" value={form.phone} onChange={e=>setField('phone',e.target.value)} placeholder="01XXXXXXXXX"/></label><label>District<input required value={form.district} onChange={e=>setField('district',e.target.value)} placeholder="e.g. Dhaka"/></label><label>Area / Thana<input required value={form.area} onChange={e=>setField('area',e.target.value)} placeholder="Area or thana"/></label><label className="full-field">Full delivery address<textarea required rows="2" value={form.address} onChange={e=>setField('address',e.target.value)} placeholder="House, road, area and landmark"/></label><label className="full-field">Order note (optional)<textarea rows="2" value={form.note} onChange={e=>setField('note',e.target.value)} placeholder="Any delivery instructions?"/></label></div><div className="payment-choice"><div className="payment-heading"><div><span className="eyebrow">FLEXIBLE & CONVENIENT</span><h3>Choose how to pay</h3></div><span className="secure-mark"><ShieldCheck size={15}/> SECURE ORDER</span></div><div className="payment-brand-strip" aria-label="Payment channels planned"><span className="pay-brand bkash">bKash</span><span className="pay-brand nagad">Nagad</span><span className="pay-brand rocket">ROCKET</span><span className="pay-brand upay">upay</span><span className="pay-brand bank">BANK</span><span className="pay-brand visa">VISA</span><span className="pay-brand mastercard"><i></i>mastercard</span></div><p className="payment-caption">More payment choices are being prepared. Available methods are shown below; card and additional wallet checkout will activate after merchant gateway approval.</p><label className={payment==='cod'?'payment-option selected':''}><input type="radio" name="payment" checked={payment==='cod'} onChange={()=>setPayment('cod')}/><span className="payment-option-icon cod-icon"><Truck size={19}/></span><span><b>Cash on Delivery</b><small>Pay when your order arrives</small></span><i className="payment-radio-state"/></label><label className={payment==='bkash'?'payment-option selected':''}><input type="radio" name="payment" checked={payment==='bkash'} onChange={()=>setPayment('bkash')}/><span className="payment-option-icon bkash-icon">bK</span><span><b>bKash</b><small>Manual payment details — verification required</small></span><i className="payment-radio-state"/></label><label className={payment==='nagad'?'payment-option selected':''}><input type="radio" name="payment" checked={payment==='nagad'} onChange={()=>setPayment('nagad')}/><span className="payment-option-icon nagad-icon">N</span><span><b>Nagad</b><small>Manual payment details — verification required</small></span><i className="payment-radio-state"/></label><label className={payment==='rocket'?'payment-option selected':'payment-option'}><input type="radio" name="payment" checked={payment==='rocket'} onChange={()=>setPayment('rocket')}/><span className="payment-option-icon rocket-icon">R</span><span><b>Rocket</b><small>Manual payment details — confirmation required</small></span><i className="payment-radio-state"/></label><label className={payment==='upay'?'payment-option selected':'payment-option'}><input type="radio" name="payment" checked={payment==='upay'} onChange={()=>setPayment('upay')}/><span className="payment-option-icon upay-icon">u</span><span><b>upay</b><small>Manual payment details — confirmation required</small></span><i className="payment-radio-state"/></label>{payment!=='cod'&&<div className="payment-notice"><b>{payment==='bkash'?'bKash':payment==='nagad'?'Nagad':payment==='rocket'?'Rocket':'upay'} payment details</b><p>Payment number activation is pending account verification. Please do not send money until the official payment number and instructions are confirmed. You can still submit your order; our team will contact you.</p><label>Sender mobile number<input value={form.senderPhone} onChange={e=>setField('senderPhone',e.target.value)} placeholder="01XXXXXXXXX"/></label><label>Transaction ID<input value={form.transactionId} onChange={e=>setField('transactionId',e.target.value)} placeholder="Enter transaction ID if already paid"/></label></div>}</div><div className="checkout-total"><span>Order total (incl. estimated delivery)</span><b>{money(subtotal+delivery)}</b></div>{notice&&<p className="form-notice">{notice}</p>}<button className="btn dark checkout-btn" disabled={submitting||!cart.length}>{submitting?'SUBMITTING...':'PLACE ORDER'} <ArrowRight size={16}/></button><p className="checkout-disclaimer">Your order is submitted securely. Wallet payment instructions will be confirmed by our team; an order confirmation does not mean payment has been verified.</p></form></section></div>}
    {orderResult&&<div className="shop-overlay success-overlay"><section className="order-success premium-success"><div className="success-emblem"><CheckCircle2 size={34}/></div><span className="eyebrow">RAIFAORA ORDER DESK</span><h2>Thank you for choosing us.</h2><p className="success-lead">Your order has been received. Our team will contact you shortly to confirm the details.</p><div className="success-reference"><span>ORDER REFERENCE</span><b>{orderResult.order_code}</b><small>Keep this reference for your records</small></div><div className="success-status-row"><div><span>ORDER STATUS</span><b><i/> Pending confirmation</b></div><div><span>PAYMENT</span><b>{orderResult.payment_method==='cod'?'Cash on Delivery':(orderResult.payment_sender&&orderResult.payment_transaction_id?'Awaiting verification':'Payment to be arranged')}</b></div></div><div className="success-receipt"><div className="receipt-title"><b>Order summary</b><span>{orderResult.items.length} item(s)</span></div>{orderResult.items.map((item,index)=><div className="receipt-item" key={item.product_id||index}><span>{item.name} <small>× {item.quantity}</small></span><b>{money(item.unit_price*item.quantity)}</b></div>)}<div className="receipt-line"><span>Subtotal</span><b>{money(orderResult.subtotal)}</b></div><div className="receipt-line"><span>Delivery</span><b>{money(orderResult.delivery_charge)}</b></div><div className="receipt-total"><span>Total</span><b>{money(orderResult.total)}</b></div></div><div className="success-support"><a className="success-whatsapp" href="https://wa.me/8801744719959" target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp: 01744-719959 <ArrowUpRight size={15}/></a><a className="success-call" href="tel:+8801848607704"><Headphones size={17}/> Helpline: 01848-607704</a></div><button className="btn dark success-close" onClick={()=>setOrderResult(null)}>CONTINUE SHOPPING <ArrowRight size={15}/></button><p className="success-footnote"><ShieldCheck size={13}/> Your order details are securely submitted to RAIFAORA.</p></section></div>}
    {notice&&!cartOpen&&!checkoutOpen&&!orderResult&&<div className="toast">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
  </div>;
}
export default App;
