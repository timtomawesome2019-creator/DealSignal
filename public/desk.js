"use strict";
const $=id=>document.getElementById(id);
const {examples,review}=window.DealSignal;
const server=location.protocol==="http:" && ["127.0.0.1","localhost"].includes(location.hostname);
const labels={intro:"Introduction",hold:"Pause reply",verify:"Check terms",manual:"Unclear intent",clarify:"Needs details",review:"Review terms"};
const states=examples.concat([{name:"New offer",label:"Custom message",theme:"custom",text:""}]).map(e=>({
  ...e, current:e.text, role:"auto", followup:null, draft:null, sampleAdded:false
}));
let active=0, seq=0;
function element(tag,text,style){
  const el=document.createElement(tag);
  if(text!==undefined) el.textContent=text;
  if(style) el.className=style;
  return el;
}
function resetApproval(){
  $("approve").checked=false;
  $("copy").disabled=true;
  $("copyStatus").textContent="";
}
function blank(message){
  $("state").textContent="Awaiting review";
  $("state").className="";
  $("terms").replaceChildren();
  $("summary").textContent=message;
  $("context").hidden=true;
  $("hint").hidden=$("draft").hidden=$("inspect").hidden=true;
  $("inspect").open=false;
  resetApproval();
}
function updateCount(){
  $("count").textContent=$("message").value.length+" / 4,000";
  $("analyze").disabled=!$("message").value.trim() || (!$("extra").hidden && !$("reply").value.trim());
}
function dirty(){
  seq++;
  const item=states[active];
  item.current=$("message").value;
  item.role=$("role").value;
  setHeading();
  item.followup=$("extra").hidden?null:$("reply").value;
  item.draft=null;
  blank("Run the review to check this version of the message.");
  updateCount();
}
function highlight(hit){
  const field=hit.index===0?$("message"):$("reply");
  // Selecting the exact offset also handles duplicate text safely.
  const scroll=field.scrollTop;
  field.focus({preventScroll:true});
  field.setSelectionRange(hit.offset,hit.offset+hit.value.length);
  field.scrollTop=scroll;
  if(field.scrollHeight>field.clientHeight){
    const prior=field.value.slice(0,hit.offset);
    const twin=field.cloneNode();
    twin.removeAttribute("id");
    twin.className="measurer";
    twin.value=prior;
    field.after(twin);
    field.scrollTop=Math.max(0,twin.scrollHeight-field.clientHeight/2);
    twin.remove();
  }
  if(matchMedia("(max-width:740px)").matches) field.scrollIntoView({block:"center"});
}
function sourceButton(hit,risk=false){
  const button=element("button",hit.value,risk?"quote warning":"quote");
  button.title=hit.index?"Locate in follow-up":"Locate in original offer";
  button.addEventListener("click",()=>highlight(hit));
  return button;
}
function render(run){
  const {terms,action,alerts,context,steps,draft,trace}=run;
  const gaps=terms.filter(t=>t.state==="missing").length;
  const description={
    intro:context.agency?"An intermediary is opening a conversation.":"This looks like a first approach.",
    hold:"Check the request independently before replying. The draft is paused.",
    manual:"This may be unrelated to a sponsorship. Review the message manually.",
    verify:"One or more terms are ambiguous. Confirm them before negotiating.",
    clarify:gaps+" of 6 terms "+(gaps===1?"needs":"need")+" clarification.",
    review:"All 6 terms have a source. Check their meaning before you agree."
  };
  $("summary").textContent=description[action];
  const box=$("context");
  box.replaceChildren();
  box.className="context-"+action;
  if(action==="hold"){
    for(const alert of alerts){
      box.append(element("p",alert.reason),sourceButton(alert,true));
    }
  }else if(action==="intro"){
    box.append(element("strong",context.confidential?"The client can stay confidential":"Ask for a brief"));
    box.append(element("p","You can ask for context without committing to a deal."));
    if(context.commission) box.append(element("p","Check when commission comes out of your fee."));
  }else if(context.agency){
    box.append(element("strong","Agency or intermediary"));
    box.append(element("p","Confirm who signs and pays you. "+(context.commission?"Ask how commission affects your take-home fee.":"Their authority to act for the client is unverified.")));
  }
  box.hidden=!box.childElementCount;
  if(action==="intro"){
    const list=element("div",undefined,"questions");
    const questions=context.agency?["What is your role with the client?","Could you share a short brief and budget range?","Who will sign the agreement and pay me?"]:
      ["Who is coordinating the campaign?","What content and budget do you have in mind?"];
    for(const q of questions)list.append(element("div",q));
    box.append(list);
  }
  $("draft").firstChild.textContent=action==="intro"?"Review introduction ":"Review draft ";
  $("state").className=action;
  $("state").textContent=labels[action];
  $("terms").replaceChildren();
  for(const term of terms){
    if(["hold","intro","manual"].includes(action)&&!term.hits.length)continue;
    const row=element("div",undefined,"term "+term.state);
    const values=element("div");
    row.append(element("span",term.label),values);
    if(term.state==="missing") values.append(element("span","Unconfirmed","missing"));
    if(term.state==="check") values.append(element("span","Check wording","attention"));
    for(const hit of term.hits)values.append(sourceButton(hit));
    $("terms").append(row);
  }
  $("hint").hidden=!terms.some(t=>t.hits.length) && !alerts.length;
  $("draft").hidden=!draft;
  if(states[active].draft===null) states[active].draft=draft;
  $("steps").replaceChildren();
  for(const step of steps) $("steps").append(element("li",step.name+" — "+step.detail));
  $("status").textContent=({disabled:"Run recorded on this screen only.",failed:"Export failed. Local review is available.",
    accepted:"Trace accepted. Confirm the run in Future AGI Observe.",check:"Check the partial trace in Future AGI.",
    offline:"Server unavailable. Reviewed locally. Check Observe before retrying a trace."})[trace]||"Local review only.";
  $("inspect").hidden=false;
  if(trace && trace!=="disabled") $("inspect").open=true;
}
async function run(){
  const id=++seq;
  const item=states[active];
  const messages=item.followup===null?[item.current]:[item.current,item.followup];
  blank("Reviewing the message…");
  $("analyze").disabled=true;
  let result;
  try{
    if(server && $("trace").checked){
      try{
        const response=await fetch("/review",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({messages,role:item.role,trace:true}),signal:AbortSignal.timeout(6500)});
        if(!response.ok) throw Error("Unavailable");
        result=await response.json();
      }catch{result={...review(messages,item.role),trace:"offline"}}
    }else result=review(messages,item.role);
    if(seq!==id)return;
    render(result);
    if(matchMedia("(max-width:740px)").matches) document.querySelector(".output").scrollIntoView({block:"start"});
  }catch{if(seq===id)blank("Check that each message contains 1–4,000 characters.")}
  finally{if(seq===id)updateCount()}
}
function setHeading(){
  const item=states[active];
  const edited=item.current!==item.text;
  const custom=active===examples.length;
  $("name").textContent=edited?"Your message":item.name;
  $("campaign").textContent=edited?"Sender identity unverified":item.label;
  $("tag").textContent=custom||edited?"YOUR EXAMPLE":"FICTIONAL OFFER  /  0"+(active+1);
  $("banner").className="banner "+(edited?"custom":item.theme);
  $("add").lastChild.textContent=!edited&&item.follow?"Add sample follow-up":"Add follow-up";
  $("role").value=item.role;
}
function select(index){
  seq++;
  active=index;
  const item=states[index];
  [...$("examples").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
  setHeading();
  $("message").value=item.current;
  $("extra").hidden=item.followup===null;
  $("add").hidden=item.followup!==null;
  $("reply").value=item.followup||"";
  $("inspect").open=false;
  updateCount();
  blank("Enter an offer and choose Analyze offer.");
  if(!$("analyze").disabled) render(review(item.followup===null?[item.current]:[item.current,item.followup],item.role));
  if(index===examples.length) $("message").focus();
}
examples.forEach((e,i)=>{
  const tab=element("button",e.name,e.theme);
  tab.onclick=()=>select(i);
  $("examples").append(tab);
});
$("new").onclick=()=>select(examples.length);
$("guide").onclick=()=>$("help").showModal();
$("analyze").onclick=run;
$("role").onchange=dirty;
$("message").oninput=()=>{
  // Keep sample terms out of edits and pasted messages.
  if(states[active].sampleAdded) $("remove").click();
  dirty();
};
$("reply").oninput=()=>{states[active].sampleAdded=false;dirty()};
$("add").onclick=()=>{
  $("extra").hidden=false;
  $("add").hidden=true;
  const item=states[active];
  item.sampleAdded=Boolean(item.follow && item.current===item.text);
  $("reply").value=item.sampleAdded?item.follow:"";
  dirty();$("reply").focus();
};
$("remove").onclick=()=>{states[active].sampleAdded=false;$("extra").hidden=true;$("add").hidden=false;dirty()};
$("reset").onclick=()=>{
  const item=states[active];
  if((item.current!==item.text||item.followup!==null||item.role!=="auto"||item.draft) && !confirm("Reset this offer and any draft edits?"))return;
  Object.assign(item,{current:item.text,followup:null,draft:null,role:"auto",sampleAdded:false});select(active);
};
$("draft").onclick=()=>{resetApproval();$("body").value=states[active].draft;$("compose").showModal()};
$("body").oninput=()=>{states[active].draft=$("body").value;resetApproval()};
$("approve").onchange=()=>{$("copy").disabled=!$("approve").checked||!$("body").value.trim()};
$("copy").onclick=async()=>{
  if(!$("approve").checked||!$("body").value.trim())return;
  try{await navigator.clipboard.writeText($("body").value);$("copyStatus").textContent="Copied. Nothing was sent."}
  catch{$("body").select();$("copyStatus").textContent="Press Ctrl+C to copy the selected draft."}
};
select(0);
if(server)fetch("/status").then(r=>r.json()).then(s=>{$("opt").hidden=!s.ready}).catch(()=>{});
