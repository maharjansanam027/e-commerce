import {createContext,useContext,useEffect,useState,useCallback,useRef} from 'react'
const Ctx=createContext()
export const useStore=()=>useContext(Ctx)
const API=import.meta.env.VITE_API_URL||'/api'
export async function api(path,{method='GET',body}={},token){try{const r=await fetch(API+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()}}catch{return null}}
const CK=['products','cats','coupons','banners','settings']
const catOf=o=>Object.fromEntries(CK.map(k=>[k,o[k]]))
const U=id=>`https://images.unsplash.com/photo-${id}?w=700&q=80`
const raw=[
['iPhone 16 Pro 256GB','Apple','Phones',4599,4999,'1511707171634-5f897ff02aa9',25],
['Samsung Galaxy S24 Ultra','Samsung','Phones',4199,4699,'1610945415295-d9bbf067e59c',18],
['Google Pixel 9','Google','Phones',2999,3299,'1598327105666-5b89351aff97',30],
['MacBook Air M3 13"','Apple','Laptops',4499,4899,'1517336714731-489689fd1ca8',12],
['Dell XPS 15','Dell','Laptops',6299,6899,'1496181133206-80ce9b88a853',8],
['Lenovo ThinkPad X1','Lenovo','Laptops',5499,5999,'1593642632823-8f785ba67e45',3],
['Sony WH-1000XM5','Sony','Audio',1299,1499,'1583394838336-acd977736f90',40],
['AirPods Pro 2','Apple','Audio',899,999,'1606220588913-b3aacb4d2f46',55],
['JBL Flip 6 Speaker','JBL','Audio',449,549,'1608043152269-423dbba4e7e1',60],
['Bose QuietComfort','Bose','Audio',1199,1399,'1505740420928-5e560c06d30e',2],
['Nike Air Max 270','Nike','Fashion',599,749,'1542291026-7eec264c27ff',45],
['Adidas Ultraboost','Adidas','Fashion',649,799,'1491553895911-0055eca6402d',38],
['Puma RS-X','Puma','Fashion',429,529,'1560343090-f0409e92791a',50],
['Ray-Ban Aviator','Ray-Ban','Fashion',699,799,'1572635196237-14b3f281503f',22],
['Apple Watch Series 9','Apple','Watches',1699,1899,'1546868871-7041f2a55e12',27],
['Casio G-Shock','Casio','Watches',549,649,'1523275335684-37898b6baf30',33],
['Samsung Galaxy Watch 6','Samsung','Watches',1099,1299,'1579586337278-3befd40fd17a',19],
['Logitech MX Master 3S','Logitech','Home',429,499,'1527864550417-7fd91fc51a46',44],
['Dyson Airwrap','Dyson','Home',2199,2499,'1522338242992-e1a54906a8da',9],
['Philips Air Fryer XXL','Philips','Home',699,899,'1585515320310-259814833e62',16],
['Canon EOS R50','Canon','Phones',3299,3699,'1516035069371-29a1b244cc32',7],
['iPad Air M2','Apple','Laptops',2599,2899,'1544244015-0df4b3ffc6b0',21]]
const products=raw.map((r,i)=>({id:'p'+i,name:r[0],brand:r[1],cat:r[2],price:r[3],old:r[4],img:U(r[5]),stock:r[6],
rating:+(4+((i*7)%10)/10).toFixed(1),sold:100+((i*53)%400),created:i,colors:['Black','Silver','Blue'],
sizes:r[2]==='Fashion'?['40','42','44']:[],featured:i%3===0,best:i%4===0,
desc:`Genuine ${r[1]} ${r[0]} with 1-year UAE warranty, free returns within 14 days and fast delivery across the Emirates.`}))
const day=n=>new Date(Date.now()-n*864e5).toISOString()
const seed={products,
cats:['Phones','Laptops','Audio','Fashion','Watches','Home'].map((n,i)=>({id:'c'+i,name:n,icon:['📱','💻','🎧','👟','⌚','🏠'][i]})),
orders:[0,1,1,2,3,4,5,6].map((d,i)=>({id:'ORD-'+(1001+i),userId:'u2',name:'Demo Customer',city:'Dubai',pay:'COD',status:['Delivered','Shipped','Pending','Confirmed','Delivered','Pending','Delivered','Shipped'][i],date:day(d),total:[1299,4599,899,2999,599,1699,449,4199][i],items:[{id:'p'+i,name:products[i].name,img:products[i].img,price:products[i].price,qty:1}]})),
users:[{id:'u1',name:'Admin',email:'admin@shop.ae',password:'Admin123',role:'admin',blocked:false},{id:'u2',name:'Demo Customer',email:'user@shop.ae',password:'User1234',role:'customer',blocked:false}],
coupons:[{code:'WELCOME10',type:'pct',value:10,active:true,expiry:'2030-12-31'},{code:'UAE50',type:'flat',value:50,active:true,expiry:'2030-12-31'}],
banners:[{id:'b1',title:'Mega Electronics Sale – up to 30% off',link:'/shop',img:'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1400&q=80'}],
settings:{name:'Souq.ae',email:'support@souq.ae',delivery:15},
cart:[],wish:[],user:null,lang:'en',dark:false,reviews:{}}
const T={ar:{Shop:'تسوق','Add to cart':'أضف إلى السلة',Cart:'السلة',Login:'دخول',Checkout:'الدفع','Place order':'تأكيد الطلب',Search:'بحث','Featured':'منتجات مميزة','Best Sellers':'الأكثر مبيعاً','Flash Sale':'تخفيضات سريعة',Wishlist:'المفضلة',Logout:'خروج',Total:'الإجمالي',Subtotal:'المجموع الفرعي',Delivery:'التوصيل',Free:'مجاني',Apply:'تطبيق','My Orders':'طلباتي'}}
export function StoreProvider({children}){
const [s,setS]=useState(()=>{try{const x=JSON.parse(localStorage.getItem('souq'));return x?{...seed,...x}:seed}catch{return seed}})
const [toasts,setT]=useState([])
useEffect(()=>{localStorage.setItem('souq',JSON.stringify(s))},[s])
useEffect(()=>{document.documentElement.classList.toggle('dark',s.dark);document.documentElement.dir=s.lang==='ar'?'rtl':'ltr'},[s.dark,s.lang])
const set=useCallback(p=>setS(o=>({...o,...(typeof p==='function'?p(o):p)})),[])
const toast=useCallback(m=>{const id=Math.random();setT(t=>[...t,{id,m}]);setTimeout(()=>setT(t=>t.filter(x=>x.id!==id)),2500)},[])
const loaded=useRef(false)
useEffect(()=>{(async()=>{const r=await api('/catalog');if(r?.status===200){if(r.data)set(r.data);else await api('/catalog',{method:'POST',body:catOf(s)});loaded.current=true}})()},[])
useEffect(()=>{if(s.user?.role==='admin')return;const i=setInterval(async()=>{const r=await api('/catalog');if(r?.status===200&&r.data)set(r.data)},10000);return()=>clearInterval(i)},[s.user?.role])
useEffect(()=>{if(!loaded.current||s.user?.role!=='admin'||!s.user.token)return;const i=setTimeout(()=>api('/catalog',{method:'PUT',body:catOf(s)},s.user.token),800);return()=>clearTimeout(i)},[s.products,s.cats,s.coupons,s.banners,s.settings])
useEffect(()=>{const tk=s.user?.token;if(!tk)return;const f=async()=>{const r=await api('/orders',{},tk);if(r?.status===200&&Array.isArray(r.data))set({orders:r.data});if(s.user.role==='admin'){const u=await api('/users',{},tk);if(u?.status===200&&Array.isArray(u.data))set({users:u.data})}};f();const i=setInterval(f,8000);return()=>clearInterval(i)},[s.user?.token])
const t=k=>(s.lang==='ar'&&T.ar[k])||k
const sub=s.cart.reduce((a,i)=>a+i.price*i.qty,0)
return <Ctx.Provider value={{s,set,toast,toasts,t,sub}}>{children}</Ctx.Provider>}
export const aed=n=>`AED ${Number(n).toLocaleString()}`
