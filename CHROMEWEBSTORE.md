# Chrome Web Store Listing — AI-o-Meter

> Last Updated: 2026-08-22

## Store Listing

**Extension Name** [REQUIRED]
AI-o-Meter

**Short Description** [REQUIRED]
<!-- Max 132 characters -->
Explore six writing patterns on any article with a local score, a sentence rhythm waveform and an interactive breakdown.

**Detailed Description** [REQUIRED]
<!-- Max 16,000 characters -->
AI-o-Meter checks six writing patterns on web pages or pasted text. Its 0–100 score cannot prove authorship or tell you what percentage of the text came from AI.

Analysis runs locally in your browser. Expand a signal to see how it affects the score.

Key Features:
- Spectrum × Fingerprint displays sentence lengths as a waveform. The marker and colored bars show the overall score.
- 6-Signal Transparent Breakdown:
  1. Burstiness: Analyzes sentence-length variation and natural writing rhythm.
  2. AI Cliché & Buzzword Density: Matches against a curated dictionary of 180+ overused LLM patterns ("delve into", "rich tapestry", "testament to", etc.).
  3. Vocabulary Diversity: Computes rolling Type-Token Ratio (TTR) to detect flat repetition.
  4. Structural Tells: Evaluates em-dash frequency, formulaic enumeration ("Firstly / Secondly"), and bullet patterns.
  5. Formality & Contraction Ratio: Distinguishes natural conversational contractions from stiff uncontracted prose.
  6. Transitional Opener Repetition: Detects repetitive paragraph starter tics ("Furthermore,", "Moreover,").
- The toolbar badge displays the current score on supported pages.
- Check your draft or try three examples. Return to your draft while the popup stays open.
- 100% Client-Side & Private: Your reading and browsing text never leaves your device. No backend servers, no analytics, no external API calls.

How to Use:
1. Pin the AI-o-Meter icon to your Chrome toolbar.
2. Browse to any article, blog post, or documentation page.
3. Check the toolbar badge for an instant score estimate.
4. Open the popup to inspect the score and expand any of the six writing signals.

Privacy & Trust:
AI-o-Meter processes all content on-device. No text, URLs, or browsing habits are ever collected, stored remotely, or transmitted.

Support & Feedback:
Open an issue or submit suggestions at https://github.com/manjunth-r/ai-o-meter/issues

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Analyzes webpage text on-device to estimate AI content likelihood and displays an explanatory heuristic breakdown.

**Primary Language** [REQUIRED]
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Location / Notes |
|---|---|---|---|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Extension Icon 48 | 48×48 PNG | ✅ Ready | `icons/icon-48.png` |
| Extension Icon 16 | 16×16 PNG | ✅ Ready | `icons/icon-16.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-1-human.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-2-mixed.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-3-ai.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ✅ Ready | `store-assets/small-promo-tile.png` |
| Marquee Promo Tile | 1400×560 PNG | ✅ Ready | `store-assets/marquee-promo-tile.png` |

---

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
   - Upload the three 1280×800 screenshots from `store-assets/`.
   - Select Category: **Productivity**.

4. **Privacy Tab:**
   - Set Single Purpose to: `Analyzes webpage text on-device to estimate AI content likelihood and displays an explanatory heuristic breakdown.`
   - Paste the Permissions Justifications from the table above for `activeTab`, `tabs`, `storage`, `scripting`, and `<all_urls>`.
   - Set Data collection to **No** (all checkboxes cleared, all 3 certification boxes checked).
   - Provide Privacy Policy URL: `https://github.com/manjunth-r/ai-o-meter/blob/main/PRIVACY.md`.

5. **Submit for Review:**
   - Click **Submit for review**. Standard review typically takes 24–48 hours.
