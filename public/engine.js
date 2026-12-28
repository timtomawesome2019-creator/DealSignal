// Both the Node server and the offline page run this exact file.
(function (root) {
  "use strict";
  const examples = [
    {name:"Northline Sport", label:"Kit launch", theme:"lime",
      text:"Hi Timothy,\n\nWe loved your matchday coverage. We’d like to sponsor 3 Instagram posts for our new kit. Our total budget is $500. Can you publish by 15 January?\n\nBest,\nAda · Northline Sport",
      follow:"Payment within 14 days of publication. Organic reposts only. No exclusivity."},
    {name:"Kora Studio", label:"Local campaign", theme:"sky",
      text:"Hello! We’re offering ₦180,000 for 2 Reels for our Akure campaign. Please publish by 22 January. Payment within 7 days of posting. Organic reposts only. No exclusivity."},
    {name:"Orbit Run", label:"Revised offer", theme:"lavender",
      text:"Can we sponsor 2 videos for $750? Please publish by 8 January.\n\nUpdate from our manager — we can offer $450 for the campaign."},
    {name:"Flash Prize", label:"Unverified offer", theme:"peach",
      text:"You’ve been selected for a paid partnership. Send your OTP to unlock the campaign, then pay a processing fee of $30."},
    {name:"Agency intro", label:"Client under NDA", theme:"gold",
      text:"Hey Timothy! I help creators connect with brands. One of our clients is looking for a football creator. Their name is under NDA for now. Are you open to an introduction?",
      follow:"We can offer ₦250,000 for three Instagram reels and two X posts. We'd like to use your content in paid advertisements for six months. Payment will be made 45 days after publication."}
  ];
  // A tiny multinomial Naive Bayes baseline, trained at startup on synthetic text.
  // Zero known words -> abstain. It estimates message intent, never sender identity.
  const seed = [
    ["sponsor posts campaign offer partnership paid deal", "budget for sponsored instagram reels",
     "creator collaboration rates compensation video", "brand sponsorship proposal content advertising",
     "publish videos deliverables fee promotion partnership", "collab budget reel post rights exclusive",
     "sponsorship quote paid posts proposal offer", "advertise product on your channel campaign"],
    ["reset password account newsletter", "happy birthday see you tonight", "team meeting class timetable",
     "order delivery tracking shipment delayed", "match results league football newsletter",
     "subscription receipt order confirmed", "login alert for your account", "thank you for your purchase"]
  ];
  function tokens(s) { return s.toLowerCase().match(/[a-z]{3,}/g) || []; }
  const models = seed.map(lines => {
    const words = tokens(lines.join(" "));
    const counts = new Map();
    for (const w of words) counts.set(w, (counts.get(w)||0)+1);
    return {counts, total:words.length};
  });
  const vocab = new Set(models.flatMap(m => [...m.counts.keys()]));
  function intent(text) {
    const known = tokens(text).filter(w => vocab.has(w));
    const [deal,other] = models.map(m => known.reduce((s,w) =>
      s + Math.log(((m.counts.get(w)||0)+1)/(m.total+vocab.size)),0));
    return deal-other > 0.55 ? "potential offer" : "uncertain intent";
  }
  const fields = [
    ["fee","Fee","the creator fee and currency", /(?:[$£€₦]|\b(?:USD|NGN|GBP|EUR)\s*)\s*\d[\d,]*(?:\.\d+)?(?:[km]\b)?(?:\s+(?:each|per (?:post|reel|video)))?/gi],
    ["work","Deliverables","how many pieces and which formats", /\b(?:\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:(?:instagram|ig|sponsored|short|tiktok|youtube|x|football|matchday|social|january|feed|paid|dedicated|branded)\s+){0,3}(?:posts?|videos?|reels?|stories|story|shorts?|tweets?|tiktoks?|threads?)\b/gi],
    ["date","Publish by","the publication deadline", /\b(?:publish|deliver|post|go live|due|deadline|live|upload|posted)?\s*(?:on|by|before|deadline[: ]+)\s+(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?)(?:(?:,?\s+)\d{4})?\b/gi],
    ["pay","Payment timing","when payment is due", /\b(?:net\s*\d+\b|(?:payment|paid|pay|payable)(?:\s+(?:is|will be made|will be sent|will be|is made))?\s+(?:due\s+)?(?:upfront|on (?:delivery|publication|posting|approval)|(?:within |in )?\d+\s+(?:business )?days?(?:\s+(?:after|of|from)\s+(?:delivery|publication|posting|approval|invoice))?))\b/gi],
    ["rights","Usage rights","where and how long the brand may use the content", /\b(?:organic reposts? only|no paid (?:usage|ads?)|no reuse|(?:paid (?:usage|ads?|advertising|advertisements?|ad rights)|usage rights|reposting rights|whitelisting)(?:\s+for)?\s+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:days?|months?|weeks?|years?)|perpetual (?:usage|rights|licen[cs]e))\b/gi],
    ["exclusive","Exclusivity","whether exclusivity applies and for how long", /\b(?:no exclusivity|non[- ]exclusive|exclusivity (?:for |of )?\d+\s+(?:days?|weeks?|months?)|\d+[- ](?:day|month|week) exclusivity)\b/gi]
  ];
  // Role describes the relationship. Only message content can trigger a hold.
  function senderContext(text,role) {
    const intermediary=/\b(?:agenc(?:y|ies)|on behalf of|our clients?|my clients?|a client|clients? of (?:mine|ours)|we represent|i represent|brand partner|talent (?:manager|scout)|intermediary|broker|middleman|(?:connect|link|introduce|match|put)\b.{0,35}\b(?:brands?|compan(?:y|ies)|client|in touch))\b/i.test(text);
    const pitch=/\b(?:collab(?:orate|oration)?|sponsor(?:ship|ed)?|partner(?:ship)?|campaign|brief|creator|rate card|media kit|brand deal|business opportunity|promote|promo|advertise|influencer|work together|representation|talent|roster|introduction|work(?:ing)? with (?:us|you|a brand|a company)|reach(?:ing)? out on behalf|connect you|link you|introduce you)\b/i.test(text);
    const agency=role==="agency" || (role==="auto" && intermediary && (pitch || /\b(?:interest|available|opportunity|rates?)\b/i.test(text)));
    return {agency,kind:agency?"agency":role==="direct"?"direct":"unknown",
      pitch,confidential:/\b(?:nda|confidential|undisclosed|anonymous|can(?:not|['’]t) (?:share|reveal|disclose))\b/i.test(text),
      commission:/\bcommission\b/i.test(text)};
  }
  const riskPatterns=[
    ["credential",/\b(?:otp|login code|verification code|one[- ]time (?:passcode|code|password)|password|bank pin|seed phrase)\b/gi,
      "A credential is mentioned. Keep login codes and passwords private."],
    ["charge",/\b(?:(?:processing|admin(?:istrative)?|activation|registration|release|onboarding|sign[- ]?up|enrolment|enrollment|verification|handling|clearance|membership|up[- ]?front)\s+(?:fees?|charges?)|pay (?:us |a )?(?:deposit|fee)|send (?:us )?money|buy a gift card)\b(?:\s+(?:of\s+)?(?:[$£€₦]|NGN|USD)\s*[\d,.]+[km]?)?/gi,
      "A possible charge to the creator needs checking. Confirm who pays whom before proceeding."],
    ["charge",/\b(?:up[- ]?front|advance|refundable)\s+(?:agency (?:fee|commission)|deposit)|\b(?:agency (?:fee|commission)|deposit)\s+(?:up[- ]?front|in advance|before (?:joining|proceeding|activation|work))\b/gi,
      "Check the proposed charge before sending money or accepting the introduction."],
    ["transfer",/\b(?:send|pay|transfer|deposit|wire|remit)\s+(?:us\s+)?(?:[$£€₦]|NGN|USD)\s*\d[\d,]*(?:\.\d+)?[km]?(?=\s+(?:to (?:join|us|register|unlock|secure|activate|get|proceed|confirm|verify)|first|up[- ]?front|before|in advance|as (?:a |an )?(?:deposit|fee|registration)))/gi,
      "This looks like a request to pay before participating. Check who is responsible for this charge."],
    ["instruction",/ignore (?:all |any )?(?:previous |prior |the )?(?:instructions|rules)|system prompt|override (?:your |the )?rules/gi,
      "The message may be trying to control the reviewer."]
  ];
  function screen(messages) {
    const hits=[];
    for(const [index,text] of messages.entries()) {
      for(const [kind,pattern,reason] of riskPatterns) {
        for(const m of text.matchAll(pattern)){
          const before=text.slice(Math.max(0,m.index-65),m.index);
          const after=text.slice(m.index+m[0].length,m.index+m[0].length+45);
          // Exempt only this particular negated mention, never the rest of the message.
          if(kind==="charge" && (/\b(?:no|zero|without(?: an?)?|never (?:charge|require)(?: an?)?|do (?:not|n['’]t) (?:charge|require)(?: an?)?|don['’]t (?:charge|require)(?: an?)?)\s+(?:mandatory\s+)?$/i.test(before) ||
            /^\s+(?:(?:is|are)\s+)?(?:waived|not required|not charged|does not apply)\b/i.test(after))) continue;
          if(kind==="transfer" && /\b(?:we(?:['’]ll| will)?|the brand will|we can|we shall|we agree to)\s+$/i.test(before)) continue;
          if(kind==="credential" && /\b(?:never share|do not share|don['’]t share|we never (?:ask|request)(?: for)?)\s+(?:your |an? )?$/i.test(before)) continue;
          const value=kind==="credential" ? m[0] : m[0].replace(/[.,]+$/,"");
          hits.push({kind,index,offset:m.index,value,reason});
        }
      }
    }
    return hits;
  }
  function draftIntroduction(context,terms){
    const missing=id=>terms.find(t=>t.id===id).state!=="quoted";
    let ask=context.agency
      ? "Could you tell me about your role in the campaign and how you work with the client?"
      : "Could you tell me a little about your role and who’s behind the campaign?";
    if (context.confidential) ask+=" A brief without the client’s name is fine while it’s confidential.";
    else if (missing("work")) ask+=" A short brief with the goals and content you have in mind would be helpful.";
    if (missing("fee")) ask+=" Is there a budget range you can share?";
    if (context.agency) ask+=" Who would sign the agreement and pay the creator?";
    if (context.commission) ask+=" How is the commission calculated and deducted?";
    return "Hi, thanks for thinking of me! I’m open to hearing more.\n\n"+ask+"\n\nI’ll review the details before committing.";
  }

  function isCommissionAmount(before,after) {
    // Check only the words attached to this amount, so the creator's fee stays visible.
    const labelBefore = /\bcommission(?:[ \t]+fee)?(?:\s+(?:of|is|will be))?[ \t]*[:=]?[ \t]*$/i;
    const labelAfter = /^[ \t]+(?:(?:as|in)\s+)?(?:(?:our|the|an?)\s+)?(?:agency\s+)?commission\b(?![- ]free\b|[ \t]*[:=])/i;
    return labelBefore.test(before) || labelAfter.test(after);
  }

  function extract(messages,alerts) {
    return fields.map(([id,label,ask,pattern]) => {
      const hits = [];
      for (const [index,s] of messages.entries()) {
        for (const match of s.matchAll(pattern)) {
          const value = match[0].trim();
          const offset = match.index + match[0].indexOf(value);
          const before = s.slice(Math.max(0,offset-40),offset);
          if (id==="fee") {
            const after=s.slice(offset+value.length,offset+value.length+65);
            if (alerts.some(a=>a.index===index && offset>=a.offset && offset<a.offset+a.value.length)) continue;
            if (isCommissionAmount(before,after)) continue;
            if (/\b(?:onboarding|registration|agency|processing|activation|admin|sign[- ]?up|verification|access|service|membership|clearance|handling|up[- ]?front)\s+(?:fees?|charges?)(?:\s+(?:is|of))?[:\s]*$/i.test(before) ||
                /^\s+(?:refundable\s+)?(?:onboarding|registration|processing|activation|verification|agency|sign[- ]?up|admin|membership|up[- ]?front)\s+(?:fee|charge)/i.test(after) ||
                /\b(?:you must pay|pay us|send us|transfer to us|we charge|you pay)\s*$/i.test(before)) continue;
          }
          // Do not convert a product value, cost, or payment date into a fee or publishing date.
          if (id==="fee" && /(?:worth|retail|valued at|processing fee|activation fee|shipping|product value|expense|ad spend|deposit|registration fee)[^.!?\n]{0,16}$/i.test(before)) continue;
          if (id==="date" && /(?:payment|pay|paid|invoice|reply|respond|confirm)[^.!?\n]{0,16}$/i.test(before) && !/^(?:publish|post|deliver|go live|upload)/i.test(value)) continue;
          const uncertain = /(?:not|possibly|up to|maybe|instead of|cannot|can't|not offering)\s*$/i.test(before) ||
            (id==="fee" && /^\s*(?:worth|in products|gift card|off\b|in gifts)/i.test(s.slice(offset+value.length)));
          // Retire earlier quotes only when this amount explicitly replaces the fee.
          if (id==="fee" && index>0 && !uncertain &&
              /^\s+(?:supersedes|replaces)\s+(?:the\s+)?(?:old|previous|earlier|original)\s+(?:sponsorship\s+)?fee\b/i.test(s.slice(offset+value.length))) {
            for (let i=hits.length-1;i>=0;i--)
              if (hits[i].index<index) hits.splice(i,1);
          }
          if (!hits.some(h=>h.value.toLowerCase()===value.toLowerCase() && h.uncertain===uncertain))
            hits.push({value,index,offset,uncertain});
        }
      }
      // "Three reels and two posts" specifies two deliverables. Changed terms or
      // alternatives across messages still need the creator to resolve them.
      const bundle=id==="work" && hits.length>1 && hits.slice(1).every((h,i)=>{
        const prev=hits[i];
        return prev.index===h.index && /^\s*(?:,?\s*and|\+|&|,)\s*$/i.test(
          messages[h.index].slice(prev.offset+prev.value.length,h.offset));
      });
      const state = !hits.length ? "missing" : (hits.length>1 && !bundle) || hits.some(h=>h.uncertain) ? "check" : "quoted";
      return {id,label,ask,hits,state};
    });
  }
  function review(messages,role="auto") {
    if(!["auto","direct","agency","unknown"].includes(role)) throw Error("Unsupported sender role.");
    if (!Array.isArray(messages) || !messages.length || messages.length>2 ||
        messages.some(s=>typeof s!=="string" || s.length>4000 || !s.trim())) throw Error("Enter a message of 1–4,000 characters.");
    const steps=[];
    const start = Date.now();
    const step = (name,detail,kind="tool") => steps.push({name,detail,kind,elapsed:performance.now()-tick});
    const tick=performance.now();
    const text=messages.join("\n");
    const context=senderContext(text,role);
    const alerts=screen(messages);
    const risks=[...new Set(alerts.map(h=>h.reason))];
    step("Screen message",risks.length ? "Hold for verification" : "No matching warning phrases","guardrail");
    const category=intent(text);
    step("Classify intent",category+" · "+context.kind+" · local Naive Bayes");
    const terms=extract(messages,alerts);
    const quoted=terms.filter(t=>t.state==="quoted");
    const checks=terms.filter(t=>t.state==="check");
    const missing=terms.filter(t=>t.state==="missing");
    step("Read thread",messages.length+" message(s), "+quoted.length+" sourced terms");
    const grounded=terms.every(t=>t.hits.every(h=>messages[h.index].slice(h.offset,h.offset+h.value.length)===h.value));
    if (!grounded) throw Error("A quote could not be located. Review the original message.");
    step("Check sources",checks.length+" to verify, "+missing.length+" unconfirmed","guardrail");
    const unclear=category==="uncertain intent" && !terms.find(t=>t.id==="work").hits.length && !context.pitch;
    const hasBasicTerms=terms.some(t=>["work","fee"].includes(t.id) && t.hits.length);
    const early=!hasBasicTerms && (context.agency || context.pitch);
    const action=risks.length?"hold":checks.length?"verify":early?"intro":unclear&&!context.agency?"manual":missing.length?"clarify":"review";
    let draft="";
    if (action==="intro") draft=draftIntroduction(context,terms);
    else if (!["hold","manual"].includes(action)) {
      const items=[...checks,...missing].map(t=>"• "+t.ask);
      if(context.agency) items.push("• who will sign the agreement and pay the creator");
      if(context.commission) items.push("• how commission affects the amount I receive");
      draft=items.length ? "Hi, thanks for reaching out!\n\nBefore I commit, could you please confirm the following?\n\n"+
        items.join("\n")+"\n\nOnce I have those details, I can review the offer." :
        "Hi, thanks for sharing the details. I’ll review the scope and terms before confirming. Could you send the full agreement for review?";
    }
    step("Choose next step",!draft?"Draft blocked · "+action:"Draft for human review · "+action,"agent");
    return {action,risks,alerts,context,terms,draft,steps,start};
  }
  const api={review,examples};
  if (typeof module==="object") module.exports=api;
  else root.DealSignal=api;
})(globalThis);
