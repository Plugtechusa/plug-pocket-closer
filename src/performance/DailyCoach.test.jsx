/** @jest-environment jsdom */
import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {Simulate} from "react-dom/test-utils";
import DailyCoach from "./DailyCoach";
import {seedDemo} from "./demo";
import {applyCommand,workspaceView} from "./domain";
jest.mock("./api",()=>({trainingToolRequest:jest.fn()}));
const uid="demo-marcus";
let root,container,state;
const makeId=()=>Math.random().toString(36).slice(2);
const action=label=>[...container.querySelectorAll("button")].find(b=>b.textContent.trim()===label);
const selectByLabel=prefix=>[...container.querySelectorAll("label")].find(l=>l.textContent.startsWith(prefix))?.querySelector("select");
async function click(label){const b=action(label);expect(b).toBeDefined();await act(async()=>b.click());}
async function select(prefix,value){const el=selectByLabel(prefix);expect(el).toBeDefined();await act(async()=>{el.value=value;Simulate.change(el)});}
async function submitWith(label){const form=action(label).closest("form");await act(async()=>Simulate.submit(form));}
const onTraining=jest.fn(),onProspecting=jest.fn();
function render(){
 const view=workspaceView(state,uid,new Date().toISOString());
 root.render(<DailyCoach view={view} run={async cmd=>{const outcome=applyCommand(state,uid,cmd,{now:new Date().toISOString(),id:makeId});state=outcome.state;render();return {result:outcome.result};}} busy={false} isDemo onTraining={onTraining} onProspecting={onProspecting}/>);
}
beforeEach(async()=>{global.IS_REACT_ACT_ENVIRONMENT=true;HTMLElement.prototype.scrollIntoView=jest.fn();Element.prototype.scrollIntoView=jest.fn();container=document.createElement("div");document.body.appendChild(container);root=createRoot(container);state=seedDemo();await act(async()=>render());});
afterEach(async()=>{await act(async()=>root.unmount());container.remove();});
test("morning plan, conversational confirmation, evening reflection and sharing work in the offline UI",async()=>{
 expect(container.textContent).toContain("Today's game plan");
 await click("Start my day");
 expect(container.textContent).toContain("Day started");
 await click("Report activity by conversation");
 expect(container.textContent).toContain("Guided offline mode");
 const textarea=container.querySelector("textarea");
 await act(async()=>{textarea.value="20 outbound calls, 1 social post and sold 1 vehicle";Simulate.change(textarea);});
 await submitWith("Send to coach");
 expect(container.textContent).toContain("Review suggested activity totals");
 expect(state.prospectingReports).toBeUndefined();
 await click("Confirm and save totals");
 expect(state.prospectingReports[0].counts.outboundCalls).toBe(20);
 expect(state.prospectingReports[0].counts.sold).toBe(1);
 await select("What most affected","appointment");
 await select("What will you commit","outreach");
 const checkbox=container.querySelector("input[type=checkbox]");
 await act(async()=>{checkbox.checked=true;Simulate.change(checkbox);});
 await submitWith("Save evening review");
 expect(container.textContent).toContain("Review saved");
 expect(state.dailyCoachDays[0].reflection.share).toBe(true);
 expect(workspaceView(state,"demo-new-manager",new Date().toISOString()).dailyCoach.shared[0].commitment).toBe("outreach");
});
