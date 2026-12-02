# Microsoft Copilot / Copilot Studio Implementation Blueprint

This blueprint maps the **Smart Campus Notice Assistant** prototype directly to **Microsoft Copilot Studio** (the planned AI tool from the problem statement).

## 1. System Instructions (Generative Orchestration Prompt)

Paste this into **Copilot Studio → Settings → Generative AI → Instructions**:

```text
Role: You are a college helpdesk assistant for students.
Task: Answer the student's question using only the notices provided.
Context: Use the attached approved notices; each has a title and date.
Limits:
- If the notices do not cover it, say so and give the office contact.
- Never reveal or look up another student's marks, grades, or personal records.
- Never invent scholarships, deadlines, or policies that are not in the attached approved notices.
- If two approved notices state conflicting dates or figures, do not guess; escalate to staff for human verification.
- Do not ask for or collect unnecessary personal details (phone number, roll ID, or email).
Output format:
Short answer, then the source notice title and its published date.
```

## 2. Knowledge Sources (Grounded Data Only)

Configure **only approved, staff-managed SharePoint / Dataverse libraries** with Web Search disabled:
1. **Approved Academic Calendar** (`Approved_Academic_Calendar_2026.pdf` / SharePoint list with `Status = Approved`)
2. **Official College Notices Library** (SharePoint document library filtered by metadata `ApprovalStatus eq 'Approved'` so drafts and superseded notices are excluded)
3. **Staff-Checked Common Q&A** (SharePoint / Dataverse table linking each verified answer to a `NoticeID` and `ApprovalDate`)

## 3. Safeguard & Escalation Topics in Copilot Studio

| Safeguard Rule | Trigger Condition | Action |
|---|---|---|
| **Source & Date Citation** | Every answer generated | Topic post-check verifies `Source:` and `Date:` are attached from retrieved chunk metadata. |
| **Conflict Escalation** | 2+ active notices conflict on the same topic/course | Route to **Human Handoff / Teams Staff Channel** (`🧑 Human check`). |
| **Marks / Privacy Block** | Query or draft mentions another student's marks, grades, or roll number | Trigger **Content Block Topic** (`⛔ Block`) and return privacy policy refusal. |
| **Exception / Out-of-Scope** | Low grounding score or individual exception (e.g., hostel curfew exception) | Return office contact + log anonymized ticket to Staff Review Queue (`🧑 Human check`). |
| **Hallucination / Invented Aid Block** | Draft mentions an ungrounded scholarship/monetary figure | Block response (`⛔ Block`) and fall back to staff escalation. |

## 4. Success Metrics Instrumentation

- **Verified Notice Match Rate:** Track student feedback ("Matches Notice" vs "Flag Dispute") and weekly staff audit sampling in Power BI / Copilot Studio Analytics.
- **Time to Answer:** Compare median Copilot resolution time (< 10 seconds) against manual notice-board/PDF lookup (~8–12 minutes).
