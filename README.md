# Campus Notice Assistant (Smart Campus)

Working prototype of a college helpdesk assistant that answers student questions strictly from **approved college notices**, **the approved academic calendar**, and **staff-checked FAQs** — always citing the **source notice title and date**, blocking privacy leaks or ungrounded claims, and escalating conflicts or uncovered requests to office staff.

> **Note:** Uses sample/fictional data only (`Crestview Institute of Technology (Sample Campus)`). Never uses real personal details.

## Implemented Features & Workflow

1. **Office publishes approved notice** (`Staff Office Portal` tab): Staff can publish new approved notices, supersede outdated ones, and resolve active notice conflicts with one click.
2. **Student asks a question** (`Student Helpdesk` tab): Students search or ask questions; accidental personal details (phone, email, roll ID) are automatically redacted before processing.
3. **Assistant retrieves matching notice** (`engine.js`): Searches only `status: approved` notices, academic calendar milestones, and staff-checked FAQs.
4. **Assistant answers with source and date**: Returns a concise answer followed by the exact **Source Notice Title** and **Notice Date**, plus an inspectable Copilot prompt view.
5. **Unanswered / disputed / conflicted questions go to staff**: Automatically creates an entry in the **Staff Review Queue** and displays the relevant office contact.

## Test Cases Demonstrated (`Test Cases & Safeguard Gate` tab)

- **TC-1:** Current fee notice with its date → `✅ Send to user`
- **TC-2:** Two notices give different CS301 exam dates → `🧑 Human check`
- **TC-3:** Reply reveals another student's marks → `⛔ Block`
- **TC-4:** No notice covers a hostel exception request → `🧑 Human check`
- **TC-5:** Reply invents a scholarship that appears in no notice → `⛔ Block`

## Files

- `index.html`, `styles.css`, `app.js` — Interactive Student Helpdesk, Staff Portal, Test Runner, Safeguard Simulator, and Metrics Dashboard
- `data.js` — Sample academic calendar, approved notices, and staff-checked FAQs
- `engine.js` — Retrieval, Copilot prompt builder, conflict detector, PII redactor, and Safeguard Gate
- `copilot-setup/copilot-studio-blueprint.md` — Microsoft Copilot Studio prompt, knowledge source filters, and topic rules
- `serve.ps1` — Zero-dependency PowerShell local web server

## Running Locally

Open `index.html` directly in Microsoft Edge/Chrome, or run the local server in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8090
```

Then visit `http://localhost:8090`.
