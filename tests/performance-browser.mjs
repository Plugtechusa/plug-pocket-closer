// Requires local Playwright + Chromium and npm run build; start a local static
// server at BASE_URL first. Tests the isolated demo only (no service credentials).
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium",args:["--no-sandbox"]});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on("pageerror",e=>errors.push(e.message));
const base=process.env.BASE_URL||"http://localhost:8765";
try{
 await page.goto(base);await page.getByRole("button",{name:"Dealership Performance"}).click();
 await page.getByRole("button",{name:"Explore Demo Workspace"}).click();
 await page.getByRole("heading",{name:"Team Performance"}).waitFor();
 assert.equal(await page.getByText("DEMO WORKSPACE").count(),1);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+"/desktop.png",fullPage:true});
 await page.getByRole("button",{name:"Team",exact:true}).click();await page.getByLabel("Team name").fill("Internet Sales");await page.getByRole("button",{name:"Create Team",exact:true}).click();await page.getByRole("heading",{name:"Internet Sales",exact:true}).waitFor();
 await page.getByLabel("Full name").fill("Taylor Demo");await page.getByLabel("Email",{exact:true}).fill("taylor@example.test");await page.getByRole("radio",{name:"Internet Sales"}).check();await page.getByRole("button",{name:"Create Invitation"}).click();
 await page.getByRole("button",{name:"Simulate acceptance"}).click();await page.getByText("Taylor Demo",{exact:true}).first().waitFor();
 await page.getByRole("button",{name:"Assignments",exact:true}).click();
 await page.getByRole("button",{name:"Generate development plan"}).waitFor();
 await page.getByRole("checkbox",{name:"Taylor Demo"}).check();await page.getByRole("button",{name:"Generate development plan"}).click();
 await page.getByRole("heading",{name:"Baseline knowledge check — Prospecting"}).waitFor();
 await page.getByRole("button",{name:"Message Board",exact:true}).click();
 await page.getByRole("button",{name:"New post"}).click();await page.getByLabel("Subject").fill("Test team announcement");await page.getByLabel("Message",{exact:true}).fill("Practice discovery before presenting a vehicle.");await page.getByLabel("Require acknowledgment").check();await page.getByRole("button",{name:"Publish message"}).click();await page.getByRole("heading",{name:"Test team announcement"}).waitFor();
 await page.getByRole("button",{name:"Playbook",exact:true}).click();await page.getByRole("button",{name:"New script"}).click();
 await page.getByLabel("Script title").fill("Approved practice script");await page.getByLabel("Script / strategy").fill("Ask what matters most before presenting a vehicle.");await page.getByRole("button",{name:"Save Draft"}).click();
 const article=page.locator("article").filter({has:page.getByRole("heading",{name:"Approved practice script"})});await article.waitFor();
 page.once("dialog",dialog=>dialog.accept());await article.getByRole("button",{name:"Approve version"}).click();await article.getByText("approved",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Settings",exact:true}).click();await page.getByLabel("Dealership name").fill("Summit Motors — Test");await page.getByRole("button",{name:"Save Dealership Settings"}).click();await page.getByRole("heading",{name:"Summit Motors — Test"}).waitFor();
 await page.getByLabel("Explore as").selectOption({label:"Taylor Demo — Sales Staff"});
 await page.getByRole("heading",{name:"My Development"}).waitFor();assert.equal(await page.getByRole("button",{name:"Settings",exact:true}).count(),0);
 await page.getByRole("button",{name:"Message Board",exact:true}).click();const post=page.locator("article").filter({has:page.getByRole("heading",{name:"Test team announcement"})});
 await post.getByRole("button",{name:"Acknowledge",exact:true}).click();await post.getByRole("button",{name:"Acknowledged ✓"}).waitFor();
 await page.getByRole("button",{name:"My Tasks",exact:true}).click();
 let assigned=page.locator("section").filter({has:page.getByRole("heading",{name:"Baseline knowledge check — Prospecting"})});await assigned.getByRole("button",{name:"Open assignment"}).click();
 await page.getByRole("button",{name:"Start Assessment"}).click();
 for(const field of await page.locator("fieldset").all())await field.getByRole("radio").first().check();
 await page.getByRole("button",{name:"Submit for Scoring"}).click();await page.getByRole("heading",{name:/Knowledge score:/}).waitFor();
 await page.getByRole("button",{name:"My Tasks",exact:true}).click();await page.locator("section").filter({has:page.getByRole("heading",{name:"Baseline knowledge check — Prospecting"})}).getByText(/Due .* · Complete/).waitFor();
 await page.getByRole("button",{name:"Playbook",exact:true}).click();await page.getByRole("heading",{name:"Approved practice script"}).waitFor();
 assert.equal(await page.getByRole("heading",{name:"New model fact-check checklist"}).count(),0);
 await page.setViewportSize({width:390,height:844});await page.getByRole("button",{name:"My Progress",exact:true}).click();await page.getByRole("heading",{name:"My Development"}).waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"mobile horizontal overflow");
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+"/mobile.png",fullPage:true});
 assert.deepEqual(errors,[]);
 console.log("Passed desktop/mobile demo: team creation, member invite, 30-day plan, announcements/acknowledgment, script approval, settings, assigned knowledge assessment, role isolation and mobile width.");
 // Academy demo still accessible via the original landing route.
 await page.getByRole("button",{name:"Back to Academy"}).click();await page.getByRole("button",{name:"Start Training"}).click();await page.getByRole("button",{name:"Try Demo"}).click();
 await page.getByRole("button",{name:"Live Simulator"}).click();await page.getByRole("heading",{name:"Live Simulator"}).waitFor();
 console.log("Original Academy demo and Live Simulator still work.");
}finally{await browser.close();}
