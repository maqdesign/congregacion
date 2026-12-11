import test from "node:test";
import assert from "node:assert/strict";
import {onRequest} from "../functions/api/qa/piloto-avisos.js";

const origin="https://private.mi-congregacion-preview.pages.dev";
const path="/api/qa/piloto-avisos";
const call=(method="GET",token="",from=origin,url=origin+path)=>onRequest({request:new Request(url,{method,headers:{origin:from,...(token&&{authorization:"Bearer "+token})}})});
test("private Pages preview serves a self-contained fixture login, no real credentials upstream",async()=>{
  const r=await call();
  assert.equal(r.status,200);
  assert.match(r.headers.get("cache-control"),/private, no-store/);
  assert.match(r.headers.get("content-security-policy"),/connect-src 'self';/);
  assert.match(r.headers.get("content-security-policy"),/script-src 'sha256-[\w+/=]+'/);
  const html=await r.text();
  assert.match(html,/No introduzcas tu contraseña real/);
  assert.doesNotMatch(html,/supabase\.co|esm\.sh/);
});
test("pilot returns only one fixture from each source even on repeat reads",async()=>{
  for(let i=0;i<2;i++){
    const r=await call("POST","qa.fixture.authorized");
    assert.equal(r.status,200);
    const rows=await r.json();
    assert.deepEqual(rows.map(x=>x.source),["reuniones","servicio"]);
    assert.ok(rows.every(x=>/ficticio/.test(x.message)));
  }
});
test("session and origin gates reject invalid and unapproved accounts",async()=>{
  assert.equal((await call("POST")).status,401);
  assert.equal((await call("POST","qa.fixture.invalid")).status,401);
  assert.equal((await call("POST","qa.fixture.denied")).status,403);
  assert.equal((await call("POST","qa.fixture.authorized","https://other.example")).status,404);
  assert.equal((await call("PUT","qa.fixture.authorized")).status,404);
});
test("fixture is never available on the official host or unexpected paths",async()=>{
  for(const url of ["https://congregacion.holoteles.app"+path,origin+path+"?next=1",origin+"/other"])
    assert.equal((await call("GET","",origin,url)).status,404);
});
