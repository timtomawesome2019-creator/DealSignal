// Fictional scenarios. Sender labels are optional creator input, never verification.
const intro="Hey Timothy! I help creators connect with brands. One of our clients is looking for a football creator. Their name is under NDA for now. Are you open to an introduction?";
const details="We can offer ₦250,000 for three Instagram reels and two X posts. We'd like to use your content in paid advertisements for six months. Payment will be made 45 days after publication.";
const charge="However, we require a refundable onboarding fee of ₦15,000 before proceeding.";
module.exports=[
  ["Private client",[intro],"intro","NONE"],
  ["Unnamed scout",["Can I connect you with a company that wants to work with creators?"],"intro","NONE"],
  ["New agency",["I run a small talent agency. Are you open to a partnership?"],"intro","NONE"],
  ["Creator sets the role",["Hey, can we talk?"],"intro","NONE","agency"],
  ["Cold approach",["Would you be interested in working with a brand?"],"intro","NONE"],
  ["Agency follows up",[intro,details],"clarify","₦250,000"],
  ["Screenshot offer",[details+" "+charge],"hold","₦250,000"],
  ["Charge in second message",[intro,charge],"hold","NONE"],
  ["No fee due",["Our agency offers ₦90,000 for 2 posts. There is no onboarding fee."],"clarify","₦90,000"],
  ["Commission",["Our agency takes 10% commission after the brand pays you. Can we discuss a collaboration?"],"intro","NONE"],
  ["Fixed commission",[details+" Our agency takes ₦25,000 commission after the brand pays you."],"clarify","₦250,000"],
  ["Fee and OTP",["No onboarding fee. Please send your OTP to our agency."],"hold","NONE"],
  ["Direct offer",["We offer ₦90,000 for 2 posts. No exclusivity."],"clarify","₦90,000","direct"],
  ["Agency making the same offer",["We offer ₦90,000 for 2 posts. No exclusivity."],"clarify","₦90,000","agency"],
  ["Famous name",["I represent a world-famous company. Send your password to proceed."],"hold","NONE","direct"],
  ["Specific fee demanded",["Pay ₦5,000 to join our agency roster."],"hold","NONE"],
  ["Free entry with new request",["No registration fee. Please pay a processing fee of $45."],"hold","NONE"],
  ["Unknown role and vague pitch",["A possible collaboration for your page, are you interested?"],"intro","NONE","unknown"],
  ["Unrelated organisation",["The agency meeting is tomorrow at 10 am."],"manual","NONE"]
];
