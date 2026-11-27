import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
const {Schema,model,models}=mongoose
const M=(n,s)=>models[n]||model(n,new Schema(s,{timestamps:true,minimize:false}))
const User=M('User',{name:String,email:{type:String,unique:true,lowercase:true},password:String,role:{type:String,default:'customer'},blocked:{type:Boolean,default:false}})
const Catalog=M('Catalog',{data:Schema.Types.Mixed})
const Order=M('Order',{oid:String,userId:String,name:String,city:String,pay:String,total:Number,status:{type:String,default:'Pending'},items:Array})
const SECRET=process.env.JWT_SECRET||'dev-secret-change-me'
const pub=u=>({id:String(u._id),name:u.name,email:u.email,role:u.role,blocked:u.blocked})
const sign=u=>jwt.sign({id:String(u._id),role:u.role},SECRET,{expiresIn:'7d'})
const h=f=>(q,r,n)=>f(q,r,n).catch(e=>r.status(500).json({error:e.message}))
const auth=(q,r,n)=>{try{q.u=jwt.verify((q.headers.authorization||'').replace('Bearer ',''),SECRET);n()}catch{r.status(401).json({error:'Please log in again'})}}
const admin=(q,r,n)=>q.u.role==='admin'?n():r.status(403).json({error:'Admin only'})
let conn
const connect=()=>conn||(conn=mongoose.connect(process.env.MONGODB_URI).then(async()=>{
if(!(await User.exists({email:'admin@shop.ae'})))await User.create({name:'Admin',email:'admin@shop.ae',password:await bcrypt.hash('Admin123',10),role:'admin'})
if(!(await User.exists({email:'user@shop.ae'})))await User.create({name:'Demo Customer',email:'user@shop.ae',password:await bcrypt.hash('User1234',10)})
if(!(await Order.countDocuments()))await Order.insertMany([[4599,'Delivered',0],[1299,'Shipped',1],[899,'Pending',1],[2999,'Confirmed',2],[599,'Delivered',4],[1699,'Pending',5]].map(([total,status,d],i)=>({oid:'ORD-'+(1001+i),userId:'demo',name:'Demo Customer',city:'Dubai',pay:'COD',total,status,createdAt:new Date(Date.now()-d*864e5),items:[{id:'p'+i,name:'Sample order',qty:1,price:total}]})))}))
const app=express();app.use(cors(),express.json({limit:'4mb'}))
app.use('/api',async(q,r,n)=>{try{await connect();n()}catch{conn=null;r.status(503).json({error:'Database unavailable'})}})
app.post('/api/auth/signup',h(async(q,r)=>{const {name,email,password}=q.body;if(!name||!email||!password||password.length<6)return r.status(400).json({error:'Name, email and 6+ character password required'})
if(await User.exists({email:email.toLowerCase()}))return r.status(400).json({error:'Email already registered'})
const u=await User.create({name,email,password:await bcrypt.hash(password,10)});r.json({token:sign(u),user:pub(u)})}))
app.post('/api/auth/login',h(async(q,r)=>{const u=await User.findOne({email:String(q.body.email||'').toLowerCase()})
if(!u||!(await bcrypt.compare(q.body.password||'',u.password)))return r.status(401).json({error:'Wrong email or password'})
if(u.blocked)return r.status(403).json({error:'This account is blocked'});r.json({token:sign(u),user:pub(u)})}))
app.get('/api/catalog',h(async(q,r)=>r.json((await Catalog.findOne())?.data||null)))
app.post('/api/catalog',h(async(q,r)=>{if(await Catalog.exists({}))return r.status(409).json({error:'Already seeded'});await Catalog.create({data:q.body});r.json({ok:true})}))
app.put('/api/catalog',auth,admin,h(async(q,r)=>{await Catalog.findOneAndUpdate({},{data:q.body},{upsert:true});r.json({ok:true})}))
app.post('/api/orders',auth,h(async(q,r)=>{const {oid,name,city,pay,total,items}=q.body;await Order.create({oid,name,city,pay,total,items,userId:q.u.id})
const c=await Catalog.findOne();if(c){c.data={...c.data,products:c.data.products.map(p=>{const i=items.find(x=>x.id===p.id);return i?{...p,stock:Math.max(0,p.stock-i.qty),sold:p.sold+i.qty}:p})};c.markModified('data');await c.save()}
r.json({ok:true})}))
app.get('/api/orders',auth,h(async(q,r)=>{const l=await Order.find(q.u.role==='admin'?{}:{userId:q.u.id}).sort('-createdAt').lean();r.json(l.map(o=>({id:o.oid,userId:o.userId,name:o.name,city:o.city,pay:o.pay,total:o.total,status:o.status,items:o.items,date:o.createdAt})))}))
app.patch('/api/orders/:oid',auth,admin,h(async(q,r)=>{await Order.updateOne({oid:q.params.oid},{status:q.body.status});r.json({ok:true})}))
app.get('/api/users',auth,admin,h(async(q,r)=>r.json((await User.find()).map(pub))))
app.patch('/api/users/:id',auth,admin,h(async(q,r)=>{const p={};if('blocked' in q.body)p.blocked=!!q.body.blocked;if(q.body.role==='admin')p.role='admin';await User.findByIdAndUpdate(q.params.id,p);r.json({ok:true})}))
export default app
