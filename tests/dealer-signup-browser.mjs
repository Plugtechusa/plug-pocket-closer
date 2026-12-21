// DOM integration smoke test on the production build, with no real auth or requests.
// Use a real browser for responsive layout and authenticated flow acceptance.
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {createRequire} from "node:module";
const {JSDOM,VirtualConsole}=createRequire(import.meta.url)("jsdom");
const errors=[],consoleEvents=new VirtualConsole();consoleEvents.on("jsdomError",e=>errors.push(e.message));
const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:"https://demo.example.test",runScripts:"outside-only",pretendToBeVisual:true,virtualConsole:consoleEvents});
const w=dom.window;
Object.defineProperty(w,"crypto",{value:globalThis.crypto});
w.fetch=async()=>{throw Error("Unexpected network call during demo")};
w.scrollTo=()=>{};
const script=(await readdir(new URL("../build/static/js/",import.meta.url))).find(s=>/^main\..*\.js$/.test(s));assert.ok(script);
w.eval(await readFile(new URL("../build/static/js/"+script,import.meta.url),"utf8"));
const delay=()=>new Promise(r=>setTimeout(r,35));
const click=async name=>{const button=[...w.document.querySelectorAll("button")].find(b=>b.textContent.trim()===name);assert.ok(button,"Missing button: "+name);button.click();await delay()};
const has=txt=>assert.ok(w.document.body.textContent.includes(txt),"Expected "+txt+"; DOM: "+w.document.body.textContent.slice(0,500)+"; errors: "+errors.join("; "));
try{
 await delay();
 await click("Register My Dealership");await click("Try signup demo");
 has("Tell us about your dealership");await click("Continue");has("Configure your training");await click("Continue");
 has("Choose your program");has("$2,389.00");await click("Continue");has("Build your organization");has("New Car Manager");has("BDC Staff");await click("Continue");has("Review your registration");
 const check=w.document.querySelector(".dealer-authority input");assert.ok(check);check.click();await delay();
 await click("Complete demo registration");has("Your demo dealership is ready");
 await click("Open my demo dealership");has("Your new dealership setup");has("Summit Auto Group");
 await click("Return to sample dealership");has("Summit Motors");
 assert.deepEqual(errors,[]);console.log("Passed all five signup steps, pricing, fictional workspace and standard demo isolation (production build DOM).");
}finally{w.close();}
