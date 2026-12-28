import {InMemoryMemoryStore} from "@future-agi/omega-memory";

// Only explicit settings commands write. Offer text and transcripts are never ingested.
export function createDesk(){
  const store=new InMemoryMemoryStore();
  const sessions=new Map();

  async function act({creator,chat,action}){
    if(!["A","B"].includes(creator)) throw Error("Unknown creator");
    if(action==="new") sessions.set(creator,crypto.randomUUID());
    else if(!chat || sessions.get(creator)!==chat) throw Error("Start a fresh chat");
    const options={identity:{ownerId:creator}};
    const read=async()=> (await store.list("user",options))
      .find(r=>r.ownerId===creator && r.tags.includes("minimum-usd"));
    const record=await read();
    if(action==="500" || action==="400"){
      if(record) await store.update(record.id,{content:action},options);
      else await store.put({scope:"user",ownerId:creator,kind:"preference",
        tags:["minimum-usd"],importance:0.8,content:action});
    }else if(action==="forget"){
      if(record && !await store.delete(record.id,options)) throw Error("Delete failed");
      if(await read()) throw Error("Minimum still present");
    }else if(!["new","offer"].includes(action)) throw Error("Unsupported command");
    // Expire old commands on every change, including Forget.
    if(action!=="new" && action!=="offer") sessions.set(creator,crypto.randomUUID());
    const minimum=Number((await read())?.content)||null;
    const result=!minimum?"ask":450<minimum?"below":"meets";
    return {chat:sessions.get(creator),minimum,result};
  }
  // Serialize read/modify/write so a delayed request cannot race a forget.
  let tail=Promise.resolve();
  return input=>{
    const task=tail.then(()=>act(input));
    tail=task.catch(()=>{});
    return task;
  };
}
