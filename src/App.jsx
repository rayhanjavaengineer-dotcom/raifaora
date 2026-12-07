import React, { useMemo, useState } from 'react';
import raifaoraMonogram from './assets/raifaora-monogram.svg';
import { Search, ShoppingBag, Menu, X, ArrowRight, ArrowUpRight, Heart, Truck, ShieldCheck, Headphones, Mail, ChevronDown } from 'lucide-react';

const categories = [
  { name: 'Home & Living', bn: 'ঘর সাজানোর অনুষঙ্গ', image: 'photo-1600210492486-724fe5c67fb0' },
  { name: 'Kitchen Essentials', bn: 'রান্নাঘরের প্রয়োজনীয় পণ্য', image: 'photo-1556911220-e15b29be8c8f' },
  { name: 'Everyday Lifestyle', bn: 'প্রতিদিনের জীবনযাপন', image: 'photo-1490481651871-ab68de25d43d' },
];
const products = [
  { name: 'Minimal Ceramic Table Set', category: 'Home & Living', price: 1890, old: 2290, image: 'photo-1603199506016-b9a594b593c0', tag: 'BESTSELLER' },
  { name: 'Modern Kitchen Organizer', category: 'Kitchen Essentials', price: 790, old: 990, image: 'photo-1556911220-bff31c812dba', tag: 'JUST IN' },
  { name: 'Everyday Carry Tote', category: 'Everyday Lifestyle', price: 650, old: null, image: 'photo-1590874103328-eac38a683ce7', tag: '' },
  { name: 'Soft Touch Home Lamp', category: 'Home & Living', price: 1450, old: 1690, image: 'photo-1507473885765-e6ed057f782c', tag: 'POPULAR' },
];
const photo = (id, w=900) => id.includes(' ') ? 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w='+w+'&q=85' : 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=85';
const money = n => '৳' + n.toLocaleString('en-BD');

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState('EN');
  const filtered = useMemo(() => products.filter(p => p.name.toLowerCase().includes(query.toLowerCase())), [query]);

  return <div className={lang === "বাং" ? "site lang-bn" : "site"}>
    <div className="announcement">A LITTLE JOY, DELIVERED TO YOUR DOOR <span>✦</span> ঢাকাসহ সারা দেশে ডেলিভারি</div>
    <header className="header">
      <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
      <a className="brand" href="#"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA logo"/><span className="brand-name">RAIFAORA<small>SMART SHOPPING. BETTER LIVING.</small></span></a>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        <a href="#shop" onClick={() => setMenuOpen(false)}>Shop <ChevronDown size={13}/></a><a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a><a href="#story" onClick={() => setMenuOpen(false)}>Our Story</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
      </nav>
      <div className="actions"><button className="icon-btn language" onClick={() => setLang(lang === 'EN' ? 'বাং' : 'EN')}>{lang}</button><button className="icon-btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search/></button><button className="icon-btn bag" aria-label="Shopping bag — coming soon" title="Shopping features are coming soon"><ShoppingBag/></button></div>
    </header>
    {searchOpen && <div className="searchbar"><Search size={18}/><input autoFocus placeholder="Search products..." value={query} onChange={e => setQuery(e.target.value)}/><button onClick={() => {setSearchOpen(false);setQuery('')}}><X size={18}/></button></div>}
    <main>
      <section className="hero">
        <img className="hero-img" src={photo('photo-1600210492486-724fe5c67fb0',1800)} alt="Warm, thoughtfully styled modern living room"/>
        <div className="hero-shade"></div>
        <div className="hero-content"><span className="eyebrow light">{lang === "বাং" ? "প্রতিদিনের জীবনকে সুন্দর করে তোলার আয়োজন" : "THE ART OF EVERYDAY LIVING"}</span><h1>{lang === "বাং" ? <>জীবন হোক আরও<br/><em>সুন্দর ও স্বাচ্ছন্দ্যময়।</em></> : <>Make room for<br/><em>better living.</em></>}</h1><p>Thoughtful finds for your home, kitchen and the little moments that make life beautiful.</p><div className="hero-buttons"><a className="btn gold" href="#shop">EXPLORE COLLECTION <ArrowUpRight size={16}/></a><a className="text-link light-link" href="#story">Discover our story <ArrowRight size={15}/></a></div></div>
        <div className="hero-note"><span>01 / 03</span><span className="note-line"></span><span>CURATED FOR YOU</span></div>
      </section>
      <section className="promise"><div><Truck/><span><b>Nationwide Delivery</b><small>Across Bangladesh</small></span></div><div><ShieldCheck/><span><b>Quality First</b><small>Thoughtfully selected</small></span></div><div><Heart/><span><b>Made for Living</b><small>Everyday essentials</small></span></div><div><Headphones/><span><b>Here to Help</b><small>Friendly support</small></span></div></section>
      <section className="section categories" id="categories"><div className="section-head"><div><span className="eyebrow">FIND YOUR FAVOURITE</span><h2>{lang === "বাং" ? <>পছন্দের <em>ক্যাটাগরি</em></> : <>Shop by <em>category</em></>}</h2><p>Small details. A more beautiful everyday.</p></div><a className="text-link" href="#shop">VIEW ALL CATEGORIES <ArrowUpRight size={15}/></a></div><div className="category-grid">{categories.map((c,i)=><a className="category-card" href="#shop" key={c.name}><img src={photo(c.image,900)} alt={c.name}/><div className="category-overlay"><span>0{i+1} / COLLECTION</span><h3>{c.name}</h3><p>{c.bn}</p><b>EXPLORE <ArrowUpRight size={15}/></b></div></a>)}</div></section>
      <section className="section products" id="shop"><div className="section-head"><div><span className="eyebrow">COMING SOON · COLLECTION PREVIEW</span><h2>{lang === "বাং" ? <>বেছে নেওয়া <em>প্রয়োজনীয় পণ্য।</em></> : <>Picked with <em>purpose.</em></>}</h2><p>Explore a preview of the thoughtful essentials we are preparing for launch.</p></div><a className="text-link" href="#shop">SHOP ALL PRODUCTS <ArrowUpRight size={15}/></a></div>{query && <p className="results">Showing matches for “{query}”</p>}<div className="product-grid">{filtered.map((p,i)=><article className="product-card" key={p.name}><div className="product-image"><img src={photo(p.image,700)} alt={p.name}/>{p.tag && <span className="tag">{p.tag}</span>}<button className="quick-add" type="button" disabled title="Product ordering is coming soon">COMING SOON</button><button className="wish" aria-label="Add to wishlist"><Heart size={17}/></button></div><div className="product-info"><div><span className="product-category">{p.category}</span><h3>{p.name}</h3></div><div className="price">Launching soon</div></div></article>)}</div>{filtered.length===0 && <p className="empty">No products found. Try another search.</p>}</section>
      <section className="story" id="story"><div className="story-image"><img src={photo('photo-1616486338812-3dadae4b4ace',1100)} alt="Calm, curated home interior"/><div className="round-stamp">LIVE WELL<br/>EVERY DAY<br/>✦ RAIFAORA</div></div><div className="story-copy"><span className="eyebrow">A THOUGHTFUL WAY TO SHOP</span><h2>{lang === "বাং" ? <>ছোট ছোট ভালো জিনিস<br/>প্রতিদিনকে করে <em>আরও সুন্দর।</em></> : <>Good things make<br/>everyday <em>better.</em></>}</h2><p>We believe the things you bring into your home should earn their place. RAIFAORA is a growing collection of considered essentials — chosen to bring ease, warmth and a little delight to everyday life.</p><p className="bangla">আপনার প্রতিদিনের জীবনকে আরও সুন্দর ও সহজ করে তুলতেই আমাদের এই আয়োজন।</p><a className="btn dark" href="#categories">GET TO KNOW US <ArrowUpRight size={16}/></a></div></section>
      <section className="quote"><span>✦</span><h2>{lang === "বাং" ? <>“ছোট ছোট সুন্দর মুহূর্তেই<br/>গড়ে ওঠে সুন্দর জীবন।”</> : <>“A beautiful life is built<br/>from the little things.”</>}</h2><p>THE RAIFAORA POINT OF VIEW</p></section>
      <section className="newsletter" id="contact"><div><span className="eyebrow light">LET’S STAY CONNECTED</span><h2>{lang === "বাং" ? <>সুন্দর কিছু আসছে <em>আপনার জন্য।</em></> : <>Something good is <em>on its way.</em></>}</h2><p>RAIFAORA is preparing a thoughtful collection for everyday living. For enquiries, reach us directly.</p></div><div className="contact-actions"><a className="btn gold" href="https://wa.me/8801744719959" target="_blank" rel="noreferrer">CHAT ON WHATSAPP <ArrowRight size={16}/></a><a className="text-link light-link" href="tel:+8801848607704">Call 01848-607704</a></div></section>
    </main>
    <footer><div className="footer-top"><div className="footer-brand"><a className="brand footer-logo" href="#"><img className="brand-monogram" src={raifaoraMonogram} alt="RAIFAORA logo"/><span className="brand-name">RAIFAORA<small>SMART SHOPPING. BETTER LIVING.</small></span></a><p>Thoughtful essentials for a better everyday.</p><div className="social"><a href="#contact" aria-label="Instagram"><span className="instagram-mark">◎</span></a><a href="#contact" aria-label="Facebook" className="facebook-mark">f</a></div></div><div><h4>EXPLORE</h4><a href="#shop">Shop all</a><a href="#categories">Categories</a><a href="#story">Our story</a></div><div><h4>HELP</h4><a href="#contact">Contact us</a><a href="#contact">Delivery information</a><a href="#contact">Returns & exchange</a></div><div><h4>GET IN TOUCH</h4><p>We’d love to hear from you.</p><a href="tel:+8801848607704">01848-607704</a><a href="https://wa.me/8801744719959" target="_blank" rel="noreferrer">WhatsApp: 01744-719959</a><p>Dhaka, Bangladesh · Nationwide delivery</p><p>Business email coming soon</p></div></div><div className="footer-bottom"><span>© 2026 RAIFAORA. ALL RIGHTS RESERVED.</span><span>MADE WITH CARE IN BANGLADESH ✦</span></div></footer>
  </div>;
}
export default App;
