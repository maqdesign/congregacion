import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequest } from "../functions/api/dev/membership-status.js";

const routes=JSON.parse(readFileSync(new URL("../app/_routes.json",import.meta.url),"utf8"));
test("the hosting branch does not trigger an additional Vercel deployment",()=>{
 const config=JSON.parse(readFileSync(new URL("../app/vercel.json",import.meta.url),"utf8"));
 assert.deepEqual(config.git.deploymentEnabled,{"chore/cloudflare-pages-private-preview-20261112":false});
});

test("Pages invokes Functions only for the DEV membership diagnostic and QA fixture",()=>{
 assert.equal(routes.version,1);
 assert.deepEqual(routes.include,["/api/dev/membership-status", "/api/qa/piloto-avisos"]);
 assert.deepEqual(routes.exclude,[]);
});

test("Cloudflare adapter rejects unauthenticated reads without querying Core",async()=>{
 const request=new Request("https://private-preview.example/api/dev/membership-status",{method:"GET"});
 const response=await onRequest({request});
 assert.equal(response.status,401);
 assert.equal(response.headers.get("cache-control"),"no-store, private");
 assert.equal(response.headers.get("referrer-policy"),"strict-origin-when-cross-origin");
 assert.equal(response.headers.get("x-frame-options"),"DENY");
 assert.equal(response.headers.get("permissions-policy"),"camera=(), microphone=(), geolocation=()");
 assert.equal(response.headers.get("vary"),"Authorization");
 assert.deepEqual(await response.json(),{state:"signed_out"});
});

test("Cloudflare adapter rejects unsupported HTTP methods",async()=>{
 const request=new Request("https://private-preview.example/api/dev/membership-status",{method:"POST"});
 const response=await onRequest({request});
 assert.equal(response.status,405);
 assert.equal(response.headers.get("allow"),"GET");
 assert.deepEqual(await response.json(),{state:"unavailable"});
});

test("Pages adapter cannot grant private agenda access",()=>{
 const source=readFileSync(new URL("../app/api/dev/membership-status.mjs",import.meta.url),"utf8");
 assert.match(source,/privateAccess:false/);
 const bridge=readFileSync(new URL("../functions/api/dev/membership-status.js",import.meta.url),"utf8");
 assert.doesNotMatch(bridge,/service_role|privateAccess:true|allowProduction:true/);
});

test("Cloudflare static headers preserve baseline browser protections",()=>{
 const headers=readFileSync(new URL("../app/_headers",import.meta.url),"utf8");
 for(const header of ["X-Content-Type-Options: nosniff","Referrer-Policy: strict-origin-when-cross-origin","X-Frame-Options: DENY","Permissions-Policy: camera=(), microphone=(), geolocation=()","Cache-Control: no-cache"]){
  assert.ok(headers.includes(header),`Missing Pages header: ${header}`);
 }
});
