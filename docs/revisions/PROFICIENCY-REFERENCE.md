# Proficiency reference paper: format guide for the HIUSA manuscript

Reference: `C:/Users/JM/Downloads/Proficiency_Main & Official & Actual (1).pdf` (422 pages, US Letter). This guide merges six reader passes over the whole PDF (pages 1 to 70, 71 to 140, 141 to 210, 211 to 280, 281 to 350, 351 to 422) and my own re-checks of the pages where the readers disagreed.

How pages are cited: `pN` is the PDF page. Printed page number = PDF page minus 22 from PDF p23 on (p23 prints 1). Front matter prints roman numerals (p2 prints ii, p22 prints xxii). I write `p92 (70)` when the printed number matters.

Writing rule for HIUSA: the reference uses en dashes and em dashes in captions and prose. HIUSA must not. Where the reference has a dash, use a colon, a comma or a plain hyphen. This guide describes the reference's dashes in words only.

## 0. Where the readers disagreed, and how it was settled

I opened the PDF myself (pymupdf span data and rendered pages) for each of these.

| Point | Readers said | Settled by | Ruling |
|---|---|---|---|
| Figure caption size | Appendix reader: about 12 pt. Others: 11 pt | Span sizes on p93, p292, p323, p351: all 11.0 pt (title bold 11.0) | Captions are 11 pt everywhere, including the appendices |
| Page number size | Appendix reader: about 12 pt | Spans on p293, p323, p351, p399: 11.0 pt, y=36, x 523 to 542 | 11 pt everywhere |
| Level 1 heading size | One reader: 12 pt. Another: all 11 pt | Spans: 12 pt bold for Chapters I to III up to p91 (Rationale, Objectives, Scope, Significance, Related Literatures, Related Studies, Research Design, Software Engineering Methodology p76, Planning phase p77, Analysis-Design Phase p91). 11 pt bold from p129 on (Database Design p129, Data Dictionary p141, Network Design p184, Development phase p186, Testing phase p195, Implementation phase p218, Chapter IV sections p233, p241, Findings p254) | Reference drifts from 12 to 11 pt. HIUSA uses 12 pt for every level 1 heading (consistent, and inside the reference's own range) |
| Page number on landscape pages | One reader: visible bottom right. Another: hidden | p196 to p210 show a black number bottom right (x 703, y 557). p211 to p217 carry the number only in white (invisible). p129 to p134 and p57 show it rotated at the right edge | Number goes bottom right on landscape pages. Missing number on p211 to p217 is a reference slip, do not copy |
| Width of the use case field table | Label about 40 percent, value about 55 percent | Measured on p93 render: label column ends near x=320 pt, colon at x=325, value starts x=338. Label about 49 percent, colon about 3 percent, value about 46 percent of the 6 in table | Label column is about half the table. Value text is therefore narrow and tall |
| Arrowhead on include/extend | Reader: open arrowhead | Zoomed crops of Figures 22, 26, 27, 34 | Heads are small filled triangles on dashed lines |
| Table 61 header names | One reader listed "Test ID, Module, Related module, Status" | p209 render | Header is: Proponent, Test Case ID, Module 1, Integration Process, Module 2, Pre-condition, Expected Result, Result, Remarks |
| Ellipse counts per use case model | Counted only for some models | I counted every model from its rendered image (section 6) | Use section 6 table |
| Scope of readers 1 to 5 | Each said use cases are "not in range" | Use cases live only at p91 to p119 (reader 71 to 140) | Section 6 and 7 come from that reader plus my own checks |

## 1. Document skeleton

Order and page ranges in the reference:

| Part | PDF pages (printed) | Notes |
|---|---|---|
| Title Page | p1 (i, number not shown) | no logo, no border |
| Approval Sheet | p2 (ii) | |
| Abstract | p3 (iii) | one page, 7 keywords |
| Acknowledgement | p4 (iv) | British spelling in the paper, ends "The Researchers" |
| Dedication | p5 (v) | ends "The Researchers" |
| Table of Contents | p6 to p8 (vi to viii) | heading on first page only |
| List of Tables | p9 to p12 (ix to xii) | 77 tables |
| List of Figures | p13 to p22 (xiii to xxii) | 273 figures |
| Chapter I Introduction | p23 to p34 (1 to 12) | Rationale p23 to 25, Objectives p26, Scope and Limitations p27 to 29, Significance p30 to 31, Definition of Terms p32 to 34 |
| Chapter II Review of Related Literature | p35 to p66 (13 to 44) | Related Literatures p35 to 56 (11 topics), Conceptual Framework p57 to 58 (Figure 1, landscape), Related Studies p59 to 64 (5 systems, Figures 2 to 6), Comparative Matrix p65 to 66 (Table 1) |
| Chapter III Design and Methodology | p67 to p232 (45 to 210) | see the breakdown below |
| Chapter IV Presentation, Analysis, and Interpretation of Data | p233 to p255 (211 to 233) | Findings of the Study p254 to 255 sits inside Chapter IV |
| CONCLUSION | p256 (234) | |
| RECOMMENDATIONS | p257 (235) | |
| TRANSLATIONAL RESEARCH | p258 to 259 (236 to 237) | |
| REFERENCES | p260 to p275 (238 to 253) | |
| CURRICULUM VITAE | p276 to p280 (254 to 258) | one page per member, 5 members |
| APPENDICES A to O | p281 to p422 (259 to 400) | see section 11 |

There is no List of Abbreviations, no List of Appendices, no Chapter V, no Summary heading before the Conclusion. Chapter IV ends with "Findings of the Study", which plays the summary role (p254). Everything after Chapter IV is an unnumbered back matter heading.

Chapter III breakdown (this is where the use cases live):

| Section | PDF pages (printed) | Figures and tables |
|---|---|---|
| Chapter intro paragraph, Research Design, Method | p67 to 68 (45 to 46) | |
| Flow of the Study | p69 (47) | Figure 7 |
| Research Environment | p70 to 71 (48 to 49) | Figure 8 map |
| Respondents | p71 to 72 | Table 2 |
| Research Instrument | p72 | |
| Research Procedure, Gathering of Data | p73 | |
| Statistical Treatment of Data (Frequency and Percentage, Weighted Mean, Scoring Procedure) | p74 to 75 | Table 3 |
| Ethical Considerations | p75 | |
| Software Engineering Methodology (Agile) | p76 (54) | Figure 9 |
| Planning/Conception-Initiation Phase | p77 to 90 (55 to 68) | Business Model Canvas p78 (Fig 10), Program Workflow p79 to 85 (Figs 11 to 16), Validation Board p86 (Fig 17), Business Roadmap p87 (Fig 18), Functional Decomposition Diagram p88 to 89 (Fig 19), Gantt Chart p89 to 90 (Table 4) |
| Analysis-Design Phase | p91 to p185 (69 to 163) | |
| ... Use Case Diagrams | p91 to p119 (69 to 97) | Figure 20 main diagram p92, Figures 21 to 36 per use case p93 to p118 |
| ... Storyboard | p119 to p128 (97 to 106) | Figures 37 to 42 |
| ... Database Design | p129 to p134 (107 to 112) | Figures 43 to 48 |
| ... Entity Relationship Diagram | p135 to p140 (113 to 118) | Figures 49 to 54 |
| ... Data Dictionary | p141 to p182 (119 to 160) | Tables 5 to 56 |
| ... Network Design, Network Model, Network Topology | p184 to p185 (162 to 163) | Figures 55 to 57 |
| Development/Construction/Build Phase | p186 to p195 (164 to 173) | Technology Stack Diagram p186 to 187 (Fig 58), Software and Hardware Specifications Tables 57 to 58, Program Specification, Functional and Non-functional Requirements p189 to 192, List of Modules Table 59 p192 to 195 |
| Testing/Quality Assurance Phase | p195 to p217 (173 to 195) | Testing Plan, Unit Testing Table 60 p196 to 208, Integration Testing Table 61 p209 to 214, Alpha Testing Table 62 p215, Acceptance Testing Table 63 p216 to 217 |
| Implementation/Deployment Phase | p218 to p232 (196 to 210) | User Guide Figures 59 to 74, Installation Guide p232 |

Every chapter starts on a new page. Every back matter heading starts on a new page. Appendices each start on a new page.

Front matter details:

- Title page (p1): all centred, 11 pt. Title in bold ALL CAPS over two lines. Then "A Capstone Project", "Presented to the Faculty of the", college and university lines, "In Partial Fulfillment of the Requirements", "for the degree of ...", "By", members one per line as "Surname, Given names" in alphabetical order, adviser in bold with "Adviser" under it, then the month and year. No logo, no border. Gaps of about 1 to 1.5 in between blocks.
- Approval Sheet (p2): heading "APPROVAL SHEET" 12 pt bold centred. One justified paragraph with the full title in bold underlined. "RECOMMENDED:" block with adviser and IT research coordinator side by side (bold underlined name, role centred under it), then a rule. "APPROVED by the Examining Tribunal on" with "Oral Defense" in bold italic and blanks for verdict and date. Chairman centred, two members side by side, a thicker rule. "ACCEPTED and APPROVED in partial fulfillment..." then the Dean right aligned and a right aligned "Date:" blank.
- Abstract (p3): 12 pt bold centred heading, two justified paragraphs, about 330 words. States the problem, the pipeline, design, respondent counts (450 = 400 + 50) and findings with numbers (grand means 3.67, 4.03, 3.99 with the verbal word in quotes), then a blank line and "Keywords:" in regular followed by seven keywords in italic, Title Case, semicolon separated, ending with a period.
- Acknowledgement (p4) and Dedication (p5): centred bold caps heading, short first-line-indented paragraphs, closing line right aligned bold "The Researchers".
- TOC (p6 to p8): heading on the first page only. Dot leaders to a right aligned page number. Left indents 108, 144, 180, 216 pt (0.5 in per level). Bold ALL CAPS for front matter and chapter entries in the form "CHAPTER I: INTRODUCTION". Bold Title Case for the SDLC phase entries. Regular Title Case for everything else. After the chapters come bold caps CONCLUSION, RECOMMENDATIONS, TRANSLATIONAL RESEARCH, REFERENCES, CURRICULUM VITAE, APPENDICES, then regular caps "A. TRANSMITTAL LETTER" through "O. ETHICS COMMITTEE PROTOCOL APPROVAL" (letter, period, space, caps title).
- List of Tables (p9 to p12): header row bold "Table No. | Name | Page No.", names in ALL CAPS, one continuous numbering (Table 1 to 77), header not repeated on continuation pages.
- List of Figures (p13 to p22): header row bold "Figure No. | Name | Page No.", names in Title Case, one continuous numbering (Figure 1 to 273). Every test screenshot is listed.
- Do not copy: the TOC chapter title "Review of Related Literature and Studies" differs from the chapter page title "Review of Related Literature" (p6 versus p35). Use one title in both places.

## 2. Page and text format

Measured from the PDF (spans and positions, pages p23, p72, p93, p141, p233, p293, p351):

- Paper: US Letter, 8.5 by 11 in. Portrait except where noted below.
- Margins: left 1.5 in (text at x=108 pt), right about 1 in (text ends at 540 to 543 pt), top 1 in (first body line at y=72 to 74 pt). Bottom about 1 in (not measured, assumed from the other three sides).
- Font: Times New Roman only (regular and bold, italic used only for keywords and a few reference entries). Body 11 pt. Chapter and back matter titles, the appendix heading, and level 1 headings 12 pt bold. Captions, table text, page numbers 11 pt. Text colour black.
- Body paragraphs: justified, line pitch 19 pt on 11 pt type (1.5 spacing), first-line indent 0.5 in (x=144 against 108), no extra space between paragraphs. Headings take one line with no extra space before or after.
- Inside tables: single to 1.15 spacing (about 15 pt pitch), except the use case field block and the Steps table, which keep the 1.5 body spacing.
- Bullet lists: round filled bullet at about 0.25 in, text hanging at 0.5 in, ragged right (not justified) in the requirements lists (p189 to 192) and justified in the user guide (p218 to 231). 1.5 spacing.
- Numbered lists (Specific Objectives p26, Recommendations p257, Installation Guide p232): number hanging at about 0.25 to 0.4 in, text at 0.5 to 0.75 in, 1.5 spacing, justified.
- Page number: plain digits only, top right, 11 pt, y=36 pt (0.5 in from the top), right edge on the right margin. No "Page", no dash, no header text, no footer, no running title. Roman lower case through the front matter (title page counts as i but prints nothing, the number i never appears). Arabic from Chapter I, starting at 1.
- Number suppressed on: the title page, and the first page of each of Chapters I to IV (p23, p35, p67, p233). The count continues. The back matter headings (p256 CONCLUSION, p257, p258, p260, p276) and the appendix heading pages DO print a number.
- Landscape pages: p57 (Figure 1), p129 to p134 (database design), p196 to p217 (test tables). The number moves to the bottom right (rotated 90 degrees on the figure pages p57 and p129 to p134). Flowcharts (p80 to p85), the Gantt table (p90) and the ERD pages (p136 to p140) are landscape content rotated onto a portrait page with the number staying top right and the caption running up the right edge.
- Page numbering continues unbroken through the references, CVs and appendices (259 to 400). No restart, no "A-1".
- Citations: APA 7 author-date. Narrative "Gu and Levin (2021) observed", parenthetical "(Genelza, 2022; GGI Insights, 2024)" with "&" inside parentheses and "and" in running text, "et al." for three or more authors, semicolon between sources, citation before the full stop. Almost no direct quotes. Citations appear in Chapters I and II, in the methodology rationale (p76), and in Chapter IV interpretation (p234, p235, p239, p244). They do not appear in the design sections (p77 to p232).
- Voice: formal, third person ("the researchers"), hedged ("may", "appears to"). Paragraph connectors "Accordingly," "Moreover," "Furthermore," "Specifically," "Ultimately," "Overall,". Each Chapter II topic ends with "In conclusion" or "To sum up".
- Cross references are written inside the sentence in parentheses: "(see Figure 9 below)", "(refer to Figures 43 to 48)", "(see Table 3)", "(see Tables 5 to 56)". Every figure and table is announced by a paragraph before it and interpreted by a paragraph after it.
- Number and date formats: counts then percentages in parentheses "400 (88.9%)", means "(M = 4.12, SD = 0.65)", dates in tests as MM/DD/YYYY, dates in the Gantt as "02-May-25".
- Do not copy: a double space after "TABLE" on p249; the mix of "Table" and "table" in cross references; mixed decimal places.

## 3. Headings

All headings are unnumbered (no 3.1, no A.) and use Title Case unless stated. Left aligned flush with the margin, no indent, no colon, no trailing period (unless run-in).

| Level | Style | Reference examples |
|---|---|---|
| Chapter title | Two centred lines, bold 12 pt, ALL CAPS: "CHAPTER IV" then the title. New page, number suppressed. Chapters II to IV open with a one-paragraph intro before the first section heading | p23 CHAPTER I INTRODUCTION, p35 CHAPTER II REVIEW OF RELATED LITERATURE, p67 CHAPTER III DESIGN AND METHODOLOGY, p233 CHAPTER IV PRESENTATION, ANALYSIS, AND INTERPRETATION OF DATA |
| Front matter and back matter title | One centred line, bold 12 pt, ALL CAPS, new page | ABSTRACT p3, TABLE OF CONTENTS p6, CONCLUSION p256, RECOMMENDATIONS p257, TRANSLATIONAL RESEARCH p258, REFERENCES p260, CURRICULUM VITAE p276 |
| Appendix heading | Two centred lines, bold 12 pt, ALL CAPS: "APPENDIX C" then "SURVEY QUESTIONNAIRE". No colon or period after the letter. New page. A hidden 2.2 pt line "C. SURVEY QUESTIONNAIRE" feeds the TOC | p281, p293, p323, p399, p422 |
| Level 1 (section, SDLC phase) | Bold, left, Title Case. 12 pt in the reference through p91, 11 pt after | Rationale of the Study p23, Objectives of the Study p26, Scope and Limitations of the Study p27, Significance of the Study p30, Related Literatures p35, Related Studies p59, Research Design p67, Software Engineering Methodology p76, Analysis-Design Phase p91, Database Design p129, Data Dictionary p141, Testing/Quality Assurance Phase p195, Profile of the Respondents p233, Findings of the Study p254 |
| Level 2 (sub-section) | Bold 11 pt, left, Title Case, on its own line | General Objective and Specific Objectives p26, each Related Literatures topic (Feedback Collection, Sentiment Analysis ...) p35 to p55, each related system name p59 to p63, Network Model p184, Functional Requirements p189 |
| Run-in heading | Bold 11 pt, ends with a period, first-line indent, body text continues on the same line | Conceptual Framework. p57, Method. p68, Flow of the Study. p69, Respondents. p71, Business Model Canvas. p78, Use Case Diagrams. p91, Storyboard. p119, Entity Relationship Diagram. p135, Technology Stack Diagram. p186, Unit Testing. p195, Classification of Respondents. p233, User Guide. p218, Installation Guide. p232 |
| Role guide heading | Bold ALL CAPS 11 pt, left | (GUEST) USER'S GUIDE p218, STUDENT'S GUIDE p223, FACULTY'S GUIDE p225, UNIVERSITY ADMIN'S GUIDE p227, PLATFORM ADMIN'S GUIDE p230 |
| Questionnaire headings | Title line bold caps centred 11 pt "STUDENT QUESTIONNAIRE"; section lines bold left "Section A: Demographic Information" | p294, p302 |

Other heading facts:

- Only the two-level structure (bold standalone heading, then bold run-in heading) is used inside Chapter III and IV. There is no third level.
- "DEFINITION OF TERMS" (p32) is centred bold caps, unlike the other Chapter I sections. Treat it as a slip and left align it like its siblings (HIUSA decision, not a reference rule).
- Run-in headings in Translational Research (p258) are plain, not bold. Do not copy.
- Heading text repeats the TOC wording exactly (case included), and the TOC lists levels 1 and 2 plus the run-in names that matter (Gathering of Data, Statistical Treatment of Data).
- Every section ends with a closing paragraph ("In conclusion", "Overall", "Taken together") in Chapters I and II, and with an interpretation paragraph after each figure or table in Chapters III and IV.

## 4. Figures and captions

Caption (identical on p57, p92, p93, p184, p218, p292, p323, p351, p399):

- Text pattern: `Figure N: Title`. "Figure N:" in regular weight, the title in bold and underlined. 11 pt Times New Roman. Centred under the image. Colon after the number (not a period, not a dash). No period at the end.
- Placed directly below the figure. No gap between image and caption. The next paragraph or heading starts straight under the caption.
- Numbering: one continuous sequence across the whole paper, no chapter prefix, no "Figure A-1". Figure 1 to Figure 273.
- Capitalisation: Title Case in the body (Figures 1 to 74). Sentence case in the appendices (Figures 75 to 273), for example "Valid credentials". Long captions wrap to a second centred line with the same bold underline.
- Sub-parts inside a title use a spaced hyphen: "University Registration Form - Step 1" (p219). The dash used in the model captions in the reference is an en dash, which HIUSA replaces with a spaced hyphen or a colon.
- In text: the figure is named before it appears and explained after ("The figure above (see Figure 18) presents ..." p87). Callout wording: "(refer to Figure 10)", "(see Figures 11 to 16 below)", "As illustrated in the figure above (refer to Figure 1)".
- Image size: full text width (432 pt, 6 in) for screenshots and most diagrams, no border, no drop shadow, no source line under it. Diagrams may be scaled down when tall: the use case images run from 366 to 432 pt wide (section 6).
- The project logo sits inside the picture of the main diagrams (canvas, workflows, roadmap, validation board, main use case diagram), never in a page header.
- A figure that does not fit moves to the next page and leaves white space (p184 to p185, p186 to p187).
- Do not copy: Figure 19 caption with a period (p89), bold colon on p184, mismatched title inside the picture versus caption (Figure 25 and Figure 27, p99 and p102).

Figure number map of the reference (HIUSA numbering will differ, the block order is the point):

| Figures | Content | PDF pages |
|---|---|---|
| 1 | Conceptual Framework (landscape) | p57 |
| 2 to 6 | Related system screenshots, one per compared system | p59 to p63 |
| 7 | Flow of the Study (Input, Process, Output) | p69 |
| 8 | Map of the Research Environment | p71 |
| 9 | Agile cycle | p77 |
| 10 | Business Model Canvas | p78 |
| 11 to 16 | Program Workflow: General, Students, Faculty, Department Heads, University Admin, Platform Admin | p80 to p85 |
| 17, 18, 19 | Validation Board, Business Roadmap, Functional Decomposition Diagram | p86, p87, p89 |
| 20 | Use Case Diagram (main) | p92 |
| 21 to 36 | System Use Case Models | p93 to p118 |
| 37 to 42 | Storyboard screens | p120 to p127 |
| 43 to 48 | Database Design, 6 modules | p129 to p134 |
| 49 to 54 | Entity Relationship Diagram, 6 modules | p135 to p140 |
| 55, 56, 57 | Network Design, Network Model, Network Topology | p184 to p185 |
| 58 | Technology Stack Diagram | p187 |
| 59 to 74 | User Guide screenshots | p218 to p231 |
| 75 | Map of the Research Environment (Appendix B) | p292 |
| 76 to 131 | Unit test pairs CASE-001 to CASE-028 | p323 to p350 |
| 132 to 227 | Unit test pairs CASE-030 to CASE-077 | p351 to p398 |
| 228 to 273 | Integration test pairs INT-001 to INT-023 | p399 to p421 |

Figure placement in the reference lists: the List of Figures gives each of the 273 figures with its printed page, in Title Case.

## 5. Tables and captions

Caption (all tables, p65, p72, p141, p196, p233):

- ABOVE the table. Two centred lines, regular weight (not bold, not underlined), 11 pt, ALL CAPS: line 1 "TABLE 64", line 2 "CLASSIFICATION THE RESPONDENTS". No colon, no period. Split tables put the group in brackets at the end of the title: "(STUDENT)", "(FACULTY)".
- One continuous numbering (Table 1 to Table 77), no chapter prefix. The in-text mention is "Table 64" or "(see Table 7)", in prose the first mention comes before the table.
- The explanatory paragraph starts directly under the table border with no gap. It restates what the table shows and ties it to the system.
- No "Source" line and no notes under tables. No "(continued)" label.
- A table that does not fit starts after its caption and splits at a row boundary. The reference does not repeat the header row on the next page (Table 1 p66, Table 5 p142, Table 59 p193 to 195, Table 60 p197 onward, the Likert tables p220 to p230). HIUSA may repeat the header row as an improvement, but must not add "(continued)".
- Table grid: solid black 1 pt on every cell, full grid, table width equal to the text width (432 pt portrait).
- Header fill: light blue, bold, centred. The reference uses slightly different blues (#D9E8F7 data dictionary, #DAE8F7 and #DCE9F7 Chapter III tables, #CFE2F3 Chapter IV and Table 61, #C9D9F7 Table 59). HIUSA uses one blue, #D9E8F7, for all.
- Column widths: set explicitly so no word breaks mid-word. The reference breaks words ("Managemen/t", "Technologi/es", "SIZ/E", "REQUIRED/?") and HIUSA must not.

Table inventory:

| Tables | Content | Pages | Format notes |
|---|---|---|---|
| 1 | Comparative Matrix | p65 to p66 | 7 columns (Features, Proficiency, 5 systems). First column bold feature name with the citation in regular on a new line. Heavy check mark or heavy cross, centred. Header pale blue, row about 1.4 in tall. Paragraph below re-cites every source |
| 2 | Distribution of Respondents | p72 | Respondents, No. of Respondents, Percentage (%). Bold TOTAL row. Prose gives the exact counts first, the table the rounded percentages |
| 3 | Scoring Points | p75 | Scale, Range, Rating Description, Further Interpretation. Five rows 5 down to 1, e.g. "4.21 to 5.00" Strongly Agree (SA) |
| 4 | Gantt Chart | p90 | Spreadsheet image rotated onto the portrait page. Columns TASK ID, TASK TITLE, TASK LEAD, START DATE, END DATE, then month and week columns. Phase rows shaded. Legend (In progress, Target, Done). Team block at the bottom. The caption "TABLE 4 / GANTT CHART" is above it |
| 5 to 56 | Data Dictionary, one per database table | p141 to p182 | see below |
| 57, 58 | Software Specifications, Hardware Specifications | p187 to p188 | Two columns, no header fill, left aligned, merged bold title row, bold group rows ("Back-end :", "Front-end:") |
| 59 | List of Modules | p193 to p195 | 7 columns: Proponents, Modules, Students, Faculty, Dept. Heads, University Admin, Platform Admin. Proponent merged down each block, merged bold module title row, one row per feature with a centred "*" per role, closing row "No. of point (1 point per module per user)" with counts |
| 60 | Unit Testing | p196 to p208 | Landscape, 9 columns: Proponent, Module Name, Unit Name, Date Tested, Test Case ID, Test Case Description, Expected Result, Actual Result, Result. Proponent and Module Name merged vertically. CASE-001 to CASE-077, date 09/16/2025, "Performed as Expected", "Passed" |
| 61 | Integration Testing | p209 to p214 | Landscape, 9 columns: Proponent, Test Case ID, Module 1, Integration Process, Module 2, Pre-condition, Expected Result, Result, Remarks. INT-001 to INT-023. In the reference the Result column holds "Performed as Expected" and Remarks holds "Passed". Keep the meanings straight in HIUSA |
| 62 | Alpha Testing | p215 to p216 | Landscape checklist. Test Criteria, Poor, Fair, Good, Very Good. Group rows "GRAPHICAL USER INTERFACE (GUI)" and "SYSTEM PERFORMANCE & FUNCTIONAL COVERAGE". Criterion text: bold term then explanation in brackets. Rating cells blank |
| 63 | Acceptance Testing | p217 | Landscape checklist. Attribute being evaluated, Poor, Fair, Good, Very Good, Excellent, Comment. 9 attributes |
| 64 to 77 | Chapter IV tables | p233 to p253 | see section 9 |

Data dictionary tables (Tables 5 to 56, p141 to p182):

- Four columns in this order: Field Name, Constraints, Data Type, Description. Header bold centred pale blue. All cells centred.
- Field names snake_case, plain text (not bold, not code font). Order inside a table: primary key, foreign keys (the tenant key early), business columns, status and flags, then created_at, updated_at, is_active last.
- Constraints vocabulary: PK, FK, "FK; Not Null", "FK, Not Null; On Delete Cascade", "Not Null; Unique", "Null", "Not Null, Default: Current Timestamp", "Not Null, Default: True".
- Data types: int, varchar(255), text, timestamp, boolean, date, tinyint, bigint unsigned, decimal(5,4), char(64), and enums inline as enum('a','b').
- Description: one sentence ending in a period, plain English, often with "(e.g., ...)".
- A second table "SPECIAL TABLE CONSTRAINTS OF <TABLE_NAME> TABLE" follows directly when a table has a UNIQUE, CHECK or composite key (17 of 52). Columns: Constraint Name, Type, Columns Involved, Description. Names in snake_case with a prefix such as chk_ or unique_. Type values UNIQUE CONSTRAINT, CHECK CONSTRAINT, PRIMARY KEY.
- Captions: "DATA DICTIONARY OF <TABLE_NAME> TABLE" with the table name in UPPER_SNAKE_CASE.
- After each table (or table pair) one justified paragraph beginning "This table (see Table 7) ..." covering what it stores, why, its relations, the constraint, what it enables. The last one starts "Finally". The section opens with one paragraph saying what a data dictionary is "(see Tables 5 to 56)".
- Tables are ordered by dependency: onboarding, tenancy, registration tokens, users and roles, academic structure, evaluation forms, answers, submissions, AI outputs, aggregates, notifications, background jobs.
- Do not copy: Table 10 caption in mixed case (p148), Table 39 title naming the wrong table (p167), "enium" typo (p151), field names breaking mid-word.

## 6. Use case diagrams

This is the part the panel flagged, so the details are measured. All of it sits in `Analysis-Design Phase`, under the run-in heading "Use Case Diagrams." (p91).

### 6.1 Lead-in (p91, printed 69)

- The Analysis-Design intro paragraph names the tools in the order they appear: Use Case Diagrams, Storyboards, Database Design, ERD, Data Dictionaries, then the network pieces.
- "Use Case Diagrams." is a run-in paragraph naming the five actor roles and the core functions. A second paragraph says "the diagrams (refer to figures 20 to 36)" and links the AI tools to the user experience.
- No page break between the heading and the main diagram. The main diagram is on the next page.

### 6.2 Main diagram, Figure 20 (p92, printed 70)

- One portrait page. One picture, 382 by 618 pt (5.3 by 8.6 in), centred, with the caption below: "Figure 20: Use Case Diagram of Proficiency" (title bold underlined).
- System boundary: one tall rounded rectangle, dark navy outline about 2 px. The PROFICIENCY logo sits inside at the top. No title text. (This is the only diagram with a logo and no title.)
- 12 use cases stacked in one vertical column, light-blue ellipses with navy outline: Onboard University, Manage Universities, Login Account, Manage Profile, View Role-based Dashboard, Manage Evaluations, Process Evaluations, View Evaluation History, View Evaluation Results, Generate AI-based Suggestions, Manage Reports, Receive Notifications.
- 5 actors as stick figures outside the box, label under each. Left column top to bottom: Student, Faculty, Department Head. Right column: University Admin (upper), Platform Admin (lower).
- Associations are plain solid thin dark lines from the actor to each use case it can reach. No include or extend arrows and no stereotype labels on the main diagram. Student, Faculty, Department Head have no line to Onboard University or Manage Universities.
- This is the "level 1" view. Each of its 12 use cases is opened in a "level 2" System Use Case Model (6.3). The dashboard use case opens into five role models.

### 6.3 Per use case models, Figures 21 to 36 (p93 to p118)

16 models for the 12 use cases (the dashboard is split by role into 5). Each is one picture, then its caption, then its description (section 7). I counted ellipses, arrows and actors from the rendered images.

| Fig | Model (caption title) | Picture on PDF page (printed) | Actors (left; right) | Ellipses | `<<includes>>` | `<<extends>>` | User steps / system sub-steps | Picture width pt |
|---|---|---|---|---|---|---|---|---|
| 21 | Onboard University | p93 (71) | University Admin; Platform Admin | 8 | 6 | 0 | 7 / 11 | 432 |
| 22 | Manage Universities | p95 (73) | Platform Admin; none | 8 | 4 | 1 | 6 / 10 | 380 |
| 23 | Login Account | p97 (75) | All Users (list of the 5 roles in brackets); none | 4 | 1 | 1 | 4 / 6 | 432 |
| 24 | Manage Profile | p98 (76) | All Users; none | 3 | 1 | 0 | 4 / 5 | 432 |
| 25 | View Role-Based Dashboard (Student) | p99 (77) | Student; none | 3 | 1 | 0 | 2 / 3 | 409 |
| 26 | View Role-Based Dashboard (Faculty) | p101 (79) | Faculty; none | 6 | 2 | 1 | 2 / 3 | 408 |
| 27 | View Role-Based Dashboard (Department Head) | p102 (80) | Department Head; none | 10 | 3 | 3 | 4 / 5 | 432 |
| 28 | View Role-Based Dashboard (University Admin) | p104 (82) | University Admin; none | 10 | 3 | 3 | 4 / 5 | 432 |
| 29 | View Role-Based Dashboard (Platform Admin) | p106 (84) | Platform Admin; none | 5 | 1 | 0 | 4 / 4 | 419 |
| 30 | Manage Evaluations | p107 (85) | University Admin; none | 13 | 8 | 1 | 5 / 12 | 383 |
| 31 | Process Evaluations | p109 (87) | Student over Department Head; none | 6 | 4 | 0 | 3 / 7 | 432 |
| 32 | View Evaluation History | p111 (89) | Student over Department Head; none | 6 | 3 | 0 | 3 / 4 | 432 |
| 33 | View Evaluation Results | p112 (90) | Faculty, Department Head, University Admin stacked; none | 12 | 7 | 4 | 6 / 6 | 366 |
| 34 | Generate AI-Based Suggestions | p115 (93) | Faculty over Department Head; none | 11 | 8 | 2 | 4 / 7 | 432 |
| 35 | Manage Reports | p116 (94) | Faculty, Department Head, University Admin stacked; none | 8 | 5 | 2 | 3 / 5 | 388 |
| 36 | Receive Notifications | p118 (96) | All Users (list); Proficiency (System) as a secondary actor | 5 | 3 | 0 | 4 / 5 | 432 |

Totals: 118 ellipses over 16 models, 3 to 13 per model (median 7). The step and sub-step counts are the numbered items found in each description's Steps table (my count from the text layer, the sub-step number counts the "1.1" style lines).

What each model draws:

- Box: a rounded rectangle, dark navy outline, as the system boundary. The model's title is inside the box at the top, bold serif, centred (for example "Onboard University", "View Role-Based Dashboard (Department Heads)" on two lines). No logo in these boxes.
- Ellipses: light-blue fill, navy outline, serif label, verb first. Actor-linked ellipses are the main use cases. Sub use cases sit in the same box with no actor line.
- Actors: stick figure outside the box, name in regular serif under it. Single actor on the left for most models. Two or three actors stack vertically on the left with all lines fanning to the right (Figures 31 to 35). Two-sided only where a second party acts: Figure 21 (University Admin left, Platform Admin right) and Figure 36 (All Users left, "Proficiency (System)" right as the system actor). Roles that share a flow are grouped in one actor named "All Users" with the five roles listed in brackets underneath (Figures 23, 24, 36).
- Include: a dashed line with a small filled arrowhead pointing from the base use case to the included one, with `<<includes>>` typed in small bold text on the line. The reference spells it "includes" with an s. The pattern is a user-facing action including its validation or data load: Enter Login Credentials to Validate Credentials, Access Students Dashboard to Load Dashboard Data, Submit Evaluation to Validate Submission Time, Access Evaluation History Page to Load Past Evaluations.
- Extend: a dashed line with a small filled arrowhead pointing from the optional behaviour to the base use case, `<<extends>>` on the line. Pattern: Reset Password extends Enter Login Credentials (Figure 23), Own Evaluation Results Mode, Department-Level Mode, Specific Faculty Mode extend Switch View/Mode (Figures 27, 28), Override Open-Ended Limit extends Toggle and Specify Open-Ended Questions (Figure 30), Export Suggestions extends View AI Suggestions (Figure 34), Export Reports extends View Reports (Figure 35).
- Where connectors get crowded (Figures 30, 33, 34) the reference uses long dashed diagonals and labels along the edge. They are readable but busy. HIUSA should keep a model to 13 ellipses or fewer, as the reference does.
- Size on the page: width 6 in (432 pt) in 9 models, scaled down to 366 to 419 pt in the other 7 (Figures 22, 25, 26, 29, 30, 33, 35). Figure 28 runs from x=117 to x=549 pt, past the right margin (540 pt). Heights from 171 to 321 pt (2.4 to 4.5 in). The panel sheet (Appendix F, p312) records "Use Cases: be consistent in the pixel size" and the final version still varies. HIUSA rule: every per use case model exactly 6 in wide, height as it comes, never wider than the text block.
- Dashboard split: one model per role. Titles inside the box say "(Students)" and "(Department Heads)" while the captions say "(Student)" and "(Department Head)". Keep title and caption identical.
- Caption: "Figure 21: System Use Case Model - Onboard University" below the picture, bold underlined title (the reference uses an en dash inside the title, HIUSA uses a spaced hyphen).
- Not used anywhere: generalization arrows between actors, notes, packages inside the box, numbering of use cases (no UC-01 labels), a legend.
- Slips not to copy: "Univerity Admin" in Figure 35; "Load Performance Trends Data" appears twice in Figure 33; "Reset Password" is in the Login diagram but has no step in the description (p97 to p98).

### 6.4 Layout on the page

- Models and descriptions run continuously. No page break between use cases. The next model's picture starts directly under the previous Steps table with about one line of gap (p98 shows Figure 24 starting right after Figure 23's table).
- A picture can land at the bottom of a page and its description starts on the next page (Figure 25 at p99 bottom, its fields on p100). Tables split across pages.
- Per model: about 1.5 to 3 pages including the picture. The whole section from the intro p91 to the last Steps table p119 is 29 pages (printed 69 to 97).
- The section ends without a closing paragraph. The next run-in heading "Storyboard." begins on p119 (y=411) directly under the last Steps table.

## 7. Use case descriptions

Placement: immediately after the model's caption. No heading, no table caption, no "Table N" (use case descriptions are not in the List of Tables), no page break.

### 7.1 Field block (p93, p97, p98, p118)

Six fields in this exact order and with exactly this label text:

1. Use Case Name
2. Purpose
3. Triggering Actor
4. Brief Description
5. Precondition
6. Post-condition

- Layout: a borderless 3-column block. Column 1 is the bold label, left aligned, about half the table width. Column 2 is a bold colon in its own narrow column. Column 3 is the value, regular, justified, 1.5 spacing, about 46 percent of the width. The value wraps into a narrow tall column.
- Rows are separated by about half a line of extra space (field pitch 30 pt against a 19 pt line).
- Size 11 pt Times New Roman. Labels never carry a trailing colon in the label cell (the colon is its own cell).
- Value style: Use Case Name is the plain name with no period. Purpose, Brief Description, Precondition, Post-condition are full sentences ending in a period. Triggering Actor is a comma list of roles ("Student, Faculty, Department Head, University Admin, Platform Admin"), or a role with a bracketed explanation ("Incoming Admin (an Admin representing a university that is not yet registered in the platform)", p93), or "System: Students, Faculty, Department Heads, Admins" for the notification case (p118).
- Content: Purpose is one sentence starting "To ...". Brief Description is 1 to 3 sentences naming actor, action and role variation. Precondition names the logged-in or authorised state ("The user is logged into the system with an existing profile."). Post-condition states the visible outcome. AI-related cases name the model (XLM-RoBERTa, KeyBERT, Gemini).
- No other fields. No Primary Actor, Alternative Flow, Exception, Priority, Frequency, Business Rules.

### 7.2 Steps table (p94, p98, p99)

- A bold left aligned label "Steps" (no colon) directly above the table, at the table's left edge.
- Table: 2 columns of equal width (about 3 in each), full text width, heavy black outer border about 2 pt, a heavy vertical divider, a heavy rule under the header row, NO horizontal lines between rows, no shading. Text 11 pt, 1.5 spacing, justified.
- Header row: "USER/S" and "SYSTEM", bold, centred, both caps. The label is "USER/S" exactly.
- User column numbers each step 1., 2., 3. System column numbers the response with the same stem: user step 3 gets system 3.1, 3.2, 3.3. A user step with no system response simply has an empty system cell (user step 2 on p99 has no system step at all).
- Row alignment: a user step starts at the same row as its first system sub-step. Rows grow by blank space so the numbers align across the columns.
- Voice: user steps start "The <Actor> ..." ("The Incoming Admin accesses the university onboarding page."). System steps start with a bare third-person verb: "Displays", "Validates", "Stores", "Notifies", "Loads", "Generates".
- Branches are system sub-steps: "3.2. If invalid, displays an error message and prompts retry." then "3.3. If valid, authenticates the user and determines their role." (p98). Variants are prefixed inside the user text: "(For create)", "(For edit)", "(Optional)", "(For Faculty)", "(For Department Head)" (p108 to p109, p116).
- Length: 2 to 7 user steps, 3 to 12 system sub-steps, typical 4 user steps. The longest user step text runs 3 to 4 lines in the narrow column.
- A table that splits across pages gets its top border redrawn on the next page with no header row (p98). HIUSA may repeat the header row.
- Slips not to copy: "5.1.f rejected" for "5.1. If rejected" (p94); inconsistent "(Students)" or "(Student)" in titles.

### 7.3 What sits between descriptions

Nothing. After the last row of the Steps table the next model's picture starts about one line below, then its caption, then its field block. No heading, no divider, no "Use Case 2" label, no page break.

## 8. Other diagrams

The reference has no context diagram, no DFD, no system architecture block diagram (other than the technology stack picture), no sequence diagram, no class diagram and no activity diagram. What it does have:

| Diagram | Where | Format |
|---|---|---|
| Conceptual Framework, Figure 1 | p57 to p58, landscape | Run-in "Conceptual Framework." Actor panels (rounded pale blue, user icons) left, platform admin panels right, grey "Web-based Platforms" box containing the faculty evaluation system box and four sub-systems, orange database cylinders, citations inside the boxes, circular system node. Next page starts "As illustrated in the figure above (refer to Figure 1), ..." |
| Flow of the Study, Figure 7 | p69 | Three tall rounded boxes INPUT, PROCESS, OUTPUT, bold caps headings above, bullets inside, two block arrows between, logo in the OUTPUT box. About 316 pt wide, centred. Three paragraphs after it explain Input, Process, Output |
| Agile cycle, Figure 9 | p77 | Ring diagram with a thin black border |
| Business Model Canvas, Figure 10 | p78 | Full width, logo top right, one paragraph before and one after |
| Program Workflow, Figures 11 to 16 | p79 to p85 | Intro on p79. One flowchart per page, one General plus one per role, drawn landscape and rotated onto a portrait page, caption rotated up the right edge. START dark navy rounded box with white text, FINISH light blue rounded box, process boxes light blue rectangles, decisions as diamonds, bold Yes and No on arrows, lettered connector circles A to E (General links to the role flows: A Student, B Faculty, C Department Heads, D University Admin, E Platform Admin). Logo inside the chart. No text between pages p80 to p85 |
| Validation Board, Figure 17 | p86 | Bold centred line "Startup Idea. <TITLE IN CAPS>" above the figure |
| Business Roadmap, Figure 18 | p87 | Winding road picture |
| Functional Decomposition Diagram, Figure 19 | p89 | Top node system name, five role boxes, three module branches (Feedback Management, Insights and Reporting, Platform Management), colour coded by role |
| Gantt Chart, Table 4 | p90 | see section 5 |
| Storyboard, Figures 37 to 42 | p119 to p128 | see below |
| Database Design, Figures 43 to 48 | p129 to p134 | see below |
| ERD, Figures 49 to 54 | p135 to p140 | see below |
| Network Design, Model, Topology, Figures 55 to 57 | p184 to p185 | Each has its own heading ("Network Design." run-in, "Network Model", "Network Topology"), one paragraph before (8 to 11 lines), the picture, caption. Canva-style solid blue image 432 pt wide, white caps title inside at top left, white line icons (desktop, laptop, cloud, database, globe), white connector lines. Topology is a star around a CLOUD hub |
| Technology Stack Diagram, Figure 58 | p186 to p187 | Run-in "Technology Stack Diagram." Three rounded columns in darker blues: FRONT-END, BACK-END & DATABASE, AI / ML. Each tool an isometric tile with logo and label |

Storyboard (p119 to p128):

- Run-in "Storyboard." plus a second paragraph ("this storyboard serves as both a design reference and a communication tool ... may not be the final look or output").
- Per screen block, continuous, no page breaks: four paragraphs "Module Name: ...", "Screen No: 1", "Screen Name: ...", "Description: ..." (bold label, regular value, left aligned, description a justified paragraph of 2 to 4 sentences with no indent); the screenshot at about 80 percent text width, centred, no border; caption "Figure 37: Landing Page"; a grid table with a bold caps header (not shaded) ITEMS, TYPE, REQUIRED?, DATA TYPE, SIZE, one row per UI element (Type values: Text, Button, Link, Image, Textbox, Dropdown, Label, Checkbox, Progress Bar, Navigation, File Upload, Widget, Text Display); then "Logic:" as a plain lead-in and a numbered list of 4 to 9 present tense sentences. Six screens: Landing Page, University Registration Steps 1 to 3, Login Page, Student Dashboard.
- Header row is not repeated across pages. Column widths must be wide enough that "REQUIRED?" and "SIZE" do not wrap (p125 slip).

Database Design (p129 to p134):

- Heading "Database Design", one intro paragraph naming the six modules "(refer to Figures 43 to 48)": University Registration and Onboarding; Departments and Academic Structure; Users, Roles, and Assignments; Academic Programs, Subjects, and Enrollment; Evaluation Forms and Answer Records; Analytical, AI, and Aggregation.
- One landscape page per module figure (Figure 43 shares its page with the intro). Table boxes with a blue header bar holding the table name, rows "PK/FK | column_name | type" with alternating grey stripes, dashed connectors. Tables owned by another module appear as a stub "users (see in module 3)". Caption "Figure 44: Database Design of Proficiency (Module 2: Departments & Academic Structure)".

ERD (p135 to p140):

- Run-in "Entity Relationship Diagram." intro on p135 (portrait with Figure 49). Figures 50 to 54 are portrait pages with the diagram rotated 90 degrees and the caption running up the right edge. Same six modules, same names as the database design figures.
- Chen-style: light-blue rounded rectangles for entities, diamonds for relationships (Has, Creates, Assigned, Submits, Belongs, Aggregates), ellipses for attributes (primary key dashed outline, foreign key dotted outline), cardinality marks on connectors, a LEGENDS box ("Primary Key", "Foreign Key") on every ERD figure, cross-module entities labelled "users (see in module 3)".

## 9. Chapter IV results pattern (p233 to p255)

- Heading: "CHAPTER IV" and "PRESENTATION, ANALYSIS, AND INTERPRETATION OF DATA", two centred bold caps lines, new page, number suppressed, then an intro paragraph ("This chapter presents the analysis and interpretation of data gathered for Proficiency, focusing on respondent profiles, the current faculty evaluation process, perceptions of the proposed mechanisms, and acceptance of the system's key features.").
- Order is by survey section, not by objective. Bold left headings, in this order:
  1. Profile of the Respondents (p233 to p241): eight run-in blocks, each a bold run-in heading, a one to two sentence definition ("This refers to ..."), the table, then the text. Classification of Respondents (Table 64), Age and Gender (65), Program/Department (66), Position (67), Year Level (68), Usage of the Current Faculty Evaluation System (69), Frequency of Participation in Faculty Evaluations (70), Frequency of Reviewing Faculty Evaluation Results (71).
  2. Current Process of the Existing System (p241 to p244): Tables 72 (student) and 73 (faculty), one shared interpretation.
  3. Mechanism or Techniques of the Proposed System (p244 to p249): Tables 74 and 75, shared interpretation p247 to p249.
  4. Top/Key Features of the Proposed System (p249 to p254): Tables 76 and 77, shared interpretation p252 to p254.
  5. Findings of the Study (p254 to p255): five paragraphs of prose, no table.
- Section recipe: bold heading; one intro paragraph naming the instrument ("Using a Likert scale, they rated statements on ..."); table caption; table; directly beneath it a paragraph "Table N presents ..." that restates the numbers as "400 (88.9%)"; then one or two interpretation paragraphs (what it means for the system, a citation tie such as "This distribution aligns with ...", and a link back "Relating this to Proficiency, ...").
- Paired student and faculty Likert tables get one combined analysis after both: "The analysis of Tables 72 and 73 reveals that ...", inline "(M = 4.12)" or "(M = 4.55, SD = 0.65)", students compared to faculty, ties to earlier sections, 3 to 4 cited studies, closing "In summary," or "Overall, the findings validate ...". Four to six paragraphs, 1.5 to 2 pages.
- Frequency tables: 3 columns "category | FREQ | %", header bold caps pale blue, category in caps for fixed values and Title Case for named units, TOTAL row bold. Two-level header for grouped tables (Table 65: AGE RANGE with MALE, FEMALE, OTHERS, TOTAL each over FREQ and %; Table 66 PROGRAM/DEPARTMENT with STUDENT, FACULTY, TOTAL over FREQ and %). Percent to two decimals.
- Likert tables (72 to 77): four columns STATEMENT (about 45 percent, numbered "1." inside the cell, left aligned), MEAN, STANDARD DEVIATION, QUALITATIVE DESCRIPTION (centred, vertically middle). Last row GRAND MEAN, bold, with its mean, SD and verdict. Verdict words Strongly Agree, Agree, Neutral, Disagree, Strongly Disagree. Reverse-worded control items carry the key words in CAPS ("I am REQUIRED TO REVEAL my identity ...") and score low with "Disagree".
- Do not copy: Table 66 row versus total mismatch (8.22 against 7.56), Table 70 percentage sums, Table 76 means to four decimals and an SD with nine decimals, verdict words that contradict the mean (Table 76 items 4, 10, 14), bracketed drafting tags left in statements ("(sentiment analysis)", "(Keyword Extraction -KeyBERT)") on p245 to p246, "Table 77 GRAND MEAN SD 0.062" style outliers.
- Note for the orchestrator: the HIUSA panel sheet (docs/PANEL-COMMENTS-1129.md, Panel 2) asks for results organised by objective with an evaluation-status table. The reference organises by survey section. Keep the reference's table, caption and interpretation formats, and choose the section order separately.

## 10. Conclusion, recommendations, translational research

- Findings of the Study (p254 to p255): inside Chapter IV, bold left heading, 5 paragraphs, no bullets. Opens "The study revealed that <system> ... effectively addresses ...", states the design, the respondent count (n = 450 = 400 + 50), key findings, then the open-ended comments from students and faculty, closes "Overall, the findings confirm ...".
- CONCLUSION (p256): centred bold caps 12 pt, new page, 4 paragraphs, about one page. Walks the objectives by ordinal ("Addressing the first objective, ...", "Through the second and third objectives, ..."), includes a limitations paragraph and ends by pointing to the recommendations.
- RECOMMENDATIONS (p257): centred bold caps, intro paragraph ending in a colon, numbered list 1 to 7. Each item: number, bold lead phrase ending in a colon, then 3 to 4 plain sentences ("1. Advance the sentiment analysis module: Further fine-tune the XLM-RoBERTa model ..."). Addressed to future developers and researchers. Hanging indent, justified, 1.5 spacing.
- TRANSLATIONAL RESEARCH (p258 to p259): centred bold caps. Opens with the primary aim, then three phase paragraphs (Initial Implementation Phase, Integration and Training Plan, Expansion and Sustainability), a bullet list of the system's four components (bold name, en dash in the reference, description), and a data privacy sentence naming RA 10173. About 1.3 pages, page 2 mostly blank.
- REFERENCES (p260 to p275): centred bold caps heading first page only. APA 7, hanging indent 0.5 in, alphabetical by first author surname, journal and book titles italic, DOI as a URL. The reference justifies the entries which stretches long DOIs, HIUSA left aligns. No "&amp;" artefacts, italics applied to every entry.
- CURRICULUM VITAE (p276 to p280): "CURRICULUM VITAE" heading on the first page only, then one page per member in the order Branzuela, Cortes, Sira, Tan, Barluado. Per page: name in bold caps left, address, phone, email on separate lines, passport-style photo top right (about 1 in wide, blue background, formal attire), a full-width rule, then bold headings "Personal Information" (Birthdate, Civil Status, Citizenship), "Educational Attainment" (Tertiary, Secondary, Primary), "Achievements & Experiences" and "Certificates & Seminar" as bullets (bold item with the date in brackets, institution on the next line in plain). Page numbers continue (254 to 258).

## 11. Appendices (p281 to p422, printed 259 to 400)

Order used by the reference, each on a new page with a two-line heading (section 3):

| Appendix | Title | PDF pages |
|---|---|---|
| A | Transmittal Letter | p281 to p291 (11 signed letters, one per recipient, scanned full page under the heading on the first page only) |
| B | Map of Research Environment | p292 (one full-width map image, caption "Figure 75: Map of the Research Environment") |
| C | Survey Questionnaire | p293 to p309 |
| D | Research/Research Project Hearing Notice | p310 |
| E | 1S - Title Approval for Student Research | p311 |
| F | 2S - Compliance Checklist | p312 to p313 (records the panel revisions) |
| G | 3S - Proposal Defense Phase Payment | p314 |
| H | 8S - Assessment Rubrics for Proposal Hearing | p315 |
| I | 10S - Adviser's Acceptance | p316 to p317 |
| J | 11S - Statistician/Content Expert's Acceptance | p318 to p319 |
| K | 12S - Validation Sheet for Researcher-Made Instrument | p320 |
| L | 13S - Attendance Sheet for Proposal Hearing | p321 to p322 (p322 is a photo page with one bold centred caption line over two photos, no figure number) |
| M | Unit Testing | p323 to p398 |
| N | Integration Testing | p399 to p421 |
| O | Ethics Committee Protocol Approval | p422 |

Presentation rules:

- Heading: "APPENDIX C" over "SURVEY QUESTIONNAIRE", bold caps centred 12 pt. About one line of gap, then the body. Continuation pages carry no heading.
- Scanned forms (A, D to L, O): full-width page image (about 6 in wide) straight under the heading, no caption, no figure number, no explanatory text, original colours and handwriting kept. Two-page forms put the second page at the top of the next page with no heading.
- Appendix C survey (p293 to p309): cover letter "Dear Participants," with an indented justified paragraph, a plain "Your Participation Matters:" with three bullets (Confidentiality and Anonymity, Data Security, No Personal Identifiers), "Warm regards," then bold "The Research Team" and the members surname first. Then STUDENT QUESTIONNAIRE (p294 to p301) and FACULTY QUESTIONNAIRE (p302 to p309), each with five sections: A Demographic Information (bold numbered question text, hollow square checkboxes left of each option, "Others: ____"), B Current Process of the Existing System, C Mechanism or Techniques of the proposed system, D Top/Key Features of the Proposed System, E Recommendations (indented paragraph, 4 bullets, bold "Your Answer:" and ruled lines). Sections B to D open with a scale legend table (5 equal columns: Strongly Agree (5), Agree (4), Neutral (3), Disagree (2), Strongly Disagree (1), second row SA, A, N, D, SD) then a statement table `# | Statement | SA | A | N | D | SD` with five empty tick cells per row, full 1 pt grid, no shading, bold header. Reverse-coded control items carry key words in bold caps. Tables have no number and no caption in the appendix. Item counts: student B 16, C 17, D 14; faculty B 15, C 16, D 16. Each section starts on a new page.
- Appendix M unit testing (p323 to p398): heading on p323 only. One test case per page, forced page break. The record is plain label-colon-value lines, not a table, labels regular weight, 11 pt, 1.5 spacing, left aligned:
  - Line 1: `Proponent: ...` and `Module Name: ...` (p323, p351 show Module Name on its own line).
  - Line: `Unit Name: ...`, `Date Tested: MM/DD/YYYY`, `Test Case ID: CASE-001` spread across one line, last field at the right margin.
  - `Test Description: ...`, `Expected Result: ...`, `Actual Result: Performed as Expected`, `Result: Passed`.
  - Then two full-width screenshots stacked: Figure A the test evidence (editor with the test and the terminal showing the pass), Figure B the application screen showing the result. Captions below each, centred, label regular and title bold underlined, sentence case, no final period. Caption A is the Test Description text, caption B is the Expected Result text.
  - Each unit has 3 to 4 cases: a happy path, a validation or rejection case, sometimes an edit or duplicate case. Records are grouped by proponent and module so each member's cases are contiguous.
- Appendix N integration testing (p399 to p421): heading on p399. One record per page. Lines: `Proponent: ...`, `Module Names: A and B` (plural, two modules joined by "and"), `Date Tested: MM/DD/YYYY` left with `Test Case ID: INT-001` right aligned, `Pre-condition: ...`, `Expected Result: ...`, `Actual Result: Performed as Expected` left with `Result: Passed` right aligned. Two screenshots with captions: A from the Pre-condition text, B from the Expected Result text. INT-001 to INT-023.
- Defects in the reference not to copy: CASE-029 missing, CASE-071 used twice and CASE-072 missing, description and expected result mismatched on CASE-035, expected result written as an input ("Submit without required filters." p397), trailing period inconsistent, stray leading space on the Proponent line, cropped charts (p382 to p385), Table 60 dates (09/16/2025) that do not match Appendix M dates (04/05/2025, 10/20/2025).
- Panel feedback recorded in Appendix F (p312 to p313): consistent use case picture size, thorough Chapter IV analysis, accessible references, explain the FDD and the Flow of the Study, improve UI/UX, remove extra Definition of Terms entries, tighten the appraisal sheet spacing. Appendix H (p315) lists the 8S rubric: initial and final pages, Chapter 1, Chapter 2, Chapter 3, Minimum Viable Product, manuscript mechanics.

## 12. Checklist: HIUSA must match

Skeleton
1. Order: Title Page, Approval Sheet, Abstract, Acknowledgement, Dedication, Table of Contents, List of Tables, List of Figures, Chapters I to IV, Conclusion, Recommendations, Translational Research, References, Curriculum Vitae, Appendices (p1 to p422).
2. No chapter beyond IV, no Summary heading, no list of abbreviations: Findings of the Study closes Chapter IV (p254).
3. Chapter I order: Rationale of the Study, Objectives of the Study, Scope and Limitations of the Study, Significance of the Study, Definition of Terms (p23 to p34).
4. Chapter II order: intro paragraph, Related Literatures, Conceptual Framework, Related Studies, Comparative Matrix (p35 to p66).
5. Chapter III order: intro, Research Design, Method, Flow of the Study, Research Environment, Respondents, Research Instrument, Research Procedure, Statistical Treatment of Data, Ethical Considerations, Software Engineering Methodology, then the five SDLC phases (p67 to p232).
6. Analysis-Design Phase order: Use Case Diagrams, Storyboard, Database Design, ERD, Data Dictionary, Network Design, Model, Topology (p91 to p185).
7. Chapter IV order: Profile of the Respondents, Current Process of the Existing System, Mechanism or Techniques of the Proposed System, Top/Key Features of the Proposed System, Findings of the Study (p233 to p255).
8. Every chapter, back matter title and appendix starts on a new page.
9. TOC chapter titles match the chapter page titles word for word (the reference's p6 versus p35 mismatch is a slip).
Page and text
10. US Letter, left margin 1.5 in, right, top and bottom 1 in.
11. Times New Roman only; body 11 pt; chapter, back matter, appendix titles and level 1 headings 12 pt bold; captions, table text and page numbers 11 pt.
12. Body justified, 1.5 line spacing, 0.5 in first-line indent, no space between paragraphs.
13. Table cells single spaced; use case field block and Steps table at 1.5.
14. Page number top right at 0.5 in, plain digits, 11 pt, no header or footer text.
15. Roman numerals through the front matter (title page counts as i, shows nothing), arabic from Chapter I at 1, never restarting through the appendices.
16. Suppress the number on the title page and on the first page of Chapters I to IV; back matter and appendix heading pages keep their number.
17. Landscape only for Figure 1, the database design figures and the wide test tables; the number sits bottom right on those pages and is never missing.
18. APA 7 author-date citations ("and" in text, "&" in brackets, "et al." from three authors, semicolons between sources), almost no direct quotes.
19. Third person, hedged voice; each Chapter II topic ends with "In conclusion" or "Overall".
20. No dashes of any kind in HIUSA text (the reference uses en and em dashes; use colon, comma or hyphen).
Headings
21. Chapter heading: two centred bold caps lines "CHAPTER III" then the title; chapters II to IV have a one-paragraph intro before the first section heading.
22. Back matter title: one centred bold caps 12 pt line.
23. Level 1: bold 12 pt Title Case, left, unnumbered, no colon (HIUSA uses 12 pt throughout).
24. Level 2: bold 11 pt Title Case, left, unnumbered.
25. Run-in heading: bold 11 pt, ends with a period, first-line indent, text continues on the same line.
26. Only two heading levels inside Chapter III and IV; no 3.1 style numbers.
27. User Guide role headings bold caps, left: "(GUEST) USER'S GUIDE", "STUDENT'S GUIDE" and so on, one per role (add a Department Head guide, the reference lacks one).
Figures
28. Caption below the figure, centred, 11 pt: "Figure N: " regular then the title bold underlined, colon after the number, no final period.
29. One continuous figure sequence across the paper including the appendices; no chapter prefix.
30. Title Case captions in the body, sentence case for the test screenshots in the appendices.
31. Name each figure in the text before it appears and explain it in a paragraph after it.
32. Figures 6 in wide where they are screenshots or diagrams, no border, no source line; logo inside the diagram, never in the page header.
33. List of Figures: "Figure No. | Name | Page No.", names in Title Case, every figure listed with its printed page.
Tables
34. Caption above, two centred lines, regular, ALL CAPS: "TABLE 12" then the title; no colon or period; group in brackets for split tables.
35. One continuous table sequence, Table 1 to the last; List of Tables "Table No. | Name | Page No.", names in ALL CAPS.
36. Grid: 1 pt black on every cell, full text width, header bold centred on one light blue (#D9E8F7).
37. Column widths set so no word breaks inside a cell.
38. Explanatory paragraph directly under each table; no source line, no "(continued)" label.
39. Comparative matrix: feature column bold with the citation in regular beneath, heavy check mark and heavy cross, paragraph after re-citing every source.
40. Data dictionary: 4 columns Field Name, Constraints, Data Type, Description; snake_case names; PK, FKs, business fields, flags, created_at, updated_at, is_active last.
41. Constraints table "SPECIAL TABLE CONSTRAINTS OF <TABLE> TABLE" (Constraint Name, Type, Columns Involved, Description) after every table with UNIQUE, CHECK or composite keys.
42. Data dictionary paragraph after each table starts "This table (see Table N) ..."; last one starts "Finally".
43. Software and Hardware Specifications as plain two-column tables with bold group rows; List of Modules with proponent column, "*" per role and the points row.
44. Unit and integration test tables landscape with merged Proponent and Module cells; IDs CASE-nnn and INT-nnn with no gaps or duplicates; the Result and Remarks columns hold the right values.
45. Alpha and Acceptance checklists: bold term plus bracketed explanation, shaded group rows, blank rating cells (4 levels for alpha, 5 plus Comment for acceptance).
Use case diagrams
46. Main diagram on its own portrait page: one rounded navy system box with the logo inside at the top and no title, 12 use cases in a vertical stack, 5 actors (3 left, 2 right) with plain solid lines, no include or extend, caption "Figure N: Use Case Diagram of <System>".
47. Treat the main diagram as level 1 and give every one of its use cases a level 2 "System Use Case Model" picture; split role-dependent use cases (the dashboard) into one model per role. Jade's default ruling on design decision 2 (recorded 2026-12-03 by the orchestrator, open for him to overturn): the role dashboard stays folded into Login Account; no separate View Role-Based Dashboard use case or per-role dashboard models, because Jade's 2026-12-01 ruling is that Part 5 must be shorter (the panel said too many pages) and per-role dashboard models would add pages.
48. Each model: rounded navy box with the bold use case name as title centred at the top, no logo, light-blue ellipses, stick-figure actors outside the box with a plain label.
49. Each model has 3 to 13 ellipses; actor-linked ones are the main use cases, the others are sub use cases with no actor line.
50. Include: dashed line, small filled arrowhead from base to included, `<<includes>>` on the line (spelled with an s, as in the reference). Extend: dashed, arrowhead from the optional behaviour to the base, `<<extends>>` on the line.
51. Actors on the left, stacked when several; a second side only for a secondary or system actor (Figure 21 and Figure 36 pattern); shared flows use one grouped "All Users" actor with the roles in brackets.
52. Every model picture exactly 6 in wide (the panel flagged inconsistent size), title inside the picture identical to the caption.
53. Caption "Figure N: System Use Case Model <hyphen> <Use Case Name>", title bold underlined, below the picture.
54. Order inside each model block: picture, caption, field block, "Steps", Steps table; nothing else.
55. Field block labels in this order and spelling: Use Case Name, Purpose, Triggering Actor, Brief Description, Precondition, Post-condition.
56. Field block layout: borderless, bold label column about half the width, bold colon column, regular justified value column, about half a line of space between fields.
57. Value text: name without period, other fields full sentences ending in a period, Triggering Actor as a comma list of roles.
58. "Steps" in bold left above the table; table 2 equal columns "USER/S" and "SYSTEM", bold centred header, heavy 2 pt outer border, heavy divider, no row lines, no shading.
59. User steps "1. The <Actor> ...", system responses "1.1. <Verb>s ..." with the user step number as the stem; branches as "If invalid ... / If valid ..." sub-steps; variants prefixed "(For X)" or "(Optional)".
60. 2 to 7 user steps and 3 to 12 system sub-steps per use case; every use case in the diagram has a step set and every step set matches its diagram (no orphan "Reset Password").
61. Models and descriptions run continuously: no page break, no heading and no divider between use cases; tables may split across pages.
62. No use case numbers or UC codes, no extra fields (Alternative Flow, Exception, Primary Actor).
Other diagrams
63. Lead-in paragraph before and interpretation paragraph after every diagram.
64. Program workflows: one General plus one per role, landscape rotated on portrait pages, START navy, FINISH light blue, diamonds for decisions, bold Yes and No, lettered connector circles, logo inside.
65. Conceptual framework on one landscape page with citations inside the boxes, followed by a page explaining it ("As illustrated in the figure above ...").
66. Flow of the Study as INPUT, PROCESS, OUTPUT boxes with two arrows, three explanatory paragraphs after it.
67. Storyboard block per screen: Module Name, Screen No, Screen Name, Description, screenshot, caption, ITEMS | TYPE | REQUIRED? | DATA TYPE | SIZE table, "Logic:" numbered list.
68. Database Design: intro naming the modules, one landscape figure per module with PK/FK table boxes and "(see in module N)" stubs, caption "Database Design of <System> (Module N: Name)".
69. ERD: same modules and same names as the database design, Chen-style with a LEGENDS box on every figure, caption "Entity Relationship Diagram of <System> (Module N: Name)".
70. Network Design, Network Model, Network Topology and Technology Stack Diagram as four separate figures, each with its own heading and paragraph.
71. No context diagram or DFD exists in the reference; adding one is optional and must use the same caption and figure rules.
Chapter IV, back matter, appendices
72. Chapter IV by section: bold heading, intro paragraph naming the instrument, table, "Table N presents ..." paragraph with counts and percentages in brackets, interpretation tied to a citation and to the system.
73. Paired group tables share one combined analysis ("The analysis of Tables X and Y reveals ...") with (M = x.xx, SD = x.xx) inline.
74. Frequency tables "category | FREQ | %" with a bold TOTAL row; Likert tables "STATEMENT | MEAN | STANDARD DEVIATION | QUALITATIVE DESCRIPTION" with a bold GRAND MEAN row; two decimals everywhere; verdict word must agree with the mean.
75. Reverse-worded control items with CAPS key words; no bracketed drafting tags inside statements.
76. Findings of the Study: prose, 5 paragraphs, ends "Overall, the findings confirm ...".
77. Conclusion walks the objectives by ordinal; Recommendations is an intro line plus numbered items with a bold lead phrase and a colon.
78. Translational Research section after Recommendations with phased paragraphs and a data privacy sentence (RA 10173).
79. References APA 7, hanging indent, left aligned, alphabetical, italics consistent.
80. CV: one page per member, same layout, "CURRICULUM VITAE" heading on the first page only.
81. Appendix heading two centred bold caps lines "APPENDIX C" and the title, 12 pt, new page, hidden TOC entry "C. TITLE"; TOC lists "C. TITLE" in caps.
82. Appendix order: transmittal letter, map, survey questionnaire, university forms, approval documents, then Unit Testing, Integration Testing; scanned forms full width under the heading with no caption.
83. Survey: cover letter, separate student and faculty questionnaires, Sections A to E as in Appendix C.
84. Unit and integration test records: one test per page, plain label lines (not a table), unit and integration field order as in section 11, two stacked screenshots with captions A and B taken from the record text.
85. Dates MM/DD/YYYY; "Actual Result: Performed as Expected" and "Result: Passed" only when true; IDs sequential with no gaps.
