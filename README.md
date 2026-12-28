# DealSignal 0.2

## Run the local demos

Use Node.js 22.18 or newer. Run `npm ci --ignore-scripts` and `npm test`.
Open `index.html` for sponsorship review. For the separate [Omega Memory demo](MEMORY.md),
run `npm run memory` and open http://127.0.0.1:4387. Neither demo requires credentials.


**Future AGI Hacks · Track 01 · Real business problems**

A sportswear brand offers $500 for three posts. Can it reuse the content in ads? When will it pay? DealSignal highlights the source of each term, asks about the gaps and leaves the final reply to the creator.

## Try the new agency workflow

1. Open the extracted **index.html**. Choose **Agency intro** → **Review introduction**. An intermediary can describe their role and share an anonymized brief while the client is confidential. No name lookup is performed.
2. Close the draft, click **Add sample follow-up** and **Analyze offer**. Both deliverables and the proposed ₦250,000 fee stay visible.
3. Append this fictional sentence to the follow-up and rerun.

   > However, we require a refundable onboarding fee of ₦15,000 before proceeding.

   The draft pauses. Click the highlighted charge to locate the wording. Compare the proposed fee with the separate charge. You can still read the original terms.
4. In **New offer**, select **Agency or intermediary** if a message is too short for automatic detection. The menu changes which questions the tool asks. It cannot switch off the warning checks. An unfamiliar name, a withheld client identity or a post-payment commission alone does not trigger a hold.

Names are never used for a reputation score. The sender’s identity, authority, payout and terms all need independent confirmation. This app only checks language. It can miss indirect requests and overreact to quoted warnings.

## Open it now

1. Extract the entire ZIP to a fresh folder. Keep the public folder beside index.html.
2. Double-click **index.html**. No installs, sign-in, internet connection or keys are needed for this mode.
3. Select Northline Sport. Click **$500** to locate the source. Notice that payment timing, usage and exclusivity are unconfirmed.
4. Choose **Add sample follow-up**, then **Analyze offer**. All six terms should now have a source. Edit the draft and check the approval box. Editing again clears approval. Nothing sends email.
5. Try Orbit Run for conflicting fees, then Flash Prize for a blocked draft. Use **New offer** for a fictional example of your own. Keep a copy in a separate text file as refreshing clears changes.

**Read BUILD-PLAN.md for the priorities, parallel tasks and time limits.**

## Open in VS Code on Windows

The examples assume the extracted folder is named DealSignal-Agency inside your Hackathons folder. Open a regular PowerShell window. Run each command separately.

~~~powershell
Set-Location "$HOME\Developer\Hackathons\DealSignal-Agency"
code .
node --version
node --test test/reviewer.test.mjs
node server.mts
~~~

Use Node 22.18 or newer for the server and tests. Open http://127.0.0.1:4173 while the terminal stays open. Press Ctrl+C to stop. There is no npm install step. If code is unrecognized, open the folder through VS Code > File > Open Folder. If port 4173 is taken, set a temporary port in the same PowerShell window.

~~~powershell
$env:DEALSIGNAL_PORT = "4174"
node server.mts
~~~

Use the printed address. The optional server is a local development tool, with no public deployment or authentication.

## How a review works

- **Screen.** Hard stops include requests involving OTPs, passwords, sign-up charges and some embedded instructions. A hold means check independently. It does not establish fraud.
- **Classify.** A tiny multinomial Naive Bayes model learns from 16 fictional text snippets at startup. It helps route ambiguous messages to manual review. Explicit deliverables can still trigger a review when the classifier is uncertain.
- **Extract and compare.** English patterns inspect the offer and one optional follow-up together. Each match retains its message index and exact character offsets. Conflicting figures and uncertain qualifiers require verification. Unsupported terms stay unconfirmed.
- **Plan.** The reviewer can open a conversation, hold, request manual review, verify, clarify or review. A template asks only about missing and uncertain fields. It never accepts a deal. The creator controls copying. A follow-up triggers a fresh analysis.
- **Observe.** Review steps show the local decisions. The optional TypeScript server can send run metadata to Future AGI. Local decisions use the same JS engine in both modes.

This first prototype uses local machine learning, rules and templates. No hosted language model is connected. English patterns can miss slang, rights in unfamiliar wording, new units, complex dates, or negations. A source match proves the words exist, not how a contract should be interpreted. Never act on a fee without checking context. The tool has no access to your inbox or brand accounts. Use fictional messages for testing and recording.

## Reproduce the Future AGI evaluation

The SDK has already been run on this build. The evidence folder includes the original and expanded evaluations. Inspect them before downloading Python packages, particularly on limited data. Running the app and Node tests does not require Python.

| Synthetic development set | Action | Fee | Draft availability | Total |
| --- | --- | --- | --- | --- |
| First run | 14/15 | 14/15 | 14/15 | 42/45 |
| After a guard change | 15/15 | 15/15 | 15/15 | 45/45 |

The expanded set adds 18 agency, privacy and payment scenarios. Compare evidence/agency-before.json with evidence/latest.json. The previous release skipped the unnamed scout and treated “no onboarding fee” as a charge. The updated release drafts an introduction and checks each charge separately.

| Same 33 messages | Action | Fee | Draft availability | Total |
| --- | --- | --- | --- | --- |
| Before agency support | 23/33 | 30/33 | 25/33 | 78/99 |
| After agency support | 33/33 | 33/33 | 33/33 | 99/99 |

The sign-up charge case originally presented a ₦2,000 onboarding fee as a creator payment and offered a reply. We expanded the up-front charge checks, repeated the same evaluation and confirmed that the draft was blocked and the amount was withheld. Compare the rows labeled **Sign-up charge** in evidence/first-run.json and evidence/v1.json. Keep the first report as a record. The latest file changes whenever you rerun the evaluator.

The [Future AGI SDK](https://docs.futureagi.com/docs/sdk/evals/evaluate/) scores three exact comparisons per synthetic case using the local equals metric. The set was used during development. Results do not measure overall accuracy, the correctness of every extracted field or real-world safety. Keep the next examples unseen until you have written their expected answers.

To repeat on Windows, use a separate PowerShell terminal in this folder with Python 3.12 and Node installed. The first install uses internet data. The evaluator needs no API key. The two extra dependency pins avoid slow dependency resolution and support proxies.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe evaluate.py
~~~

If Windows recognizes only the Python launcher, use **py -3.12 -m venv .venv** on the first line. You do not need to activate the environment. For a quick check without Python use **node --test test/reviewer.test.mjs**. The Node tests are separate from the Future AGI scores.

## Optional live trace in Future AGI Observe

Use the organizer’s [dashboard](https://app.futureagi.com/) only if you intend to export synthetic run metadata. Check available usage first. The exported trace includes step names, classifications, counts, action and timing. It omits the original offer, reply, quoted terms and creator name. The server uses the published [OTLP/HTTP JSON contract](https://docs.futureagi.com/docs/observe/reference/otlp-ingestion).

1. Copy **.env.example** to **.env** in the project root. Open the copy in your editor. Fill FI_API_KEY and FI_SECRET_KEY privately from Future AGI. Leave .env.example empty. Never paste keys into chat, browser input, recordings or Git.
2. Restart **node server.mts** and use its printed address. The export checkbox appears only when both keys are configured.
3. Select a fictional message. Check **Export anonymous run steps to Future AGI** and press **Analyze offer**. Expand **Review steps**. Only an explicit analysis with export checked requests a trace.
4. Verify that the matching run appears in Observe under DealSignal. Check each child step and keep a screenshot without credentials. An HTTP success alone is insufficient proof. If unavailable, untick export and keep testing locally.

The exporter was checked with simulated HTTP responses. A real dashboard trace still needs to be verified using your own workspace. The actual local Future AGI evaluation is independent of trace export.

## Code map and ownership

| File | What to change |
| --- | --- |
| public/engine.js | Examples, classifier, phrase checks, evidence, decisions and reply text |
| public/desk.js | Offer selection, follow-up memory, highlights, approval and clipboard |
| index.html and public/desk.css | Page layout, labels and styles |
| cases.js and agency-cases.js | Gold answers for synthetic tests |
| test/reviewer.test.mjs | Automated source and workflow checks |
| server.mts and trace.mts | Local server and opt-in tracing |
| evaluate.py | Future AGI local scoring of actual JS results |

**AI assistance record.** ChatGPT/Codex generated this starter, examples, styles, tests, evaluation runner and initial documentation. Timothy proposed accommodating unfamiliar agencies and client introductions. The author should review each part, record their own decisions and describe further work accurately. The local intent classifier is trained on the small examples in the source. No real email data was used. No repo, entry or video has been published by this starter.
