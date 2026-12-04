import { assets } from './assets.js';
import { saveRSVP } from './database.js';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/rsvp'){
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(request.headers.get('Origin')!==url.origin)return json({error:'Invalid origin'},403);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
  try{
   const raw=await request.text();if(raw.length>4096)return json({error:'Request too large'},413);
   let data;try{data=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
   if(!data||typeof data!=='object'||Array.isArray(data)||data.website)return json({error:'Invalid response'},400);
   const name=typeof data.name==='string'?data.name.trim():'';
   if(!name||name.length>120||!['yes','no'].includes(data.attendance)||!Number.isInteger(data.guests)||data.guests<0||data.guests>10||!/^[-a-f0-9]{36}$/i.test(data.id||''))return json({error:'Please check your response'},400);
   if(data.attendance==='yes'&&data.guests<1)return json({error:'Please select your party size'},400);
   const result=await saveRSVP(env,{id:data.id,name,attendance:data.attendance,guests:data.attendance==='yes'?data.guests:0});
   if(!result.success)throw new Error('RSVP save failed');return json({ok:true});
  }catch(error){console.error('RSVP save failed',error.name);return json({error:'Unable to save your response. Please try again.'},503)}
 }
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const path=url.pathname==='/'?'/index.html':url.pathname;
 const asset=assets[path];if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
 return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':asset.type,'Cache-Control':path==='/index.html'?'no-cache':'public, max-age=3600','X-Content-Type-Options':'nosniff'}});
}};
