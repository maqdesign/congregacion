
import {createHash} from 'node:crypto';
const mode='read';
const host='congregacion.holoteles.app';
const zh='https://'+host;
const provider='https://hghpliyjctmctjgrrbcs.supabase.co';
const publicKey='sb_publishable_Ii3Stg7gugiXkuELmXAeiQ__ZkImURs';
const path='/api/qa/piloto-avisos';
const logicalId='reuniones-aviso-piloto-v1';
const dry=globalThis.process?.env?.HOLOTELES_QA_PAUSED==='1';
const title=mode==='publish'?'Reuniones':'Mi Congregación';
const text=mode==='publish'?'Envía un aviso ficticio a la bandeja de Mi Congregación. No envía correos ni cambia el programa.':'Recibe los avisos ficticios de Reuniones y Servicio. Este piloto no abre los datos privados de la congregación.';
const style=`*{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#202927;font:17px/1.5 system-ui}main{max-width:37rem;margin:7vh auto;padding:1.5rem}h1{margin:.25rem 0;font-size:clamp(1.8rem,9vw,3rem);line-height:1.1}p{max-width:48ch}.eyebrow{font-weight:700;font-size:.85rem;letter-spacing:.06em;color:#35604b}form,#panel{background:#fff;border:1px solid #d6dbd0;border-radius:12px;padding:1.25rem;margin-top:1.25rem}label{display:block;margin-bottom:.75rem;font-weight:600}input,button{font:inherit;min-height:46px;border-radius:7px}input{display:block;width:100%;border:1px solid #7c8c82;padding:.55rem;margin-top:.35rem}button{background:#244d39;color:#fff;border:0;padding:.55rem .9rem;cursor:pointer;margin:.25rem .45rem .25rem 0}button:disabled{opacity:.65;cursor:wait}a{color:#194b37}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #bc6035;outline-offset:3px}ul{padding-left:1.2rem}#status{min-height:1.5em}[hidden]{display:none}@media(prefers-color-scheme:dark){body{background:#171f1c;color:#eaf0e9}form,#panel{background:#222b26;border-color:#5a6860}.eyebrow,a{color:#a8ddbe}input{background:#151d18;color:#eff7f0;border-color:#84938a}button{background:#365f48}}`;
const client=`
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.90.0';
const mode=${JSON.stringify(mode)},endpoint=${JSON.stringify(path)};
const client=createClient(${JSON.stringify(provider)},${JSON.stringify(publicKey)},{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const $=id=>document.getElementById(id);
const status=t=>{$('status').textContent=t};
let activeSession=null, generation=0;
function reset(){
 generation++;activeSession=null;$('notice').replaceChildren();$('panel').hidden=true;$('form').hidden=false;$('pass').value='';
}
async function send(){
 if(!activeSession)return;const ticket=++generation;$('notice').replaceChildren();$('run').disabled=true;
 status(mode==='publish'?'Enviando…':'Consultando avisos…');
 try {
  const response=await fetch(endpoint,{method:'POST',headers:{authorization:'Bearer '+activeSession.access_token},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
  if(ticket!==generation)return;
  if(response.status===401){reset();status('La sesión terminó. Vuelve a entrar con tu cuenta de prueba.');return}
  if(response.status===403){reset();status('Esta cuenta no tiene acceso al piloto.');return}
  if(!response.ok)throw Error('unavailable');
  const result=await response.json();
  if(ticket!==generation)return;
  if(mode==='publish'){status('Aviso de prueba enviado. Los reintentos no lo duplican.');return}
  if(!Array.isArray(result))throw Error('invalid');
  status(result.length===1?'Un aviso recibido.':result.length===2?'Dos avisos recibidos.':'Todavía no hay avisos de prueba.');
  for(const row of result){const li=document.createElement('li');const tag=document.createElement('strong');tag.textContent=row.source==='servicio'?'Servicio: ':'Reuniones: ';li.append(tag,document.createTextNode(row.title+' · '+row.message));$('notice').append(li)}
 }catch{if(ticket===generation)status('El piloto no está disponible en este momento.')}
 finally{if(ticket===generation)$('run').disabled=false}
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();const ticket=++generation;$('enter').disabled=true;status('Verificando tu Cuenta Holoteles…');
 try{
  const {data,error}=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('pass').value});
  if(ticket!==generation)return;
  if(error||!data?.session?.access_token){status('No se pudo iniciar sesión. Usa tu cuenta de prueba.');return}
  activeSession=data.session;$('form').hidden=true;$('panel').hidden=false;$('run').disabled=false;
  if(mode==='read')void send();else status('Sesión de prueba iniciada. El servidor comprobará el permiso de envío.');
 }catch{if(ticket===generation)status('No se pudo iniciar sesión.')}
 finally{$('pass').value='';$('enter').disabled=false}
});
$('run').addEventListener('click',send);
$('leave').addEventListener('click',async()=>{
 reset();$('enter').disabled=true;status('Cerrando la sesión del piloto…');
 try{await client.auth.signOut({scope:'local'})}finally{$('enter').disabled=false;status('Sesión del piloto cerrada.')}
});
`;
const digest=s=>createHash('sha256').update(s).digest('base64');
const doc=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} · Piloto de avisos</title><style>${style}</style></head><body><main><div class="eyebrow">HOLOTELES · PILOTO PRIVADO</div><h1>${title}</h1><p>${text}</p><form id="form"><label>Correo de la cuenta de prueba<input id="email" type="email" autocomplete="username" required maxlength="254"></label><label>Contraseña Holoteles<input id="pass" type="password" autocomplete="current-password" required maxlength="256"></label><button id="enter" type="submit">Entrar al piloto</button></form><section id="panel" hidden><button id="run">${mode==='publish'?'Enviar aviso de prueba':'Actualizar avisos'}</button><button id="leave">Cerrar sesión del piloto</button><ul id="notice" aria-label="Avisos de prueba"></ul></section><p id="status" role="status" aria-live="polite"></p><a href="/">Volver a ${title}</a></main><script type="module">${client}</script></body></html>`;
const json=(res,status,d)=>res.status(status).json(d);
const unavailable=(res,status)=>json(res,status,{status:status===401?'sign-in-required':status===403?'not-authorized':'unavailable'});
async function bounded(response) {
 if(!response.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw Error('invalid');
 const reader=response.body?.getReader();if(!reader)throw Error('invalid');
 let count=0;const parts=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>16384)throw Error('too large');parts.push(value)}}finally{void reader.cancel().catch(()=>{});reader.releaseLock()}
 return JSON.parse(Buffer.concat(parts).toString('utf8'));
}
function notice(x){
 if(x?.id!==logicalId||typeof x.publishedAt!=='string'||!Number.isFinite(Date.parse(x.publishedAt)))throw Error('invalid');
 return {id:logicalId,publishedAt:x.publishedAt}
}
export async function run(req,res,fetchImpl=fetch){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 const url=new URL(req.url,zh);
 if(req.headers.host!==host||url.origin!==zh||url.pathname!==path||url.search||dry)return unavailable(res,404);
 if(req.method==='GET'){
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Content-Security-Policy',`default-src 'none'; script-src 'sha256-${digest(client)}' https://esm.sh; style-src 'sha256-${digest(style)}'; connect-src 'self' ${provider}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`);
  return res.status(200).send(doc);
 }
 if(req.method!=='POST'||req.headers.origin!==zh||req.headers['sec-fetch-site']==='cross-site')return unavailable(res,404);
 if(req.headers['content-length']&&!/^0$/.test(req.headers['content-length'])||req.headers['transfer-encoding'])return unavailable(res,400);
 const auth=req.headers.authorization;
 if(typeof auth!=='string'||auth.length>4200||!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(auth))return unavailable(res,401);
 const headers={authorization:auth,apikey:publicKey,accept:'application/json'};
 const opt={headers,signal:AbortSignal.timeout(5500),redirect:'error',cache:'no-store'};
 try {
  const user=await fetchImpl(provider+'/auth/v1/user',opt);
  if(user.status===401||user.status===403)return unavailable(res,401);
  if(!user.ok)return unavailable(res,503);
  const account=await bounded(user);
  if(!account?.id)return unavailable(res,401);
  const fetchNotices=route=>fetchImpl(provider+'/rest/v1/rpc/holoteles_qa_'+route,{...opt,method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});
  let upstream=await fetchNotices('list_pilot_notices_v2');
  if(upstream.status===404){void upstream.body?.cancel().catch(()=>{});upstream=await fetchNotices('list_reuniones_notices_v1')}
  if([401,403].includes(upstream.status))return unavailable(res,upstream.status);
  if(!upstream.ok)return unavailable(res,503);
  const payload=await bounded(upstream);
  if(!Array.isArray(payload)||payload.length>2||new Set(payload.map(x=>x?.id)).size!==payload.length)return unavailable(res,503);
  const items=payload.map(x=>{
   if(typeof x?.publishedAt!=='string'||!Number.isFinite(Date.parse(x.publishedAt)))throw Error('invalid');
   if(x.id===logicalId&&x.source==='reuniones')return {...notice(x),source:'reuniones',title:'Prueba de conexión',message:'Aviso ficticio de Reuniones. No cambia el programa de la congregación.'};
   if(x.id==='servicio-aviso-piloto-v1'&&x.source==='servicio')return {id:x.id,source:'servicio',title:'Salida al ministerio (prueba)',message:'Aviso ficticio de Servicio. No convoca ni notifica a la congregación.',publishedAt:x.publishedAt};
   throw Error('invalid');
  });
  return json(res,200,items);
 }catch{return unavailable(res,503)}
}
export default function handler(req,res){return run(req,res)}

