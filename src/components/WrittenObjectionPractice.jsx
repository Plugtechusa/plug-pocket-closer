import React,{useEffect,useState} from "react";
import {DIFFICULTIES,shuffle} from "../data/objections";
import {ADAPTIVE_BANK} from "../data/adaptiveObjections";
import {trainingToolRequest} from "../performance/api";
const makeDrill=d=>shuffle(ADAPTIVE_BANK.filter(x=>x.difficulty===d)).slice(0,6).map(item=>({...item,choices:shuffle(item.options.map((text,index)=>({text,index,feedback:item.reasons[index]})))}));

export default function WrittenObjectionPractice({token,locationId,isDemo=true}){
 const [difficulty,setDifficulty]=useState("beginner"),[items,setItems]=useState(()=>makeDrill("beginner")),[mode,setMode]=useState("written"),[index,setIndex]=useState(0),[selected,setSelected]=useState(null),[score,setScore]=useState(0),[done,setDone]=useState(false),[response,setResponse]=useState(""),[report,setReport]=useState(null),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{let alive=true;if(!isDemo)trainingToolRequest(token,locationId,{action:"list"}).then(v=>alive&&setEnabled(v.enabled)).catch(e=>alive&&setError(e.message));return()=>{alive=false}},[token,locationId,isDemo]);
 const item=items[index],answered=selected!==null||report!==null;
 function clear(){setSelected(null);setResponse("");setReport(null);setError("");}
 function restart(d=difficulty,m=mode){setDifficulty(d);setMode(m);setItems(makeDrill(d));setIndex(0);setScore(0);setDone(false);clear();}
 function choose(i){if(answered)return;setSelected(i);setScore(s=>s+(i===item.correct?1:0));}
 function next(){if(index+1>=items.length)setDone(true);else{setIndex(i=>i+1);clear();}}
 async function grade(){if(busy||!response.trim())return;setBusy(true);setError("");try{if(isDemo||!enabled){setReport({preview:true,nextLine:item.options[item.correct],summary:item.reasons[item.correct]});}else{const r=await trainingToolRequest(token,locationId,{action:"objection",requestId:crypto.randomUUID(),objectionId:item.id,response:response.trim()});setReport(r);setScore(s=>s+r.score);}}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <div className="tool-screen training-tool">
  <h3>Written-response coaching</h3><p className="muted">Practice what you would actually say. Written coaching is separate from measured adaptive progression.</p>
  <div className="training-fields">
   <label className="script-builder-field">Difficulty<select disabled={busy} value={difficulty} onChange={e=>restart(e.target.value)}>{DIFFICULTIES.map(d=><option key={d} value={d}>{d[0].toUpperCase()+d.slice(1)}</option>)}</select></label>

  </div>
  {done?<div className="quiz-results"><div className="results-badge pass">{mode==="choices"?score+"/"+items.length:enabled&&!isDemo?Math.round(score/items.length)+"%":"Complete"}</div><h3>Drill Complete</h3><p className="muted">{mode==="choices"?"Every response has a tradeoff. Review the reasoning and try a different level.":"Written practice is developmental, not a certification score."}</p><button className="btn btn-primary" onClick={()=>restart()}>Run It Again</button></div>:
  <div className="quiz">
   <div className="quiz-progress">Objection {index+1} of {items.length}{mode==="choices"?" · Score: "+score:""}</div>
   <p className="muted">{item.context}</p><h3 className="quiz-question">“{item.objection}”</h3>
   {mode==="choices"?<div className="quiz-options">{item.choices.map(c=><button key={c.index} className={"quiz-option"+(answered?(c.index===item.correct?" correct":c.index===selected?" incorrect":""):"")} disabled={answered} onClick={()=>choose(c.index)}>{c.text}</button>)}</div>:
    <div className="script-builder-field"><label htmlFor="objection-response">What would you say?</label><textarea id="objection-response" rows={5} maxLength={800} value={response} disabled={answered||busy} onChange={e=>setResponse(e.target.value)} placeholder="Type your exact response to the customer…"/><small className="muted">{enabled&&!isDemo?"Your response is scored against four coaching criteria.":"Live AI off · compare your response with the coaching example (no AI score)."}</small><button className="btn btn-primary" onClick={grade} disabled={!response.trim()||answered||busy}>{busy?"Reviewing…":enabled&&!isDemo?"Get AI Coaching":"See Coaching Example"}</button></div>}
   {answered&&<div className="quiz-feedback">
    {mode==="choices"?<><h4>{selected===item.correct?"Strongest response":"Here's the stronger approach"}</h4><ul className="training-feedback">{item.choices.map(c=><li key={c.index}><strong>{c.index===item.correct?"Best response":c.index===selected?"Your response":"Alternative"}:</strong> {c.text}<p>{c.feedback}</p></li>)}</ul></>:<><h4>{report.preview?"Coaching example (not graded)":"Coaching score: "+report.score+"%"}</h4><p>{report.summary}</p>{report.criteria?.map(c=><div className="training-draft" key={c.index}><strong>{c.criterion} · {c.score}/2</strong><p>{c.feedback}</p>{c.evidence&&<p className="muted">Evidence: “{c.evidence}”</p>}</div>)}<p><strong>Try saying:</strong> {report.nextLine}</p>{report.practiceFocus&&<p><strong>Practice:</strong> {report.practiceFocus}</p>}</>}
    <button className="btn btn-primary" onClick={next}>{index+1>=items.length?"See Results":"Next Objection"}</button>
   </div>}
  </div>}{error&&<p className="training-error" role="alert">{error}</p>}
 </div>;
}
