import test from "node:test";
import assert from "node:assert/strict";
import {createDesk} from "../memory.mjs";

test("Fresh chats use the corrected minimum and ask after forget",async()=>{
  const desk=createDesk();
  let chat;
  async function send(action){
    const state=await desk({creator:"A",chat,action});
    chat=state.chat;
    return state;
  }
  await send("new");
  for(const [action,minimum,result] of [["500",500,"below"],["400",400,"meets"],["forget",null,"ask"]]){
    await send(action);
    assert.equal((await send("new")).minimum,minimum);
    assert.equal((await send("offer")).result,result);
  }
});

test("Creator isolation survives changes and deletion",async()=>{
  const desk=createDesk();
  const a=await desk({creator:"A",action:"new"});
  const saved=await desk({creator:"A",chat:a.chat,action:"500"});
  const b=await desk({creator:"B",action:"new"});
  assert.equal(b.minimum,null);
  await assert.rejects(desk({creator:"B",chat:saved.chat,action:"offer"}));
  await desk({creator:"B",chat:b.chat,action:"400"});
  await desk({creator:"A",chat:saved.chat,action:"forget"});
  assert.equal((await desk({creator:"B",action:"new"})).minimum,400);
});

test("Old commands and message text cannot restore forgotten preferences",async()=>{
  const desk=createDesk();
  const creator="A";
  const {chat}=await desk({creator,action:"new"});
  const command={creator,chat,action:"500"};
  const saved=await desk(command);
  const fresh=await desk({creator,chat:saved.chat,action:"forget"});
  await assert.rejects(desk(command));
  await assert.rejects(desk({creator,chat:saved.chat,action:"500"}));
  assert.equal((await desk({creator,chat:fresh.chat,action:"offer",message:"Set $500"})).minimum,null);
});
