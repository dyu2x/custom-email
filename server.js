import express from 'express';
import session from 'express-session';
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';

const app=express();
app.use(express.json({limit:'15mb'}));
app.use(express.static('public'));
app.use(session({secret:process.env.SESSION_SECRET||'change-me-now',resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true'}}));
const brand=process.env.BRAND_NAME||'Mesina Farms Webmail';
const imapOptions=(u,p)=>({host:process.env.IMAP_HOST||'imap.purelymail.com',port:+(process.env.IMAP_PORT||993),secure:true,auth:{user:u,pass:p},logger:false});
app.get('/api/config',(req,res)=>res.json({brand}));
app.post('/api/login',async(req,res)=>{
 const {email,password}=req.body||{};
 if(!email||!password)return res.status(400).json({error:'Email and password required'});
 const c=new ImapFlow(imapOptions(email,password));
 try{await c.connect();await c.logout();req.session.mail={email,password};res.json({email});}
 catch(e){res.status(401).json({error:'Mailbox authentication failed. Check your email and password.'});}
});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
function requireAuth(req,res,next){if(!req.session.mail)return res.status(401).json({error:'Please sign in'});next();}
app.get('/api/folders',requireAuth,async(req,res)=>{
 const c=new ImapFlow(imapOptions(req.session.mail.email,req.session.mail.password));
 try{await c.connect();const folders=[];for await(const f of c.list())folders.push({name:f.name,path:f.path});await c.logout();res.json(folders);}
 catch(e){res.status(502).json({error:'Could not load folders'});}
});
app.get('/api/messages',requireAuth,async(req,res)=>{
 const folder=req.query.folder||'INBOX',limit=Math.min(100,Math.max(1,+(req.query.limit||30)));
 const c=new ImapFlow(imapOptions(req.session.mail.email,req.session.mail.password));
 try{await c.connect();let rows=[];await c.mailboxOpen(folder);for await(const m of c.fetch(`${Math.max(1,c.mailbox.exists-limit+1)}:*`,{envelope:true,flags:true,uid:true})){rows.push({uid:m.uid,subject:m.envelope?.subject||'(no subject)',from:m.envelope?.from?.[0]?.address||'',date:m.envelope?.date,seen:m.flags?.has('\\Seen')});}await c.logout();res.json(rows.reverse());}
 catch(e){res.status(502).json({error:'Could not load messages'});}
});
app.post('/api/send',requireAuth,async(req,res)=>{
 const {to,subject,text}=req.body||{};
 if(!to)return res.status(400).json({error:'Recipient required'});
 try{const tx=nodemailer.createTransport({host:process.env.SMTP_HOST||'smtp.purelymail.com',port:+(process.env.SMTP_PORT||465),secure:true,auth:{user:req.session.mail.email,pass:req.session.mail.password}});
 await tx.sendMail({from:req.session.mail.email,to,subject:subject||'',text:text||''});res.json({ok:true});}
 catch(e){res.status(502).json({error:'Message could not be sent'});}
});
app.get('*',(req,res)=>res.sendFile(process.cwd()+'/public/index.html'));
app.listen(+(process.env.PORT||3000),()=>console.log(`${brand} listening`));
