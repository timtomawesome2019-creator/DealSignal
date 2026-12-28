# DealSignal creator memory

Run `npm ci --ignore-scripts` on a fresh checkout, then `npm run memory`.
Open http://127.0.0.1:4387 in a browser. Stop with Ctrl+C. Run `npm test` for both suites.

1. As A, set $500. Start a new chat and check the $450 offer. It falls $50 short.
2. Switch to B. No minimum is saved. Switch back to A.
3. Set $400, start a new chat and check again. The offer meets the minimum.
4. Forget the minimum, start another chat and check again. The app asks for a minimum.

This is a local, scripted demonstration with two selectable fictional profiles.
The selector simulates identity. It provides no authentication or access control for people sharing the device.
Omega's InMemoryMemoryStore holds one user-scoped minimum per creator until the server exits.
Only settings actions write. Changing a setting invalidates previous commands. There is no transcript ingestion,
hosted model, external trace export or change to the offer review engine.
Forget deletes the live preference and checks the owner-scoped list. It cannot certify physical erasure,
including any operation logs or copies in process memory.

[User scope](https://docs.futureagi.com/docs/omega/how-to/memory/remember-a-user) · [Memory stores](https://docs.futureagi.com/docs/omega/memory/stores)
