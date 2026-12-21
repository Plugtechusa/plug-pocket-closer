// Production build DOM smoke test. No live authentication or paid API calls.
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {createRequire} from "node:module";
const {JSDOM,VirtualConsole}=createRequire(import.meta.url)("jsdom");
const errors=[],vc=new VirtualConsole();vc.on("jsdomError",e=>errors.push(e.message));
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:"https://demo.example.test",runScripts:"outside-only",pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window;Object.defineProperty(w,"crypto",{value:globalThis.crypto});w.scrollTo=()=>{};w.fetch=async()=>{throw Error("Network call in owner demo")};
const main=(await readdir(new URL("../build/static/js/",import.meta.url))).find(s=>/^main\..*\.js$/.test(s));w.eval(await readFile(new URL("../build/static/js/"+main,import.meta.url),"utf8"));
const wait=()=>new Promise(r=>setTimeout(r,35));
const click=async name=>{const b=[...w.document.querySelectorAll("button")].find(b=>b.textContent.trim()===name);assert.ok(b,"button "+name);b.click();await wait();};
const has=s=>assert.ok(w.document.body.textContent.includes(s),"Missing "+s+" "+w.document.body.textContent.slice(0,400));
try{
 await wait();await click("Platform owner");await click("Explore owner demo");has("FICTIONAL OWNER DEMO");has("$698.00");has("Priority work");
 await click("Dealerships");has("Summit Motors (Demo)");await click("Applications");has("Silver Ridge Toyota (Demo)");
 const review=w.document.querySelector(".owner-review");assert.ok(review);
 await click("Billing");has("Monthly order records");await click("AI & training");has("$5.70");await click("Support");has("Review manager onboarding");await click("Overview");has("Platform status");
 await click("Back to Pocket Closer");has("Register My Dealership");assert.deepEqual(errors,[]);
 console.log("Owner demo navigation and original landing passed.");
}finally{w.close();}
