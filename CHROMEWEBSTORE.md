# Chrome Web Store Listing — AI-o-Meter

## Store Listing

**Extension Name**

AI-o-Meter

**Short Description**

Spot AI writing patterns in articles and drafts. Explore six signals in Chrome without uploading your text.

**Detailed Description**

Does an article sound formulaic? Curious why a draft feels repetitive? AI-o-Meter shows which writing patterns stand out and how they contribute to a score from 0 to 100.

Check an article as you read
Pin AI-o-Meter to your Chrome toolbar. On supported pages, the badge shows the score automatically. Click the icon to see the breakdown. Taller waves represent longer sentences, and the marker shows the overall score.

See what raised the score
Expand Stock phrases to see matches such as “delve into” and how many points the signal contributed. You can also explore sentence uniformity, formality, repeated words, paragraph openings, and the use of lists and dashes.

Review a draft privately
Choose Paste text, enter at least 20 words, then select Check text. Try the Journal, Blog or Report example and choose Return to my text to resume your draft. Closing the popup clears the draft, so keep your original copy.

How to read the result
A score of 62 means the passage shows a mix of patterns. It does not mean AI wrote 62% of the text. People and AI can use the same phrases and sentence structures. Use the score as a prompt to read more closely. It cannot establish authorship or misconduct.

The checks are designed for English. Short passages, formal documents and writing in other languages can give misleading results.

What stays on your device
AI-o-Meter needs site access to read supported pages and update the badge as you browse. Chrome runs the checks locally and temporarily caches page results for the tab. No account, text uploads or analytics.

Support and feedback
https://github.com/manjunth-r/ai-o-meter/issues

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Analyzes English writing patterns in web pages and pasted text on-device and explains a six-signal score.

**Primary Language** [REQUIRED]
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Location / Notes |
|---|---|---|---|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Extension Icon 48 | 48×48 PNG | ✅ Ready | `icons/icon-48.png` |
| Extension Icon 16 | 16×16 PNG | ✅ Ready | `icons/icon-16.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-1-read.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-2-signals.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-3-draft.png` |
| Screenshot 4 | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-4-examples.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ✅ Ready | `store-assets/small-promo-tile.png` |
| Marquee Promo Tile | 1400×560 PNG | ✅ Ready | `store-assets/marquee-promo-tile.png` |

---

## Audience and screenshot order (internal)

These are product-based audience hypotheses. Validate them with store conversion data and user interviews when available.

| Audience | What they need to decide | Screenshot |
|---|---|---|
| Readers of blogs, news and research summaries | Can I check an article without leaving the page? What does the number mean? | 1. Article score and its limits |
| Editors and content reviewers | Which phrases or patterns deserve a closer read? | 2. Expanded stock phrases with actual matches |
| Writers working on unpublished drafts | Will my text be uploaded? How do I check a passage? | 3. Local draft review and minimum length |
| First-time users and educators demonstrating writing style | Can I explore an example without losing my work? | 4. Journal example with draft recovery |

Lead with reading because automatic page scoring requires the least setup. Show the explanation before the editor so readers can interpret a score before applying it to their own work. Avoid positioning the tool for grading, hiring or misconduct decisions.

## Permissions Justification

| Permission | Type | Justification |
|---|---|---|
| `activeTab` | permissions | Required to access and evaluate the text content of the active webpage when the user opens the AI-o-Meter popup. |
| `tabs` | permissions | Required to read the active tab's domain name for header labeling and manage badge indicator updates per tab. |
| `storage` | permissions | Required to cache computed heuristic scores in session storage (`chrome.storage.session`) so scores persist seamlessly during active browsing without re-computing on every popup toggle. |
| `scripting` | permissions | Required as a fallback mechanism to safely extract text on dynamically loaded single-page applications. |
| `<all_urls>` | host_permissions | Required so the content script can evaluate article text across any news, blog, or documentation website the user visits. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No.

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|---|---|---|---|---|
| Personally identifiable info | No | No | N/A | No |
| Health info | No | No | N/A | No |
| Financial info | No | No | N/A | No |
| Authentication info | No | No | N/A | No |
| Personal communications | No | No | N/A | No |
| Location | No | No | N/A | No |
| Web history | No | No | N/A | No |
| User activity | No | No | N/A | No |
| Website content | Processed locally only | No | Evaluated locally for AI likelihood heuristics | No |

### Data Use Certification
- [x] Data is NOT sold to third parties.
- [x] Data is NOT used for purposes unrelated to the extension's core functionality.
- [x] Data is NOT used for creditworthiness or lending purposes.

---

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://github.com/manjunth-r/ai-o-meter/blob/main/PRIVACY.md

---

## Distribution

- **Visibility**: Public
- **Regions**: All regions
- **Pricing**: Free

---

## Developer Info

- **Publisher Name**: Manjunath R
- **Contact / Support URL**: https://github.com/manjunth-r/ai-o-meter/issues
- **Homepage URL**: https://github.com/manjunth-r/ai-o-meter

---

## Version History

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.1.0 | Pending | Spectrum waveform, AI Level icon, expandable signals, draft preservation and stable popup width. | In review |
| 1.0.0 | 2026-08-22 | Initial release with 6-signal heuristic detection engine, Icon Spectrum popup, dynamic badge indicators, and on-device processing. | Historical |

---

## 🚀 Step-by-Step Submission Guide for Chrome Web Store

1. **Log in to Developer Dashboard:**
   Go to [https://chrome.google.com/webstore/devconsole](https://chrome.google.com/webstore/devconsole).

2. **Upload Package:**
   - Select the existing extension and open the package upload screen.
   - Upload `dist/ai-o-meter-v1.1.0.zip`.

3. **Fill Out Store Listing:**
   - Copy the **Title**, **Short Description**, and **Detailed Description** from Section 1 above.
   - Upload icon (`icons/icon-128.png`).
   - Upload the four 1280×800 screenshots from `store-assets/`.
   - Select Category: **Productivity**.

4. **Privacy Tab:**
   - Set Single Purpose to: `Analyzes English writing patterns in web pages and pasted text on-device and explains a six-signal score.`
   - Paste the Permissions Justifications from the table above for `activeTab`, `tabs`, `storage`, `scripting`, and `<all_urls>`.
   - Set Data collection to **No** (all checkboxes cleared, all 3 certification boxes checked).
   - Provide Privacy Policy URL: `https://github.com/manjunth-r/ai-o-meter/blob/main/PRIVACY.md`.

5. **Submit for Review:**
   - Click **Submit for review**. Standard review typically takes 24–48 hours.
