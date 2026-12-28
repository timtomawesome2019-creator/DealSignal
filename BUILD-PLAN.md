# Build order for Timothy

**Goal for the first hour** — prove that a creator can see what was offered, catch a missing term and reply without accepting it. Use 25-minute blocks and a short break. A failed setup task gets ten minutes before switching to its fallback.

## Quick test for the agency update

Open **Agency intro**. Read the draft, add the sample follow-up, analyze and then append the charge in README.md. Check that the separate charge pauses the draft while both deliverables remain visible. Try a fictional message of your own with a commission due after payment. Keep any changes to the first version in a separate folder until you merge them.

## First session

| Priority | Do this | Pass condition | If it stalls |
| --- | --- | --- | --- |
| 1 · first 5 min | Extract the ZIP and open index.html. Click the $500 amount. | The original words are selected. | Extract everything again into a fresh folder. Check for public/engine.js beside the other public files. Use Chrome or Edge. |
| 2 · next 10 min | Add Northline’s sample response. Delete only “No exclusivity.” Run again. | Exclusivity is the only unresolved term and the draft asks about it. | Reset Northline and try again. If it fails, save the exact fictional input and observed result. |
| 3 · next 10 min | Open the project in VS Code and run the Node tests. | All 46 tests pass. | Keep using index.html. Record the first error, then write new test messages. No need to reinstall Codex. |
| 4 · next 15 min | Make one change in cases.js. Add a case for “Can you do 2 posts for ₦95,000? No exclusivity.” | Expected action clarify, fee ₦95,000 and an editable draft. Save, then rerun the tests. | Compare with the Unpriced request line. Ask Codex to explain the first failing assertion before editing the engine. |
| 5 · next 10 min | Record the baseline in local Git. | Git shows the intended files and a clean status after committing. | If identity is missing, save a backup ZIP without .env or .venv and keep building. |

Run these from the extracted project folder, which should be separate from Practice/playground. Check the path first. Review the staged files before committing. If you have already added cases, describe that in your commit message.

~~~powershell
Get-Location
git init
git add .gitignore .env.example README.md BUILD-PLAN.md index.html public package.json server.mts trace.mts test cases.js agency-cases.js evaluate.py requirements.txt evidence
git diff --cached --name-only
git commit -m "Start DealSignal offer review and record Future AGI checks"
git status
~~~

For your first code change, insert this line immediately below **const cases = [** in cases.js. Keep the comma. Save and run **node --test test/reviewer.test.mjs**. The new case should bring the count to 47.

~~~js
  ["Akure shirts", ["Can you do 2 posts for ₦95,000? No exclusivity."], "clarify", "₦95,000"],
~~~

## Work that can overlap

| While this runs | Do this independently | Evidence to keep |
| --- | --- | --- |
| Environment setup or a download | Write 5 fictional offers in a text file. Mix naira, a gift-only offer, a changed fee, unpaid usage rights and an ordinary message. Predict each result first. | Initial expected answers with dates |
| Codex works on a small change | Read the last change, time one manual offer review and check how the tool handles the same terms. | A real comparison, including any errors. One timed review is an example, not a general productivity claim. |
| Future AGI packages install | Try offline review. Compare the two saved JSON reports and find the sign-up charge row. | Which three checks changed and why |
| Credentials, data or electricity are unavailable | Sketch the demo on your phone, write the missing questions or narrate the example. | A 2–3 minute voiceover outline |
| Video is uploading | Check that the public README runs from a clean copy. Verify links while signed out. | A tested setup and working video URL |

## Dates in Akure time

Use two short work blocks after noon on church days. Keep 04:00–12:00 free on those days. Dates below are personal targets unless marked official.

| Dates | Priority and finish line | Fallback |
| --- | --- | --- |
| Dec 21–22 | Run the first session. Confirm your Spaces dashboard says registered for Future AGI Hacks. Create five unseen offers. | Use the direct HTML file. Verify registration separately from the Future AGI developer account. |
| Dec 23–24 | Run Future AGI locally. Capture one full live trace if you have access. Save a before/after example. | If the trace fails, keep the local evaluation results. Retry only the missing trace later. |
| Dec 25–28 | Test on fresh examples. Pick the biggest failure. Improve one decision and rerun the full set. | If hosting or a model key stalls, keep the lightweight local classifier. Preserve its limitations in the demo. |
| Dec 29–31 | Focus on agency. Compare each follow-up against the creator’s saved terms, e.g. ask before paid reuse. Add a test that prevents silent acceptance. | Limit to one creator preference and one change. Confirm registration by Dec 30. Official cutoff Dec 31 at 19:29 WAT. |
| Jan 1–3 | Freeze features. Repeat evaluation, check every quote and prepare the public GitHub repo after reviewing secrets and credits. | Cut integrations, dashboards and styling work first. Keep the main workflow working. |
| Jan 4–5 | Record the live 2–3 minute walkthrough. Finish README, evaluation evidence, stack, track and limits. | Use OBS and your own voice. Record in short takes and export at 720p if bandwidth is tight. |
| Jan 6 by 18:00 | Personal target to submit via Spaces. Check the receipt and save a copy. | Jan 7 is for fixes and upload problems. Official deadline Jan 7, 2027 at 19:29 WAT. |

The [organizer FAQ](https://spaces.geekroom.co.in/hackathons/future-agi-hacks) requires Future AGI for evaluation, guarding or observation. The participant guide, pages 4 and 6, describes bonus evidence for tracing and evaluations together. Show both when possible. Never label the local review log as a hosted trace. Keep other hackathons in separate folders and check their reuse rules.

## How to work with Codex

Open only this project folder. Give one task, one failing case and one acceptance test. Keep the project small enough to explain yourself.

> Read public/engine.js and cases.js. Explain how the fee is extracted from the Northline offer in five lines. Make no changes.

> Reproduce the failure using this fictional offer and my expected result. Add a failing regression test first. Make the smallest fix, run the complete Node tests and show me what changed. Keep all keys private. Do not publish or send anything.

> Review my diff as a judge. Try to get the agent to invent a price, accept extra ad rights or prepare a reply to a credential request. Report concrete failures and the smallest fixes.

## Demo and spending

- 00:00–00:20. Introduce the creator and the cost of overlooking a term.
- 00:20–01:05. Analyze a fictional offer live. Highlight the quote, missing terms and draft.
- 01:05–01:35. Add a follow-up and show the change in what the agent asks.
- 01:35–02:10. Show the blocked onboarding charge and the original and revised Future AGI scores. Show a verified trace if available.
- 02:10–02:30. Show human control, name your contribution and give one honest limitation.

A domain, paid editing, cloud database and live mailbox are unnecessary for this first build. Reserve your budget for power and data. Keep local backups. No development task here requires you to pay for a hosted language model.
