# Resume Builder — Test Checklist

Run `npm run dev` and verify each item.

## Test Checklist (10 items)

- [ ] **1. All form sections save to localStorage**
  - Fill Personal Info, Summary, Education, Experience, Projects, Skills, Links
  - Refresh the page
  - All data should persist

- [ ] **2. Live preview updates in real-time**
  - Type in any form field on `/builder`
  - Right panel preview should update immediately as you type

- [ ] **3. Template switching preserves data**
  - Add content, then switch between Classic / Modern / Minimal
  - Same data should appear in each template layout
  - No data loss when switching

- [ ] **4. Color theme persists after refresh**
  - Select a color (e.g., Navy or Burgundy)
  - Refresh the page
  - Selected color should remain

- [ ] **5. ATS score calculates correctly**
  - Start with empty resume: score should be 0
  - Add name (+10), email (+10), summary >50 chars (+10), 1 experience with bullets (+15), 1 education (+10), 5+ skills (+10), 1 project (+10), phone (+5), LinkedIn (+5), GitHub (+5), action verbs in summary (+10)
  - Max score: 100

- [ ] **6. Score updates live on edit**
  - On `/builder` or `/preview`, add or remove content
  - ATS score and suggestions should update immediately

- [ ] **7. Export buttons work (copy/download)**
  - **Copy Resume as Text**: Copies plain text to clipboard
  - **Download PDF**: Shows toast "PDF export ready! Check your downloads."
  - **Print / Save as PDF**: Opens browser print dialog

- [ ] **8. Empty states handled gracefully**
  - Empty resume shows "Your resume will appear here" (builder) or "Add content in the Builder to see your resume here." (preview)
  - No crashes or broken layouts

- [ ] **9. Mobile responsive layout works**
  - Resize browser or use mobile view
  - Form and preview should stack or scroll appropriately
  - No horizontal overflow, readable text

- [ ] **10. No console errors on any page**
  - Open DevTools Console
  - Navigate: `/`, `/builder`, `/preview`
  - No red errors or warnings (minor warnings acceptable)

---

## ATS Scoring Rules (Reference)

| Rule                         | Points |
|------------------------------|--------|
| Name provided                | +10    |
| Email provided               | +10    |
| Summary > 50 chars           | +10    |
| 1+ experience with bullets   | +15    |
| 1+ education entry          | +10    |
| 5+ skills                   | +10    |
| 1+ project                  | +10    |
| Phone provided               | +5     |
| LinkedIn provided            | +5     |
| GitHub provided              | +5     |
| Action verbs in summary     | +10    |
| **Total**                    | **100**|

## ATS Score Zones

- **0–40**: Red — "Needs Work"
- **41–70**: Amber — "Getting There"
- **71–100**: Green — "Strong Resume"
