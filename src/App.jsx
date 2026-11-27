import {useState,useEffect,useMemo} from 'react'
import {Routes,Route,Link,Navigate,useNavigate,useParams,useLocation} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {useStore,aed,api} from './store.jsx'
const FB="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect fill='%23eee' width='400' height='400'/%3E%3C/svg%3E"
const Img=({src,className})=><img src={src} className={className} loading="lazy" alt="" onError={e=>{e.currentTarget.src=FB}}/>
const STATUS=['Pending','Confirmed','Shipped','Out for Delivery','Delivered','Cancelled']
const Empty=({icon='🛍️',text,to='/shop',cta='Start shopping'})=><div className="py-20 text-center"><div className="text-6xl">{icon}</div><p className="mt-3 text-neutral-500">{text}</p>{to&&<Link to={to} className="btn mt-4">{cta}</Link>}</div>

function Layout({children}){
const {s,set,toast,toasts,t}=useStore();const nav=useNavigate();const [q,setQ]=useState('')
return <div className="min-h-screen">
<header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
<div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
<Link to="/" className="flex items-center gap-2 text-2xl font-bold text-brand">{s.settings.logo&&<img src={s.settings.logo} className="h-8" alt=""/>}{s.settings.name}</Link>
<form className="mx-2 hidden flex-1 md:block" onSubmit={e=>{e.preventDefault();nav('/shop?q='+encodeURIComponent(q))}}><input className="inp" placeholder={t('Search')+'…'} value={q} onChange={e=>setQ(e.target.value)}/></form>
<div className="ms-auto flex items-center gap-2 text-sm">
<button className="btn2" onClick={()=>set({lang:s.lang==='en'?'ar':'en'})}>{s.lang==='en'?'العربية':'EN'}</button>
<button className="btn2" onClick={()=>set({dark:!s.dark})}>{s.dark?'☀️':'🌙'}</button>
<Link to="/account" className="btn2">♡ {s.wish.length}</Link>
<Link to="/cart" className="btn2">🛒 {s.cart.reduce((a,i)=>a+i.qty,0)}</Link>
{s.user?<Link to="/account" className="btn2">{s.user.name}</Link>:<Link to="/login" className="btn">{t('Login')}</Link>}
{s.user?.role==='admin'&&<Link to="/admin" className="btn2">Admin</Link>}
</div></div></header>
<main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
<footer className="mt-12 bg-neutral-950 py-10 text-neutral-400"><div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
<div><h4 className="font-bold text-brand">{s.settings.name}</h4><p className="mt-2 text-sm">UAE's premium online marketplace. Free delivery over AED 200.</p></div>
<div><h4 className="font-semibold text-white">Company</h4><p className="mt-2 text-sm">About · Privacy Policy · Terms</p></div>
<div><h4 className="font-semibold text-white">Contact</h4><p className="mt-2 text-sm">{s.settings.email}<br/>Dubai, United Arab Emirates</p></div></div></footer>
<div className="fixed bottom-4 end-4 z-50 space-y-2"><AnimatePresence>{toasts.map(x=><motion.div key={x.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="rounded-xl bg-neutral-900 px-4 py-3 text-white shadow-lg">{x.m}</motion.div>)}</AnimatePresence></div>
</div>}

function ProductCard({p}){
const {s,set,toast,t}=useStore();const w=s.wish.includes(p.id)
const add=()=>{if(p.stock<1)return toast('Out of stock');set(o=>{const f=o.cart.find(i=>i.id===p.id);return {cart:f?o.cart.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...o.cart,{id:p.id,name:p.name,img:p.img,price:p.price,qty:1}]}});toast('Added to cart ✓')}
return <motion.div whileHover={{y:-4}} className="card overflow-hidden">
<div className="relative"><Link to={'/product/'+p.id}><Img src={p.img} className="aspect-square w-full object-cover"/></Link>
{p.old>p.price&&<span className="absolute start-2 top-2 rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">-{Math.round((1-p.price/p.old)*100)}%</span>}
<button onClick={()=>set({wish:w?s.wish.filter(x=>x!==p.id):[...s.wish,p.id]})} className="absolute end-2 top-2 rounded-full bg-white/90 px-2 py-1 text-black">{w?'❤️':'♡'}</button></div>
<div className="p-3"><p className="text-xs text-neutral-500">{p.brand}</p><Link to={'/product/'+p.id} className="line-clamp-1 font-medium">{p.name}</Link>
<p className="text-sm">⭐ {p.rating} <span className="text-neutral-400">({p.sold})</span></p>
<div className="mt-1 flex items-end gap-2"><b className="text-lg">{aed(p.price)}</b>{p.old>p.price&&<s className="text-xs text-neutral-400">{aed(p.old)}</s>}</div>
<button className="btn mt-2 w-full" disabled={p.stock<1} onClick={add}>{p.stock<1?'Out of stock':t('Add to cart')}</button></div></motion.div>}

function Countdown(){const [n,setN]=useState(()=>new Date().setHours(23,59,59)-Date.now())
useEffect(()=>{const i=setInterval(()=>setN(new Date().setHours(23,59,59)-Date.now()),1000);return()=>clearInterval(i)},[])
const f=v=>String(Math.max(0,Math.floor(v))).padStart(2,'0')
return <span className="font-mono text-lg font-bold">{f(n/36e5)}:{f(n/6e4%60)}:{f(n/1e3%60)}</span>}

function Row({title,list}){const {t}=useStore();return <section className="mt-10"><h2 className="mb-4 text-2xl font-bold">{t(title)}</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.slice(0,4).map(p=><ProductCard key={p.id} p={p}/>)}</div></section>}

function Home(){
const {s,toast}=useStore();const [load,setLoad]=useState(true);const [em,setEm]=useState('')
useEffect(()=>{const i=setTimeout(()=>setLoad(false),500);return()=>clearTimeout(i)},[])
const b=s.banners[0]
if(load)return <div className="space-y-4"><div className="skel h-72"/><div className="grid grid-cols-4 gap-4">{[1,2,3,4].map(i=><div key={i} className="skel h-60"/>)}</div></div>
return <div>
{b&&<motion.div initial={{opacity:0}} animate={{opacity:1}} className="relative overflow-hidden rounded-3xl"><Img src={b.img} className="h-72 w-full object-cover md:h-96"/>
<div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-black/70 to-transparent p-8 text-white"><h1 className="max-w-lg text-3xl font-bold md:text-5xl">{b.title}</h1><Link to={b.link||'/shop'} className="btn mt-5 w-fit">Shop now</Link></div></motion.div>}
<div className="mt-6 flex gap-3 overflow-x-auto pb-2">{s.cats.map(c=><Link key={c.id} to={'/shop?cat='+c.name} className="card min-w-28 p-4 text-center hover:border-brand"><div className="text-3xl">{c.icon}</div><p className="mt-1 text-sm font-medium">{c.name}</p></Link>)}</div>
<Row title="Featured" list={s.products.filter(p=>p.featured)}/>
<section className="mt-10 rounded-3xl bg-brand/10 p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-bold text-brand">⚡ Flash Sale</h2><Countdown/></div>
<div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[...s.products].sort((a,b)=>b.old/b.price-a.old/a.price).slice(0,4).map(p=><ProductCard key={p.id} p={p}/>)}</div></section>
<Row title="Best Sellers" list={s.products.filter(p=>p.best)}/>
<section className="mt-10 grid gap-4 md:grid-cols-3">{['Fast delivery across UAE — I got my MacBook next day!','Genuine products and easy returns.','Great prices and Arabic support.'].map((x,i)=><div key={i} className="card p-5">⭐⭐⭐⭐⭐<p className="mt-2 text-sm">“{x}”</p><p className="mt-2 text-xs text-neutral-500">{['Ahmed, Dubai','Fatima, Abu Dhabi','Omar, Sharjah'][i]}</p></div>)}</section>
<section className="mt-10 rounded-3xl bg-neutral-950 p-8 text-center text-white"><h3 className="text-2xl font-bold">Get 10% off your first order</h3><form className="mx-auto mt-4 flex max-w-md gap-2" onSubmit={e=>{e.preventDefault();toast('Subscribed! Use WELCOME10');setEm('')}}><input required type="email" className="inp text-white" placeholder="Email address" value={em} onChange={e=>setEm(e.target.value)}/><button className="btn">Subscribe</button></form></section></div>}

function Shop(){
const {s}=useStore();const loc=useLocation();const sp=new URLSearchParams(loc.search)
const [f,setF]=useState({q:sp.get('q')||'',cat:sp.get('cat')||'',brand:'',max:10000,rate:0,sort:'new'})
useEffect(()=>setF(o=>({...o,q:sp.get('q')||'',cat:sp.get('cat')||''})),[loc.search])
const brands=[...new Set(s.products.map(p=>p.brand))]
const list=useMemo(()=>s.products.filter(p=>p.name.toLowerCase().includes(f.q.toLowerCase())&&(!f.cat||p.cat===f.cat)&&(!f.brand||p.brand===f.brand)&&p.price<=f.max&&p.rating>=f.rate).sort((a,b)=>f.sort==='price'?a.price-b.price:f.sort==='pop'?b.sold-a.sold:b.created-a.created),[s.products,f])
const u=k=>e=>setF({...f,[k]:e.target.value})
return <div className="grid gap-6 md:grid-cols-[240px_1fr]"><aside className="card h-fit space-y-3 p-4">
<input className="inp" placeholder="Search" value={f.q} onChange={u('q')}/>
<select className="inp dark:bg-neutral-900" value={f.cat} onChange={u('cat')}><option value="">All categories</option>{s.cats.map(c=><option key={c.id}>{c.name}</option>)}</select>
<select className="inp dark:bg-neutral-900" value={f.brand} onChange={u('brand')}><option value="">All brands</option>{brands.map(b=><option key={b}>{b}</option>)}</select>
<label className="block text-sm">Max price: {aed(f.max)}<input type="range" min="100" max="10000" step="100" className="w-full accent-orange-500" value={f.max} onChange={e=>setF({...f,max:+e.target.value})}/></label>
<select className="inp dark:bg-neutral-900" value={f.rate} onChange={e=>setF({...f,rate:+e.target.value})}><option value="0">Any rating</option><option value="4">4★ & up</option><option value="4.5">4.5★ & up</option></select>
<select className="inp dark:bg-neutral-900" value={f.sort} onChange={u('sort')}><option value="new">Newest</option><option value="price">Price: low to high</option><option value="pop">Popularity</option></select></aside>
{list.length?<div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{list.map(p=><ProductCard key={p.id} p={p}/>)}</div>:<Empty icon="🔍" text="No products match your filters." to={null}/>}</div>}

function Product(){
const {id}=useParams();const {s,set,toast}=useStore();const p=s.products.find(x=>x.id===id)
const [qty,setQty]=useState(1);const [col,setCol]=useState('');const [size,setSize]=useState('');const [zoom,setZoom]=useState(false);const [rv,setRv]=useState('')
if(!p)return <Empty icon="😕" text="Product not found."/>
const reviews=s.reviews[id]||[]
const add=()=>{set(o=>{const f=o.cart.find(i=>i.id===p.id);return {cart:f?o.cart.map(i=>i.id===p.id?{...i,qty:i.qty+qty}:i):[...o.cart,{id:p.id,name:p.name,img:p.img,price:p.price,qty}]}});toast('Added to cart ✓')}
return <div><div className="grid gap-8 md:grid-cols-2">
<div className="card overflow-hidden" onMouseEnter={()=>setZoom(true)} onMouseLeave={()=>setZoom(false)}><Img src={p.img} className={'aspect-square w-full object-cover transition duration-300 '+(zoom?'scale-150':'')}/></div>
<div><p className="text-neutral-500">{p.brand}</p><h1 className="text-3xl font-bold">{p.name}</h1><p>⭐ {p.rating} · {p.sold} sold</p>
<div className="my-3 flex items-end gap-3"><b className="text-3xl text-brand">{aed(p.price)}</b><s className="text-neutral-400">{aed(p.old)}</s></div>
<p className="text-neutral-600 dark:text-neutral-400">{p.desc}</p>
<p className={'mt-3 font-medium '+(p.stock>5?'text-green-600':p.stock?'text-orange-500':'text-red-600')}>{p.stock>5?'In stock':p.stock?`Only ${p.stock} left`:'Out of stock'}</p>
<div className="mt-3 flex gap-2">{p.colors.map(c=><button key={c} onClick={()=>setCol(c)} className={'btn2 '+(col===c?'!border-brand !text-brand':'')}>{c}</button>)}</div>
{p.sizes.length>0&&<div className="mt-3 flex gap-2">{p.sizes.map(c=><button key={c} onClick={()=>setSize(c)} className={'btn2 '+(size===c?'!border-brand !text-brand':'')}>{c}</button>)}</div>}
<div className="mt-5 flex items-center gap-3"><div className="flex items-center rounded-xl border dark:border-neutral-700"><button className="px-3 py-2" onClick={()=>setQty(Math.max(1,qty-1))}>−</button><span className="w-8 text-center">{qty}</span><button className="px-3 py-2" onClick={()=>setQty(Math.min(p.stock||1,qty+1))}>+</button></div>
<button className="btn flex-1" disabled={!p.stock} onClick={add}>Add to cart</button>
<button className="btn2" onClick={()=>{set({wish:s.wish.includes(p.id)?s.wish.filter(x=>x!==p.id):[...s.wish,p.id]});toast('Wishlist updated')}}>{s.wish.includes(p.id)?'❤️':'♡'}</button></div></div></div>
<section className="mt-10"><h2 className="mb-3 text-xl font-bold">Reviews</h2>{reviews.map((r,i)=><div key={i} className="card mb-2 p-3 text-sm">⭐⭐⭐⭐⭐ <b>{r.by}</b><p>{r.t}</p></div>)}{!reviews.length&&<p className="text-sm text-neutral-500">No reviews yet.</p>}
<form className="mt-3 flex gap-2" onSubmit={e=>{e.preventDefault();if(!s.user)return toast('Login to review');set({reviews:{...s.reviews,[id]:[...reviews,{by:s.user.name,t:rv}]}});setRv('');toast('Review added')}}><input required className="inp" placeholder="Write a review" value={rv} onChange={e=>setRv(e.target.value)}/><button className="btn">Post</button></form></section>
<Row title="Related products" list={s.products.filter(x=>x.cat===p.cat&&x.id!==p.id)}/></div>}

function useTotals(code){
const {s,sub}=useStore();const c=s.coupons.find(x=>x.code===code&&x.active&&new Date(x.expiry)>new Date())
const disc=c?(c.type==='pct'?sub*c.value/100:Math.min(c.value,sub)):0
const del=sub-disc>=200||!sub?0:Number(s.settings.delivery);return {c,disc,del,total:sub-disc+del}}

function Cart(){
const {s,set,toast,sub}=useStore();const [code,setCode]=useState(s.couponCode||'');const [applied,setApplied]=useState('')
const T=useTotals(applied)
const upd=(id,d)=>set({cart:s.cart.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty+d)}:i)})
if(!s.cart.length)return <Empty icon="🛒" text="Your cart is empty."/>
return <div className="grid gap-6 md:grid-cols-[1fr_340px]"><div className="space-y-3">{s.cart.map(i=><div key={i.id} className="card flex items-center gap-4 p-3"><Img src={i.img} className="h-20 w-20 rounded-xl object-cover"/><div className="flex-1"><p className="font-medium">{i.name}</p><p className="text-brand">{aed(i.price)}</p></div>
<div className="flex items-center gap-2"><button className="btn2 !px-3" onClick={()=>upd(i.id,-1)}>−</button>{i.qty}<button className="btn2 !px-3" onClick={()=>upd(i.id,1)}>+</button></div>
<button onClick={()=>set({cart:s.cart.filter(x=>x.id!==i.id)})}>🗑️</button></div>)}</div>
<div className="card h-fit space-y-2 p-4"><div className="flex gap-2"><input className="inp" placeholder="Coupon (WELCOME10, UAE50)" value={code} onChange={e=>setCode(e.target.value.toUpperCase())}/><button className="btn2" onClick={()=>{const ok=s.coupons.some(x=>x.code===code&&x.active);setApplied(ok?code:'');toast(ok?'Coupon applied':'Invalid coupon')}}>Apply</button></div>
<Sum sub={sub} T={T}/><Link to="/checkout" state={{code:applied}} className="btn w-full">Checkout</Link></div></div>}
const Sum=({sub,T})=><div className="space-y-1 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{aed(sub)}</span></div>{T.disc>0&&<div className="flex justify-between text-green-600"><span>Discount</span><span>-{aed(T.disc)}</span></div>}<div className="flex justify-between"><span>Delivery</span><span>{T.del?aed(T.del):'Free'}</span></div><div className="flex justify-between border-t pt-2 text-lg font-bold dark:border-neutral-700"><span>Total</span><span>{aed(T.total)}</span></div>{sub>0&&sub<200&&<p className="text-xs text-brand">Add {aed(200-sub)} more for free delivery</p>}</div>

function Checkout(){
const {s,set,toast,sub}=useStore();const nav=useNavigate();const {state}=useLocation();const T=useTotals(state?.code)
const [f,setF]=useState({name:s.user?.name||'',phone:'',city:'Dubai',addr:'',pay:'Card'});const u=k=>e=>setF({...f,[k]:e.target.value})
if(!s.cart.length)return <Empty text="Nothing to checkout."/>
if(!s.user)return <Empty icon="🔒" text="Please log in to place your order." to="/login" cta="Log in"/>
const place=e=>{e.preventDefault();if(!/^\+?\d{8,14}$/.test(f.phone))return toast('Enter a valid phone number')
const id='ORD-'+Math.floor(Date.now()/1000)
set(o=>({orders:[{id,userId:o.user.id,name:f.name,city:f.city,pay:f.pay,status:'Pending',date:new Date().toISOString(),total:T.total,items:o.cart},...o.orders],
products:o.products.map(p=>{const c=o.cart.find(i=>i.id===p.id);return c?{...p,stock:Math.max(0,p.stock-c.qty),sold:p.sold+c.qty}:p}),cart:[]}))
api('/orders',{method:'POST',body:{oid:id,name:f.name,city:f.city,pay:f.pay,total:T.total,items:s.cart}},s.user.token);toast('Order placed 🎉');nav('/success/'+id)}
return <form onSubmit={place} className="grid gap-6 md:grid-cols-[1fr_340px]"><div className="card space-y-3 p-5"><h2 className="text-xl font-bold">Delivery details</h2>
<input required className="inp" placeholder="Full name" value={f.name} onChange={u('name')}/><input required className="inp" placeholder="Phone (+9715xxxxxxxx)" value={f.phone} onChange={u('phone')}/>
<select className="inp dark:bg-neutral-900" value={f.city} onChange={u('city')}>{['Dubai','Abu Dhabi','Sharjah'].map(c=><option key={c}>{c}</option>)}</select>
<textarea required className="inp" placeholder="Street, building, apartment" value={f.addr} onChange={u('addr')}/>
<h3 className="font-semibold">Payment</h3><div className="grid gap-2 sm:grid-cols-3">{[['Card','💳 Card'],['COD','💵 Cash on delivery'],['Apple Pay',' Pay']].map(([k,l])=><button type="button" key={k} onClick={()=>setF({...f,pay:k})} className={'btn2 '+(f.pay===k?'!border-brand !text-brand':'')}>{l}</button>)}</div>
{f.pay==='Card'&&<div className="grid grid-cols-2 gap-2"><input className="inp col-span-2" placeholder="4242 4242 4242 4242" maxLength={19}/><input className="inp" placeholder="MM/YY"/><input className="inp" placeholder="CVC"/></div>}</div>
<div className="card h-fit space-y-3 p-4"><h3 className="font-bold">Order summary</h3>{s.cart.map(i=><p key={i.id} className="flex justify-between text-sm"><span className="line-clamp-1">{i.qty}× {i.name}</span><span>{aed(i.qty*i.price)}</span></p>)}<Sum sub={sub} T={T}/><button className="btn w-full">Place order</button></div></form>}

function Success(){
const {id}=useParams();const colors=['#FF6B00','#111','#FFC107','#22c55e']
return <div className="relative overflow-hidden py-20 text-center">{Array.from({length:40}).map((_,i)=><motion.span key={i} className="absolute top-0 h-3 w-2 rounded-sm" style={{left:(i*2.5)+'%',background:colors[i%4]}} initial={{y:-20,rotate:0}} animate={{y:500,rotate:360}} transition={{duration:2+(i%5)*.4,delay:(i%7)*.1}}/>)}
<div className="text-6xl">✅</div><h1 className="mt-3 text-3xl font-bold">Order placed!</h1><p className="mt-2">Order ID: <b className="text-brand">{id}</b></p><Link to="/account" className="btn mt-5">Track my order</Link></div>}

function Login(){
const {s,set,toast}=useStore();const nav=useNavigate();const [mode,setMode]=useState('in');const [show,setShow]=useState(false);const [f,setF]=useState({name:'',email:'',password:''});const [err,setErr]=useState('')
const u=k=>e=>setF({...f,[k]:e.target.value})
const go=async e=>{e.preventDefault();setErr('')
const r=await api(mode==='up'?'/auth/signup':'/auth/login',{method:'POST',body:f})
if(r&&r.status!==503){if(r.status>=400)return setErr(r.data.error||'Something went wrong');const user={...r.data.user,token:r.data.token};set({user});toast(mode==='up'?'Welcome!':'Logged in');return nav(user.role==='admin'?'/admin':'/')}
if(mode==='up'){if(f.password.length<6)return setErr('Password must be at least 6 characters');if(s.users.some(x=>x.email===f.email))return setErr('Email already registered')
const user={id:'u'+Date.now(),name:f.name,email:f.email,password:f.password,role:'customer',blocked:false};set({users:[...s.users,user],user});toast('Welcome!');return nav('/')}
const user=s.users.find(x=>x.email===f.email&&x.password===f.password);if(!user)return setErr('Wrong email or password');if(user.blocked)return setErr('This account is blocked')
set({user});toast('Logged in');nav(user.role==='admin'?'/admin':'/')}
return <form onSubmit={go} className="card mx-auto mt-8 max-w-md space-y-3 p-6"><h1 className="text-2xl font-bold">{mode==='in'?'Log in':'Create account'}</h1>
{mode==='up'&&<input required className="inp" placeholder="Full name" value={f.name} onChange={u('name')}/>}
<input required type="email" className="inp" placeholder="Email" value={f.email} onChange={u('email')}/>
<div className="relative"><input required type={show?'text':'password'} className="inp" placeholder="Password" value={f.password} onChange={u('password')}/><button type="button" className="absolute end-3 top-2.5 text-sm" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div>
{err&&<p className="text-sm text-red-600">{err}</p>}<button className="btn w-full">{mode==='in'?'Log in':'Sign up'}</button>
<button type="button" className="w-full text-sm text-brand" onClick={()=>setMode(mode==='in'?'up':'in')}>{mode==='in'?'New here? Create an account':'Have an account? Log in'}</button>
<div className="rounded-xl bg-brand/10 p-3 text-xs">Demo admin: <b>admin@shop.ae</b> / <b>Admin123</b><br/>Demo customer: <b>user@shop.ae</b> / <b>User1234</b></div></form>}

function Account(){
const {s,set}=useStore();const [tab,setTab]=useState('orders')
if(!s.user)return <Navigate to="/login"/>
const mine=s.orders.filter(o=>o.userId===s.user.id)
return <div><div className="mb-4 flex gap-2">{['orders','wishlist','addresses','profile'].map(x=><button key={x} onClick={()=>setTab(x)} className={'btn2 capitalize '+(tab===x?'!border-brand !text-brand':'')}>{x}</button>)}<button className="btn2 ms-auto" onClick={()=>set({user:null})}>Logout</button></div>
{tab==='orders'&&(mine.length?<div className="space-y-3">{mine.map(o=><div key={o.id} className="card p-4"><div className="flex justify-between"><b>{o.id}</b><span className="rounded-full bg-brand/10 px-3 py-0.5 text-sm font-medium text-brand">{o.status}</span></div><p className="text-sm text-neutral-500">{new Date(o.date).toLocaleDateString()} · {o.items.length} item(s) · {aed(o.total)}</p></div>)}</div>:<Empty text="No orders yet."/>)}
{tab==='wishlist'&&(s.wish.length?<div className="grid grid-cols-2 gap-4 md:grid-cols-4">{s.products.filter(p=>s.wish.includes(p.id)).map(p=><ProductCard key={p.id} p={p}/>)}</div>:<Empty icon="♡" text="Your wishlist is empty."/>)}
{tab==='addresses'&&<div className="max-w-md space-y-3"><form className="card space-y-2 p-4" onSubmit={e=>{e.preventDefault();const d=new FormData(e.target);set({addrs:[...(s.addrs||[]),{id:Date.now(),uid:s.user.id,city:d.get('c'),line:d.get('l')}]});e.target.reset()}}><select name="c" className="inp dark:bg-neutral-900">{['Dubai','Abu Dhabi','Sharjah'].map(c=><option key={c}>{c}</option>)}</select><input name="l" required className="inp" placeholder="Street, building, apartment"/><button className="btn w-full">Save address</button></form>{(s.addrs||[]).filter(a=>a.uid===s.user.id).map(a=><div key={a.id} className="card flex justify-between p-3 text-sm"><span>📍 {a.city} — {a.line}</span><button className="text-red-600" onClick={()=>set({addrs:s.addrs.filter(x=>x.id!==a.id)})}>Delete</button></div>)}</div>}
{tab==='profile'&&<div className="card max-w-md space-y-2 p-5"><p><b>Name:</b> {s.user.name}</p><p><b>Email:</b> {s.user.email}</p><p><b>Role:</b> {s.user.role}</p></div>}</div>}

const Field=({l,...p})=><label className="block text-sm">{l}<input className="inp mt-1" {...p}/></label>
function Admin(){
const {s,set,toast}=useStore();const [tab,setTab]=useState('dashboard');const [ed,setEd]=useState(null);const [q,setQ]=useState('');const [pg,setPg]=useState(0);const [range,setRange]=useState(7)
if(s.user?.role!=='admin')return <div className="card mx-auto mt-10 max-w-md p-6 text-center"><h1 className="text-xl font-bold">Admin access only</h1><p className="my-2 text-sm">Demo: admin@shop.ae / Admin123</p><Link to="/login" className="btn">Go to login</Link></div>
const rev=s.orders.filter(o=>o.status!=='Cancelled').reduce((a,o)=>a+o.total,0)
const chart=Array.from({length:range}).map((_,i)=>{const d=new Date(Date.now()-(range-1-i)*864e5).toDateString();return {d:d.slice(4,10),v:s.orders.filter(o=>new Date(o.date).toDateString()===d&&o.status!=='Cancelled').reduce((a,o)=>a+o.total,0)}})
const save=e=>{e.preventDefault();const p={...ed,price:+ed.price,old:+ed.old,stock:+ed.stock,colors:String(ed.colors).split(',').map(x=>x.trim()).filter(Boolean),sizes:String(ed.sizes).split(',').map(x=>x.trim()).filter(Boolean)}
set(o=>({products:o.products.some(x=>x.id===p.id)?o.products.map(x=>x.id===p.id?p:x):[{...p,rating:4.5,sold:0,created:Date.now()},...o.products]}));setEd(null);toast('Product saved ✓')}
const up=e=>{const r=new FileReader();r.onload=()=>setEd({...ed,img:r.result});r.readAsDataURL(e.target.files[0])}
const list=s.products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())),pages=Math.ceil(list.length/8)
const blank={id:'p'+Date.now(),name:'',price:'',old:'',cat:s.cats[0]?.name,brand:'',stock:10,desc:'',colors:'Black',sizes:'',img:'',featured:false,best:false}
return <div className="grid gap-6 md:grid-cols-[200px_1fr]"><nav className="card flex h-fit gap-1 overflow-x-auto p-2 md:flex-col">{['dashboard','products','orders','categories','users','coupons','banners','settings'].map(x=><button key={x} onClick={()=>setTab(x)} className={'rounded-xl px-3 py-2 text-start capitalize '+(tab===x?'bg-brand text-white':'hover:bg-neutral-100 dark:hover:bg-neutral-800')}>{x}</button>)}</nav>
<div>
{tab==='dashboard'&&<div className="space-y-5"><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[['Revenue',aed(rev)],['Orders',s.orders.length],['Products',s.products.length],['Users',s.users.length]].map(([k,v])=><div key={k} className="card p-4"><p className="text-sm text-neutral-500">{k}</p><p className="text-2xl font-bold text-brand">{v}</p></div>)}</div>
<div className="card h-72 p-4"><div className="mb-2 flex items-center justify-between"><p className="font-semibold">Sales – last {range} days</p><div className="flex gap-1">{[7,30].map(n=><button key={n} onClick={()=>setRange(n)} className={'btn2 !py-1 '+(range===n?'!border-brand !text-brand':'')}>{n}d</button>)}</div></div><ResponsiveContainer width="100%" height="90%"><BarChart data={chart}><XAxis dataKey="d"/><YAxis/><Tooltip/><Bar dataKey="v" fill="#FF6B00" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>
<div className="card p-4"><p className="mb-2 font-semibold">⚠️ Low stock</p>{s.products.filter(p=>p.stock<=5).map(p=><p key={p.id} className="text-sm">{p.name} — <b className="text-red-600">{p.stock} left</b></p>)}</div>
<div className="card p-4"><p className="mb-2 font-semibold">Recent orders</p>{s.orders.slice(0,5).map(o=><p key={o.id} className="flex justify-between text-sm"><span>{o.id} · {o.name}</span><span>{o.status} · {aed(o.total)}</span></p>)}</div></div>}
{tab==='products'&&<div><div className="mb-3 flex gap-2"><input className="inp" placeholder="Search products" value={q} onChange={e=>{setQ(e.target.value);setPg(0)}}/><button className="btn whitespace-nowrap" onClick={()=>setEd(blank)}>+ Add product</button></div>
<div className="card divide-y dark:divide-neutral-800">{list.slice(pg*8,pg*8+8).map(p=><div key={p.id} className="flex items-center gap-3 p-3"><Img src={p.img} className="h-12 w-12 rounded-lg object-cover"/><div className="flex-1 text-sm"><b>{p.name}</b><p className="text-neutral-500">{p.cat} · {aed(p.price)} · stock {p.stock}</p></div>
<button className="btn2" onClick={()=>setEd({...p,colors:p.colors.join(', '),sizes:p.sizes.join(', ')})}>Edit</button><button className="btn2" onClick={()=>{set({products:[{...p,id:'p'+Date.now(),name:p.name+' (Copy)'},...s.products]});toast('Duplicated')}}>Copy</button>
<button className="btn2 !text-red-600" onClick={()=>{if(confirm(`Delete "${p.name}"?`)){set({products:s.products.filter(x=>x.id!==p.id)});toast('Product deleted')}}}>Delete</button></div>)}</div>
<div className="mt-3 flex gap-2">{Array.from({length:pages}).map((_,i)=><button key={i} className={'btn2 '+(i===pg?'!border-brand !text-brand':'')} onClick={()=>setPg(i)}>{i+1}</button>)}</div></div>}
{tab==='orders'&&<div className="space-y-3">{s.orders.map(o=><div key={o.id} className="card flex flex-wrap items-center gap-3 p-4"><div className="flex-1 text-sm"><b>{o.id}</b> · {o.name}, {o.city}<p className="text-neutral-500">{o.items.map(i=>i.qty+'× '+i.name).join(', ')} · {aed(o.total)} · {o.pay}</p></div>
<select className="inp !w-auto dark:bg-neutral-900" value={o.status} onChange={e=>{set({orders:s.orders.map(x=>x.id===o.id?{...x,status:e.target.value}:x)});api('/orders/'+o.id,{method:'PATCH',body:{status:e.target.value}},s.user.token);toast('Status updated')}}>{STATUS.map(x=><option key={x}>{x}</option>)}</select><button className="btn2" onClick={()=>window.print()}>Invoice</button></div>)}</div>}
{tab==='categories'&&<div><form className="mb-3 flex gap-2" onSubmit={e=>{e.preventDefault();const d=new FormData(e.target);set({cats:[...s.cats,{id:'c'+Date.now(),name:d.get('n'),icon:d.get('i')||'🛍️'}]});e.target.reset();toast('Category added')}}><input name="i" className="inp !w-20" placeholder="🙂"/><input name="n" required className="inp" placeholder="Category name"/><button className="btn">Add</button></form>
{s.cats.map(c=><div key={c.id} className="card mb-2 flex items-center justify-between p-3"><span>{c.icon} {c.name}</span><button className="text-red-600" onClick={()=>{set({cats:s.cats.filter(x=>x.id!==c.id)});toast('Deleted')}}>Delete</button></div>)}</div>}
{tab==='users'&&s.users.map(u=><div key={u.id} className="card mb-2 flex items-center gap-2 p-3"><div className="flex-1 text-sm"><b>{u.name}</b> · {u.email} · {u.role}{u.blocked&&' · 🚫 blocked'}</div>
<button className="btn2" onClick={()=>{set({users:s.users.map(x=>x.id===u.id?{...x,blocked:!x.blocked}:x)});api('/users/'+u.id,{method:'PATCH',body:{blocked:!u.blocked}},s.user.token)}}>{u.blocked?'Unblock':'Block'}</button><button className="btn2" onClick={()=>{set({users:s.users.map(x=>x.id===u.id?{...x,role:'admin'}:x)});api('/users/'+u.id,{method:'PATCH',body:{role:'admin'}},s.user.token);toast('Now admin')}}>Make admin</button></div>)}
{tab==='coupons'&&<div><form className="mb-3 grid gap-2 sm:grid-cols-4" onSubmit={e=>{e.preventDefault();const d=new FormData(e.target);set({coupons:[...s.coupons,{code:d.get('c').toUpperCase(),type:'pct',value:+d.get('v'),expiry:d.get('x'),active:true}]});e.target.reset();toast('Coupon created')}}><input name="c" required className="inp" placeholder="CODE"/><input name="v" required type="number" className="inp" placeholder="Discount %"/><input name="x" required type="date" className="inp"/><button className="btn">Create</button></form>
{s.coupons.map(c=><div key={c.code} className="card mb-2 flex items-center justify-between p-3"><span><b>{c.code}</b> · {c.type==='pct'?c.value+'%':aed(c.value)} · expires {c.expiry}</span><button className="btn2" onClick={()=>set({coupons:s.coupons.map(x=>x.code===c.code?{...x,active:!x.active}:x)})}>{c.active?'Deactivate':'Activate'}</button></div>)}</div>}
{tab==='banners'&&<div><form className="mb-3 grid gap-2 sm:grid-cols-4" onSubmit={e=>{e.preventDefault();const d=new FormData(e.target);set({banners:[{id:'b'+Date.now(),title:d.get('t'),img:d.get('i'),link:d.get('l')||'/shop'},...s.banners]});e.target.reset();toast('Banner added – live on Home')}}><input name="t" required className="inp" placeholder="Title"/><input name="i" required className="inp" placeholder="Image URL"/><input name="l" className="inp" placeholder="/shop"/><button className="btn">Add</button></form>
{s.banners.map(b=><div key={b.id} className="card mb-2 flex items-center gap-3 p-3"><Img src={b.img} className="h-14 w-24 rounded-lg object-cover"/><span className="flex-1 text-sm">{b.title}</span><button className="text-red-600" onClick={()=>set({banners:s.banners.filter(x=>x.id!==b.id)})}>Delete</button></div>)}<p className="text-xs text-neutral-500">The newest banner shows on the Home page.</p></div>}
{tab==='settings'&&<div className="card max-w-md space-y-3 p-5"><Field l="Store name" value={s.settings.name} onChange={e=>set({settings:{...s.settings,name:e.target.value}})}/><Field l="Support email" value={s.settings.email} onChange={e=>set({settings:{...s.settings,email:e.target.value}})}/><Field l="Delivery charge (AED)" type="number" value={s.settings.delivery} onChange={e=>set({settings:{...s.settings,delivery:e.target.value}})}/><label className="block text-sm">Logo<input type="file" accept="image/*" className="mt-1 block" onChange={e=>{const f=new FileReader();f.onload=()=>set({settings:{...s.settings,logo:f.result}});f.readAsDataURL(e.target.files[0])}}/></label></div>}
</div>
{ed&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"><form onSubmit={save} className="card max-h-[90vh] w-full max-w-xl space-y-3 overflow-y-auto p-5"><h3 className="text-lg font-bold">Product</h3>
<Field l="Name" required value={ed.name} onChange={e=>setEd({...ed,name:e.target.value})}/>
<div className="grid grid-cols-3 gap-2"><Field l="Price (AED)" type="number" required value={ed.price} onChange={e=>setEd({...ed,price:e.target.value})}/><Field l="Old price" type="number" value={ed.old} onChange={e=>setEd({...ed,old:e.target.value})}/><Field l="Stock" type="number" required value={ed.stock} onChange={e=>setEd({...ed,stock:e.target.value})}/></div>
<div className="grid grid-cols-2 gap-2"><label className="text-sm">Category<select className="inp mt-1 dark:bg-neutral-900" value={ed.cat} onChange={e=>setEd({...ed,cat:e.target.value})}>{s.cats.map(c=><option key={c.id}>{c.name}</option>)}</select></label><Field l="Brand" value={ed.brand} onChange={e=>setEd({...ed,brand:e.target.value})}/></div>
<Field l="Colors (comma separated)" value={ed.colors} onChange={e=>setEd({...ed,colors:e.target.value})}/><Field l="Sizes (comma separated)" value={ed.sizes} onChange={e=>setEd({...ed,sizes:e.target.value})}/>
<textarea className="inp" placeholder="Description" value={ed.desc} onChange={e=>setEd({...ed,desc:e.target.value})}/>
<Field l="Image URL" value={ed.img.startsWith('data:')?'':ed.img} onChange={e=>setEd({...ed,img:e.target.value})}/><input type="file" accept="image/*" onChange={up}/>{ed.img&&<Img src={ed.img} className="h-24 w-24 rounded-xl object-cover"/>}
<label className="mr-4 text-sm"><input type="checkbox" checked={ed.featured} onChange={e=>setEd({...ed,featured:e.target.checked})}/> Featured</label><label className="text-sm"><input type="checkbox" checked={ed.best} onChange={e=>setEd({...ed,best:e.target.checked})}/> Best seller</label>
<div className="flex justify-end gap-2"><button type="button" className="btn2" onClick={()=>setEd(null)}>Cancel</button><button className="btn">Save product</button></div></form></div>}
</div>}

export default function App(){return <Layout><Routes>
<Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/cart" element={<Cart/>}/>
<Route path="/checkout" element={<Checkout/>}/><Route path="/success/:id" element={<Success/>}/><Route path="/login" element={<Login/>}/><Route path="/account" element={<Account/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<Empty icon="🧭" text="Page not found."/>}/></Routes></Layout>}
