// Direct OTLP/HTTP JSON export. The allowlisted data excludes the input, quotes and draft.
import {randomBytes} from 'node:crypto';
type Run = {action:string, start:number, steps:{name:string,detail:string,kind:string,elapsed:number}[]};
type Keys = {FI_API_KEY?:string, FI_SECRET_KEY?:string};
const attr=(key:string,stringValue:string)=>({key,value:{stringValue}});
const id=(bytes:number)=>randomBytes(bytes).toString("hex");

export function makeTrace(run:Run){
  const traceId=id(16), parent=id(8);
  function nanos(ms:number){return (BigInt(run.start)*1000000n+BigInt(Math.round(ms*1000000))).toString()}
  let previous=0;
  const children=run.steps.map(s=>{
    const from=previous;
    previous=Math.max(previous+0.001,s.elapsed);
    return {traceId,spanId:id(8),parentSpanId:parent,name:s.name,kind:1,
      startTimeUnixNano:nanos(from),endTimeUnixNano:nanos(previous),
      attributes:[attr("fi.span.kind",s.kind),attr("output.value",s.detail)]};
  });
  const root={traceId,spanId:parent,name:"DealSignal.review",kind:1,startTimeUnixNano:nanos(0),
    endTimeUnixNano:nanos(previous+0.001),attributes:[attr("fi.span.kind","agent"),attr("output.value",run.action)]};
  return {resourceSpans:[{resource:{attributes:[attr("project_name","DealSignal"),
    attr("project_type","observe"),attr("service.name","dealsignal-local")]},
    scopeSpans:[{scope:{name:"dealsignal"},spans:[root,...children]}]}]};
}
export async function exportTrace(run:Run,keys:Keys,send:typeof fetch=fetch){
  if (!keys.FI_API_KEY || !keys.FI_SECRET_KEY) return "disabled";
  try {
    const response=await send("https://api.futureagi.com/tracer/v1/traces",{
      method:"POST",redirect:"error",headers:{"Content-Type":"application/json",
        "X-Api-Key":keys.FI_API_KEY,"X-Secret-Key":keys.FI_SECRET_KEY},
      body:JSON.stringify(makeTrace(run)),signal:AbortSignal.timeout(4500)
    });
    if(!response.ok) return "failed";
    const text=await response.text();
    const result=text ? JSON.parse(text) : {};
    if (Number(result.partialSuccess?.rejectedSpans)>0 || result.partialSuccess?.errorMessage || result.error) return "check";
    return "accepted";
  } catch {return "failed"}
}
