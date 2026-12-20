import React, { useEffect, useState } from 'react';
import { ArrowRight, LockKeyhole, LogIn, LogOut, PackageCheck, RefreshCw, ShieldCheck, UserRound } from 'lucide-react';
import './customer-account.css';

const TOKEN_KEY = 'raifaora-customer-auth-session';
const stageLabel = {
  order_confirmed:'অর্ডার কনফার্মড', preparing:'অর্ডার প্রস্তুত হচ্ছে',
  packaging_completed:'প্যাকেজিং সম্পন্ন', handed_to_courier:'কুরিয়ারের কাছে হস্তান্তর',
  in_transit:'পথে রয়েছে', out_for_delivery:'ডেলিভারির জন্য বের হয়েছে',
  delivered:'ডেলিভারি সম্পন্ন', delivery_failed:'ডেলিভারি চেষ্টা ব্যর্থ',
  delayed:'ডেলিভারিতে বিলম্ব', returned:'রিটার্ন করা হয়েছে', cancelled:'অর্ডার বাতিল'
};
const statusTone = status => status==='delivered'?'delivered':status==='cancelled'||status==='returned'?'closed':status==='shipped'?'moving':'active';
const money = value => '৳'+Number(value||0).toLocaleString('en-BD');

export default function CustomerAccount({ supabaseUrl, supabaseKey, onSessionChange }) {
  const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem(TOKEN_KEY)||'null');}catch{return null;}});
  const [mode,setMode]=useState('signin');
  const [identifier,setIdentifier]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [history,setHistory]=useState([]);
  const [historyBusy,setHistoryBusy]=useState(false);
  const [claimToken,setClaimToken]=useState('');
  const [claimBusy,setClaimBusy]=useState(false);

  const saveSession = value => {
    const next={...value,expires_at:value.expires_at||Math.floor(Date.now()/1000)+(Number(value.expires_in)||3600)};
    localStorage.setItem(TOKEN_KEY,JSON.stringify(next));
    setSession(next);
    onSessionChange?.(next);
    return next;
  };
  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    setSession(null);setHistory([]);onSessionChange?.(null);
  };
  const headers = token => ({apikey:supabaseKey,Authorization:'Bearer '+token,'Content-Type':'application/json'});

  const loadHistory = async token => {
    if(!token||!supabaseUrl||!supabaseKey)return;
    setHistoryBusy(true);
    try {
      const response=await fetch(supabaseUrl.replace(/\/+$/,'')+'/rest/v1/rpc/get_raifaora_customer_order_history',{method:'POST',headers:headers(token),body:'{}'});
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||data.msg||'অর্ডার হিস্টোরি লোড করা যায়নি।');
      setHistory(Array.isArray(data.orders)?data.orders:[]);
      setMessage('');
    } catch(error) { setMessage(error.message||'অর্ডার হিস্টোরি পাওয়া যাচ্ছে না।'); }
    finally { setHistoryBusy(false); }
  };

  useEffect(()=>{
    let active=true;
    const restore=async()=>{
      if(!supabaseUrl||!supabaseKey)return;
      const params=new URLSearchParams(window.location.search);
      const hash=new URLSearchParams(window.location.hash.replace(/^#/,''));
      const tokenHash=params.get('token_hash')||hash.get('token_hash');
      const verifyType=params.get('type')||hash.get('type');
      const hashAccess=hash.get('access_token');
      const hashRefresh=hash.get('refresh_token');
      if(hashAccess&&hashRefresh&&active){
        saveSession({access_token:hashAccess,refresh_token:hashRefresh,expires_in:Number(hash.get('expires_in'))||3600,token_type:hash.get('token_type')||'bearer'});
        window.history.replaceState({},'',window.location.pathname+window.location.search);
      }
      if(tokenHash&&verifyType){
        try{
          const verify=await fetch(supabaseUrl+'/auth/v1/verify',{method:'POST',headers:{apikey:supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({token_hash:tokenHash,type:verifyType})});
          const verified=await verify.json();
          if(!verify.ok)throw new Error(verified.msg||'Email confirmation failed');
          if(verified.access_token&&active)saveSession(verified);
          window.history.replaceState({},'',window.location.pathname);
        }catch(error){if(active)setMessage(error.message||'Account confirmation সম্পন্ন হয়নি।');}
      }
      let current;
      try{current=JSON.parse(localStorage.getItem(TOKEN_KEY)||'null');}catch{current=null;}
      if(!current?.access_token)return;
      if(current.expires_at&&current.expires_at<Math.floor(Date.now()/1000)+60&&current.refresh_token){
        try{
          const refreshed=await fetch(supabaseUrl+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:current.refresh_token})});
          const data=await refreshed.json();
          if(!refreshed.ok)throw new Error('Session expired');
          current=saveSession(data);
        }catch{if(active)clearSession();return;}
      }
      try{
        const userResponse=await fetch(supabaseUrl+'/auth/v1/user',{headers:headers(current.access_token)});
        if(!userResponse.ok)throw new Error('Session expired');
        const user=await userResponse.json();
        current={...current,user};
        if(active){saveSession(current);await loadHistory(current.access_token);}
      }catch{if(active)clearSession();}
    };
    restore();
    return()=>{active=false;};
  },[]);

  useEffect(()=>{
    if(!session?.access_token)return;
    const refresh=()=>loadHistory(session.access_token);
    const timer=window.setInterval(refresh,30000);
    return()=>window.clearInterval(timer);
  },[session?.access_token]);

  const submitAuth = async event => {
    event.preventDefault();setMessage('');
    const value=identifier.trim();
    const isEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const phone=value.replace(/[\s-]/g,'');
    if(!isEmail&&!/^01[3-9]\d{8}$/.test(phone)){setMessage('সঠিক Email অথবা ১১ সংখ্যার বাংলাদেশি Mobile Number দিন।');return;}
    if(password.length<8){setMessage('Password কমপক্ষে ৮ অক্ষরের হতে হবে।');return;}
    if(mode==='signup'&&!isEmail){setMessage('নতুন Mobile Number account চালু করতে ফোন Verification প্রয়োজন। RAIFAORA-তে SMS Verification provider এখনো সংযুক্ত হয়নি। আপাতত Email দিয়ে account তৈরি করুন; আগে থেকে verified Mobile account থাকলে Mobile + Password দিয়ে Sign in করতে পারবেন।');return;}
    if(!supabaseUrl||!supabaseKey){setMessage('Account service সংযুক্ত নয়।');return;}
    setBusy(true);
    try{
      const endpoint=mode==='signup'?'/auth/v1/signup':'/auth/v1/token?grant_type=password';
      const identity=isEmail?{email:value}:{phone};
      const response=await fetch(supabaseUrl.replace(/\/+$/,'')+endpoint,{method:'POST',headers:{apikey:supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({...identity,password,...(mode==='signup'?{data:{account_type:'customer'},options:{emailRedirectTo:window.location.origin+'/'} }:{})})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.msg||data.message||data.error_description||'Sign in / registration failed');
      if(data.access_token){
        const next=saveSession(data);await loadHistory(next.access_token);
      }else if(mode==='signup'){
        setMessage(isEmail?'Confirmation link পাঠানো হয়েছে। Email verify করে আবার Sign in করুন।':'Phone confirmation প্রয়োজন হতে পারে। Staging Supabase-এ Phone Confirmations বন্ধ না থাকলে SMS provider ছাড়া এই registration সম্পন্ন হবে না।');
      }else{
        throw new Error('Login session পাওয়া যায়নি। Account confirmation status পরীক্ষা করুন।');
      }
    }catch(error){setMessage(error.message||'Account access সম্পন্ন হয়নি।');}
    finally{setBusy(false);}
  };

  const claimOrder = async event => {
    event.preventDefault();setMessage('');
    if(!/^[A-Za-z0-9_-]{43}$/.test(claimToken.trim())){setMessage('সঠিক ৪৩-character Secure Tracking Key দিন।');return;}
    setClaimBusy(true);
    try{
      const response=await fetch(supabaseUrl.replace(/\/+$/,'')+'/rest/v1/rpc/claim_raifaora_guest_order',{method:'POST',headers:headers(session.access_token),body:JSON.stringify({p_tracking_token:claimToken.trim()})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'Order claim failed');
      if(!data.claimed)throw new Error('এই Key দিয়ে অর্ডার Claim করা যায়নি। অর্ডারটি অন্য অ্যাকাউন্টে যুক্ত থাকতে পারে অথবা Key ভুল।');
      setClaimToken('');setMessage(data.order_code+' আপনার অ্যাকাউন্টে যুক্ত হয়েছে।');await loadHistory(session.access_token);
    }catch(error){setMessage(error.message||'অর্ডার Claim করা যায়নি।');}
    finally{setClaimBusy(false);}
  };

  const signOut = async()=>{
    try{await fetch(supabaseUrl+'/auth/v1/logout',{method:'POST',headers:headers(session.access_token)});}catch{}
    clearSession();setMessage('আপনি নিরাপদে Sign out করেছেন।');
  };

  return <div className="ra-customer-account">
    {!session?.access_token ? <>
      <div className="ra-customer-account-intro"><ShieldCheck/><div><b>নিজের অর্ডার, নিজের অ্যাকাউন্ট</b><p>Mobile Number অথবা Email এবং Password দিয়ে প্রবেশ করুন। প্রতিটি অ্যাকাউন্ট শুধু নিজের অর্ডার দেখতে পারবে।</p></div></div>
      <div className="ra-customer-auth-tabs"><button type="button" className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setMessage('');}}>Sign in</button><button type="button" className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setMessage('');}}>Create account</button></div>
      <form className="ra-customer-auth-form" onSubmit={submitAuth}>
        <label>Mobile Number or Email<input value={identifier} onChange={e=>setIdentifier(e.target.value)} autoComplete="username" placeholder="01XXXXXXXXX or name@email.com" required/></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='signup'?'new-password':'current-password'} minLength={8} placeholder="At least 8 characters" required/></label>
        <button className="btn dark" type="submit" disabled={busy}>{busy?'PLEASE WAIT…':mode==='signup'?'CREATE CUSTOMER ACCOUNT':'SIGN IN'} <ArrowRight size={15}/></button>
      </form>
      <p className="ra-customer-auth-note"><LockKeyhole size={14}/> Password is handled by Supabase Auth. No password is stored in RAIFAORA database.</p>
    </> : <>
      <div className="ra-customer-account-welcome"><div><small>MY RAIFAORA</small><b>{session.user?.email||session.user?.phone||'Customer account'}</b></div><button type="button" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
      <div className="ra-customer-history-heading"><div><PackageCheck/><span><b>My Orders</b><small>শুধু আপনার অ্যাকাউন্টের অর্ডার</small></span></div><button type="button" onClick={()=>loadHistory(session.access_token)} disabled={historyBusy}><RefreshCw size={15}/> Refresh</button></div>
      {historyBusy&&history.length===0?<p className="ra-customer-empty">অর্ডার হিস্টোরি লোড হচ্ছে…</p>:history.length===0?<p className="ra-customer-empty">এই অ্যাকাউন্টে এখনো কোনো অর্ডার নেই। নতুন অর্ডার করলে সেটি এখানে স্বয়ংক্রিয়ভাবে যুক্ত হবে।</p>:<div className="ra-customer-order-list">{history.map(order=>{
        const closed=['delivered','cancelled','returned','refunded'].includes(order.status);
        return <article className="ra-customer-order" key={order.order_code}>
          <div className="ra-customer-order-head"><div><small>ORDER REFERENCE</small><b>{order.order_code}</b><time>{new Date(order.created_at).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short'})}</time></div><span className={'ra-customer-status '+statusTone(order.status)}><i/>{order.status.replaceAll('_',' ')}</span></div>
          <div className="ra-customer-order-items">{(order.items||[]).map((item,index)=><div key={item.product_id||index}><span>{item.name} × {item.quantity}</span><b>{money(item.unit_price*item.quantity)}</b></div>)}</div>
          <div className="ra-customer-order-total"><span>Subtotal + Delivery</span><b>{money(order.total)}</b></div>
          <div className="ra-customer-order-meta"><span>{order.payment_method?.toUpperCase()} · {order.payment_status}</span><span>{order.district}, {order.area}</span></div>
          <div className="ra-customer-timeline">{(order.events||[]).length===0?<p>Shipment updates এখনো পাওয়া যায়নি।</p>:(order.events||[]).map(event=><div key={event.id} className="ra-customer-timeline-item"><i className={'ra-customer-timeline-light '+(event.stage==='delivered'?'delivered':event.stage==='delayed'||event.stage==='delivery_failed'?'warning':'active')}/><span><b>{stageLabel[event.stage]||event.stage}</b><small>{new Date(event.event_at).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short'})}{event.location_label?' · '+event.location_label:''}</small>{event.customer_note&&<small>{event.customer_note}</small>}</span></div>)}</div>
          <div className="ra-customer-live-state"><span className={'ra-customer-live-light '+(closed?'closed':order.status==='shipped'?'moving':'active')}/>{closed?(order.status==='delivered'?'Tracking completed · History retained':'Order closed · History retained'):'Tracking active · Auto-refreshes every 30 seconds'}</div>
        </article>;
      })}</div>}
      <form className="ra-customer-claim-form" onSubmit={claimOrder}><b>আগের Guest Order যুক্ত করুন</b><p>অর্ডার কনফার্মেশনে পাওয়া Secure Tracking Key দিলে পুরোনো অর্ডারটি এই অ্যাকাউন্টে যুক্ত হবে।</p><input value={claimToken} onChange={e=>setClaimToken(e.target.value.trim())} maxLength={43} placeholder="43-character Secure Tracking Key"/><button type="submit" disabled={claimBusy||claimToken.length!==43}>{claimBusy?'CLAIMING…':'CLAIM MY ORDER'} <ArrowRight size={14}/></button></form>
    </>}
    {message&&<p className="ra-customer-account-message" role="status">{message}</p>}
  </div>;
}
