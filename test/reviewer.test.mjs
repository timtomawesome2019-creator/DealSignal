import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../public/engine.js';
import results from '../cases.js';
import {makeTrace,exportTrace} from '../trace.mts';
const {review,examples}=api;
for(const c of results()){
  test(c.name,()=>{
    assert.deepEqual(c.actual,c.expected);
    const r=review(c.input,c.role);
    for(const t of r.terms) for(const h of t.hits)
      assert.equal(c.input[h.index].slice(h.offset,h.offset+h.value.length),h.value);
  });
}
test("Adding a reply closes only the exact gaps",()=>{
  const r=review([examples[0].text,"Payment within 7 days of posting."]);
  assert.deepEqual(r.terms.filter(t=>t.state==="missing").map(t=>t.id),["rights","exclusive"]);
  assert.doesNotMatch(r.draft,/when payment/);
  assert.equal(r.terms[3].hits[0].index,1);
});
test("Payment dates do not become publication dates",()=>{
  assert.equal(review(["A sponsored campaign. Payment by 15 January."]).terms[2].state,"missing");
});
test("Bad messages stop early",()=>{
  for(const list of [[],[""],["   "],[12],["x".repeat(4001)],["x","y","z"]])assert.throws(()=>review(list));
});
test("Trace payload excludes the offer and its terms",()=>{
  const payload=makeTrace(review([examples[0].text]));
  // Generated IDs and nanosecond timestamps can coincidentally end in 500.
  const serialized=JSON.stringify(payload,(key,value)=>{
    if(["startTimeUnixNano","endTimeUnixNano"].includes(key)){
      assert.match(value,/^[0-9]{19}$/);
      return "[time]";
    }
    if(["traceId","spanId","parentSpanId"].includes(key)){
      assert.match(value,key==="traceId"?/^[a-f0-9]{32}$/:/^[a-f0-9]{16}$/);
      return "[id]";
    }
    return value;
  });
  assert.doesNotMatch(serialized,/Northline|Timothy|500[" ]|Instagram|January|thanks for/);
  const spans=payload.resourceSpans[0].scopeSpans[0].spans;
  assert.equal(spans.length,6);
  for(const s of spans.slice(1)) assert.equal(s.parentSpanId,spans[0].spanId);
});
test("Trace export is opt-in, handles errors and partial responses",async()=>{
  const r=review([examples[0].text]), keys={FI_API_KEY:"test",FI_SECRET_KEY:"test"};
  assert.equal(await exportTrace(r,{},()=>assert.fail("No connection expected")),"disabled");
  assert.equal(await exportTrace(r,keys,async()=>new Response("{}")),"accepted");
  assert.equal(await exportTrace(r,keys,async()=>new Response('{"partialSuccess":{"rejectedSpans":"1"}}')),"check");
  assert.equal(await exportTrace(r,keys,async()=>new Response("{}",{status:401})),"failed");
});
test("An admin charge stops an otherwise promising offer",()=>{
  const r=review(["Want to sponsor 2 posts for $500. Can you send us the admin fee of ₦8000 for campaign clearance?"]);
  assert.equal(r.action,"hold");
  assert.equal(r.draft,"");
});
test("A brand can add terms without setting a publishing date",()=>{
  const r=review(["We can offer ₦120k for three Instagram posts. Payment by January 31."]);
  assert.equal(r.terms[0].hits[0].value,"₦120k");
  assert.equal(r.terms[2].state,"missing");
});
test("An unnamed client is welcome and the intro does not request a name",()=>{
  const intro=review([examples[4].text]);
  assert.equal(intro.action,"intro");
  assert.ok(intro.context.agency);
  assert.match(intro.draft,/without the client’s name/);
  assert.match(intro.draft,/sign the agreement/);
  assert.match(intro.draft,/budget range/);
});
test("A separate charge pauses drafting and leaves campaign terms visible",()=>{
  const text=examples[4].follow+" We require a refundable onboarding fee of ₦15,000 before proceeding.";
  for(const role of ["auto","agency","direct","unknown"]) {
    const r=review([text],role);
    assert.equal(r.action,"hold");
    assert.equal(r.draft,"");
    assert.equal(r.terms[0].hits[0].value,"₦250,000");
    assert.equal(r.terms[0].hits.length,1);
    assert.equal(r.terms[1].state,"quoted");
    assert.equal(r.terms[1].hits.length,2);
    assert.match(r.terms[3].hits[0].value,/45 days/);
    assert.match(r.terms[4].hits[0].value,/six months/);
    const h=r.alerts[0];
    assert.equal(text.slice(h.offset,h.offset+h.value.length),"onboarding fee of ₦15,000");
    assert.doesNotMatch(JSON.stringify(makeTrace(r)),/15,000|250,000|Instagram/);
  }
});
test("Sender type is a hint and cannot cancel safety checks",()=>{
  assert.equal(review(["I run an agency. Send your password."],"agency").action,"hold");
  assert.throws(()=>review(["Hi there"],"trusted"));
});
test("A fee waiver applies to that clause alone",()=>{
  const r=review(["We are an agency. No onboarding fee. Pay a registration fee of ₦3,000."]);
  assert.equal(r.action,"hold");
  assert.equal(r.alerts.length,1);
  assert.equal(r.alerts[0].value,"registration fee of ₦3,000");
});
test("Commission after payment differs from an advance commission",()=>{
  assert.match(review(["We take 10% commission after payout."],"agency").draft,/commission/);
  assert.equal(review(["We need our agency commission upfront."],"agency").action,"hold");
});
test("Alternatives need clarification even though bundled posts can coexist",()=>{
  const r=review(["We offer $500 for two posts or one Reel."]);
  assert.equal(r.terms[1].state,"check");
});

const offer="Sponsorship fee $500 for two posts.";
function checkFee(messages,state,expected){
  const fee=review(messages).terms.find(t=>t.id==="fee");
  assert.equal(fee.state,state);
  assert.deepEqual(fee.hits.map(h=>[h.value,h.index]),expected);
}
test("A commission fee is separate from the sponsorship fee",()=>{
  checkFee([offer+" Agency commission fee of $50 after payout."],"quoted",[["$500",0]]);
  checkFee([offer+" Plus $50 agency commission."],"quoted",[["$500",0]]);
});
test("Conflicting fixed fees still need clarification",()=>{
  checkFee([offer,"Fixed fee $700 for the same posts."],"check",[["$500",0],["$700",1]]);
});
test("An explicit replacement quotes only the follow-up fee",()=>{
  checkFee([offer,"The new fee of $700 supersedes the previous fee."],"quoted",[["$700",1]]);
  checkFee([offer,"$700 replaces the old fee."],"quoted",[["$700",1]]);
});
