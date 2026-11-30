# T-010: The seven provisional officer responses and what establishes acceptability

> **Superseded on 1 December 2026.** The worst-case bound in this file is superseded by the exact recompute from the raw survey exports, `T-010-exact-recompute.md` (same folder; script output in `D:/Claude/scratch/hiusa-r28/t010-exact/results.txt`). That recompute finds that 0 of the 52 officer items change interpretation band without the seven provisional responses (officer rows 1, 2, 3, 4, 204, 209 and 237), with the largest change in any item mean 0.088, and its section 6 replaces the grand-mean comparison in section 7 below. Quote the exact figures from `T-010-exact-recompute.md`, not the bound ranges, the 0.044 margin or the 4.36 figure below. The bound is kept below as the method that needs no raw data.

Prepared for the research group to edit. Source text: the PAIRFECT manuscript. Page numbers are the printed page numbers (the number printed at the head of each page in the text copy; they agree with the table of contents). Every number is either quoted from the paper with its table or page, or computed by the script `D:/Claude/scratch/hiusa-r28/t010/bound.py` from an input file of values transcribed from the paper's own tables (`officer_items.csv`, same folder).

## 1. What the panel asked

Panel 2, recommendation: "Resolve the seven provisional records and survey scoring first because both affect the headline results." Panel 2, question 1: "What exactly establishes acceptability, and do the seven provisional financial officer responses change the finding?"

## 2. What the paper says about the seven records

- Screening rule (Chapter III, page 60): sincerity checks are paired, oppositely worded statements in Sections B, C and D. "Respondents who failed two or more direct sincerity checks were classified as invalid, while neutral responses, unanswered items, and inconsistencies requiring further examination were reviewed rather than automatically rejected." The screening "distinguished strictly valid responses from those provisionally included for further review."
- Counts (page 60): 456 initial responses, 398 included (87.28%), 58 excluded (12.72%). The 398 are 391 strictly valid and seven provisionally included SBO Officer responses. The SBO Officer group is 204 (51.26%), made up of 197 strictly valid and seven provisional.
- Officer counts again (Chapter IV, Table 96 discussion, page 635): the 204 officers were drawn from 247 initially collected officer responses, of which 197 were strictly valid, seven provisional and 43 excluded.
- Findings (page 673): "The officer sample is based on the included records in the updated officer-analysis workbook, including seven provisionally included responses flagged for review."
- What the paper does not say: why each of the seven was flagged (which rule they met), whether the seven are counted in the officer means in Tables 110, 113 and 116, or what the means are without them. The 204 in the tables implies they are counted.

[EVIDENCE NEEDED: the reason each of the seven was flagged (for example one failed sincerity check, or an unanswered item), taken from the screening sheet. The group has the raw export; the paper does not.]

## 3. What establishes acceptability in the paper

Objective 4 (Chapter I, page 7) is "Evaluate the level of acceptability of the proposed system." The paper sets no separate acceptability threshold. The only rule is the Likert interpretation scale in Table 3 (pages 64 to 65), which the Scoring Procedure says is used to "determine the overall acceptability of the proposed system":

| Scale | Mean range | Description |
|---|---|---|
| 5 | 4.21 to 5.00 | Strongly Agree |
| 4 | 3.41 to 4.20 | Agree |
| 3 | 2.61 to 3.40 | Neutral |
| 2 | 1.81 to 2.60 | Disagree |
| 1 | 1.00 to 1.80 | Strongly Disagree |

In practice the decision rule is therefore: an item or a grand mean in the 4.21 to 5.00 band is read as strong agreement, and strong agreement across the three respondent groups is read as support for the proposed mechanisms and features (Findings, pages 673 to 674: "Respondents also expressed strong agreement with the proposed mechanisms"; officer grand means 4.39 for mechanisms and 4.37 for key features).

What this establishes, and what it does not, in the paper's own words (page 674): "These measures reflect respondents' ratings of proposed functionality, rather than independently verified system outcomes." and "actual system effectiveness is a separate matter for implementation testing and evaluation." Chapter IV (page 665) says the findings "establish respondents' acceptance of the proposed mechanisms rather than independently confirming their operational effectiveness." The hands-on User Acceptance Testing instrument (Table 95, pages 611 to 612) appears in Chapter III as a blank rating form (Poor to Excellent). I found no completed UAT results anywhere in the paper.

So the honest statement of what the evidence supports is: Objective 4 is answered by perceived agreement with proposed features among 398 respondents. It is not answered by hands-on acceptance testing, which has no reported results.

[EVIDENCE NEEDED: completed UAT forms (Table 95 instrument) from organizational decision-makers who used the deployed system, with the number of participants and the ratings per attribute. The group can get this by running the UAT scenarios on the deployed system and collecting the forms.]

## 4. Method: worst-case bound without the raw data

The raw responses are not available, so the exact officer means without the seven cannot be recomputed here. A bound can be computed from the paper's own tables.

Let M be a printed mean over all 204 officers. Let the seven provisional responses on an item each take any value between the scale minimum (1) and maximum (5). The mean of the remaining 197 responses is

M197 = (204 x M - sum of the seven values) / 197

The seven values sum to between 7 x 1 = 7 and 7 x 5 = 35, so

lowest M197 = (204 x M - 35) / 197, highest M197 = (204 x M - 7) / 197.

Worked example, Table 110 item 4 (M = 4.28): lowest = (873.12 - 35) / 197 = 4.254, highest = (873.12 - 7) / 197 = 4.397.

This is the widest possible range. It assumes all seven gave the extreme value on every item, which a response that passed the sincerity checks could not do on both a statement and its opposite. Two sensitivity checks are included: printed means are rounded to two decimals, so a second pair of bounds lets the true 204-response mean lie anywhere within 0.005 of the printed mean (column "Can change if rounding allowed"); and each bound is rounded to two decimals before it is placed in a Table 3 band, as the paper does.

Scope: the SBO Officer Likert tables are Table 110 (current process, 20 items), Table 113 (proposed mechanisms, 16 items) and Table 116 (key features, 16 items), each with a grand mean. The other tables that report 204 officers (Tables 100, 101, 104 and 107) are counts of respondent characteristics, not Likert means, so no band can change; their counts and percentages could move by at most seven respondents (7 of 204 is 3.43%) and would need the raw export to restate.

Items marked "reverse" are the negatively worded half of a sincerity pair (for example Table 113 item 14, "...MORE THAN ONE vote"). A low mean on them is the expected, supportive result and the paper labels it Strongly Disagree. The band is taken on the printed scale, as the paper does.

## 5. Results

Bands are from Table 3. "Band low to high" is the band at the lowest and at the highest possible M197. "Can change" is yes when the two ends do not both fall in the band shown now.

### Table 110: Current process of the existing system (SBO Officer, 20 items; pages 653 to 654)

| Item | M with 204 | Lowest M with 197 | Highest M with 197 | Band now | Band low to high | Band could change | Could change if rounding allowed |
|---|---|---|---|---|---|---|---|
| 1 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 2 | 4.40 | 4.379 | 4.521 | Strongly Agree | Strongly Agree | no | no |
| 3 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 4 | 4.28 | 4.254 | 4.397 | Strongly Agree | Strongly Agree | no | no |
| 5 | 4.40 | 4.379 | 4.521 | Strongly Agree | Strongly Agree | no | no |
| 6 | 4.44 | 4.420 | 4.562 | Strongly Agree | Strongly Agree | no | no |
| 7 | 4.39 | 4.368 | 4.510 | Strongly Agree | Strongly Agree | no | no |
| 8 | 4.29 | 4.265 | 4.407 | Strongly Agree | Strongly Agree | no | no |
| 9 | 4.34 | 4.317 | 4.459 | Strongly Agree | Strongly Agree | no | no |
| 10 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 11 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 12 | 4.31 | 4.285 | 4.428 | Strongly Agree | Strongly Agree | no | no |
| 13 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 14 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 15 (reverse) | 1.70 | 1.583 | 1.725 | Strongly Disagree | Strongly Disagree | no | no |
| 16 | 4.34 | 4.317 | 4.459 | Strongly Agree | Strongly Agree | no | no |
| 17 (reverse) | 1.66 | 1.541 | 1.683 | Strongly Disagree | Strongly Disagree | no | no |
| 18 | 4.36 | 4.337 | 4.479 | Strongly Agree | Strongly Agree | no | no |
| 19 (reverse) | 1.67 | 1.552 | 1.694 | Strongly Disagree | Strongly Disagree | no | no |
| 20 | 4.40 | 4.379 | 4.521 | Strongly Agree | Strongly Agree | no | no |
| Grand mean | 3.96 | 3.923 | 4.065 | Agree | Agree | no | no |

### Table 113: Mechanisms or techniques of the proposed system (SBO Officer, 16 items; pages 660 to 661)

| Item | M with 204 | Lowest M with 197 | Highest M with 197 | Band now | Band low to high | Band could change | Could change if rounding allowed |
|---|---|---|---|---|---|---|---|
| 1 | 4.41 | 4.389 | 4.531 | Strongly Agree | Strongly Agree | no | no |
| 2 | 4.37 | 4.348 | 4.490 | Strongly Agree | Strongly Agree | no | no |
| 3 | 4.47 | 4.451 | 4.593 | Strongly Agree | Strongly Agree | no | no |
| 4 | 4.41 | 4.389 | 4.531 | Strongly Agree | Strongly Agree | no | no |
| 5 | 4.41 | 4.389 | 4.531 | Strongly Agree | Strongly Agree | no | no |
| 6 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 7 | 4.34 | 4.317 | 4.459 | Strongly Agree | Strongly Agree | no | no |
| 8 | 4.43 | 4.410 | 4.552 | Strongly Agree | Strongly Agree | no | no |
| 9 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 10 | 4.30 | 4.275 | 4.417 | Strongly Agree | Strongly Agree | no | no |
| 11 | 4.41 | 4.389 | 4.531 | Strongly Agree | Strongly Agree | no | no |
| 12 (reverse) | 1.63 | 1.510 | 1.652 | Strongly Disagree | Strongly Disagree | no | no |
| 13 | 4.45 | 4.430 | 4.573 | Strongly Agree | Strongly Agree | no | no |
| 14 (reverse) | 1.58 | 1.458 | 1.601 | Strongly Disagree | Strongly Disagree | no | no |
| 15 | 4.44 | 4.420 | 4.562 | Strongly Agree | Strongly Agree | no | no |
| 16 (reverse) | 1.58 | 1.458 | 1.601 | Strongly Disagree | Strongly Disagree | no | no |
| Grand mean | 4.39 | 4.368 | 4.510 | Strongly Agree | Strongly Agree | no | no |

### Table 116: Top/key features of the proposed system (SBO Officer, 16 items; pages 667 to 669)

| Item | M with 204 | Lowest M with 197 | Highest M with 197 | Band now | Band low to high | Band could change | Could change if rounding allowed |
|---|---|---|---|---|---|---|---|
| 1 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 2 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 3 | 4.43 | 4.410 | 4.552 | Strongly Agree | Strongly Agree | no | no |
| 4 | 4.38 | 4.358 | 4.500 | Strongly Agree | Strongly Agree | no | no |
| 5 | 4.41 | 4.389 | 4.531 | Strongly Agree | Strongly Agree | no | no |
| 6 | 4.39 | 4.368 | 4.510 | Strongly Agree | Strongly Agree | no | no |
| 7 | 4.34 | 4.317 | 4.459 | Strongly Agree | Strongly Agree | no | no |
| 8 | 4.39 | 4.368 | 4.510 | Strongly Agree | Strongly Agree | no | no |
| 9 | 4.32 | 4.296 | 4.438 | Strongly Agree | Strongly Agree | no | no |
| 10 | 4.33 | 4.306 | 4.448 | Strongly Agree | Strongly Agree | no | no |
| 11 | 4.42 | 4.399 | 4.542 | Strongly Agree | Strongly Agree | no | no |
| 12 (reverse) | 1.59 | 1.469 | 1.611 | Strongly Disagree | Strongly Disagree | no | no |
| 13 | 4.35 | 4.327 | 4.469 | Strongly Agree | Strongly Agree | no | no |
| 14 (reverse) | 1.67 | 1.552 | 1.694 | Strongly Disagree | Strongly Disagree | no | no |
| 15 | 4.30 | 4.275 | 4.417 | Strongly Agree | Strongly Agree | no | no |
| 16 (reverse) | 1.71 | 1.593 | 1.735 | Strongly Disagree | Strongly Disagree | no | no |
| Grand mean | 4.37 | 4.348 | 4.490 | Strongly Agree | Strongly Agree | no | no |


## 6. Conclusion

- No SBO Officer item and no grand mean can change interpretation band if the seven provisional responses are removed. Across all 52 items and three grand means the "can change" column is no in every row, including when the 0.005 rounding allowance is applied.
- Tightest margins: among agreement items the lowest possible M197 is 4.254 (Table 110 item 4, printed M = 4.28) against a Strongly Agree floor of 4.21, a margin of 0.044. Among reverse-worded items the highest possible M197 is 1.735 (Table 116 item 16, printed M = 1.71) against a Strongly Disagree ceiling of 1.80, a margin of 0.065.
- The grand means stay Strongly Agree: Table 113 from 4.368 to 4.510, Table 116 from 4.348 to 4.490. Table 110's printed grand mean (3.96, Agree) stays Agree, from 3.923 to 4.065.
- Answer to question 1, second half: on this bound, the seven provisional officer responses cannot change the interpretation of any officer finding. The officer findings stand as agreement-band findings. Their exact means and standard deviations will shift slightly, by at most the amounts in the table, and should be restated from the raw export.
- Answer to question 1, first half: acceptability in this paper is established only by the Table 3 reading of survey means, that is, perceived agreement with proposed features. It is not established by hands-on acceptance testing (see section 3). The revised abstract and conclusion should say "perceived acceptability" or "respondents' agreement", not "acceptability of the system".

## 7. A scoring inconsistency the group should fix at the same time

The panel also asked for survey scoring to be resolved. Checking the printed grand means against the printed item means (script output, "CONSISTENCY OF GRAND MEANS"):

| Table | Printed grand mean | Average of the printed item means as printed | Average after reversing the negatively worded items (6 minus M) |
|---|---|---|---|
| 110 (officer, current process, 20 items) | 3.96 (Agree) | 3.958 | 4.356 |
| 113 (officer, mechanisms, 16 items) | 4.39 (Strongly Agree) | 3.871 | 4.397 |
| 116 (officer, key features, 16 items) | 4.37 (Strongly Agree) | 3.862 | 4.366 |

Tables 113 and 116 print a grand mean that matches the reverse-scored average. Table 110 prints a grand mean that matches the unreversed average, so it is scored differently from the other two. If Table 110 were reverse-scored like the others its grand mean would be 4.36 (Strongly Agree), and its bound with the seven removed would be 4.333 to 4.475, still Strongly Agree. Either reading leaves the conclusion unchanged, but the table should state one scoring rule. By hand, the student Table 109 shows the same pattern (printed 3.95, average of its 19 printed item means 3.947). The printed 4.39 in Table 113 is also 4.397 when computed from the printed item means, which rounds to 4.40; this may be rounding in the source workbook.

One more labeling point for the student group: Table 109 item 17 has M = 4.21 labeled "Agree", but 4.21 is in the Strongly Agree band (4.21 to 5.00) in Table 3.

[EVIDENCE NEEDED: the officer-analysis workbook that produced Tables 110, 113 and 116, to confirm which scoring rule was applied to the grand means and to confirm the item means for Table 113 items 1 to 6, whose layout in the text copy is interleaved with the standard deviations.]

## 8. What the exact recompute needs

The bound answers whether the finding can change. It does not give the exact numbers. For the exact recompute the group needs the raw officer export (one row per respondent, with the 204 included officer rows and a flag marking the seven provisional rows). With it, recompute each item mean and standard deviation for the 197 and for the 204, replace the means in Tables 110, 113 and 116 if the group decides to report the 197 as the primary sample, and report both. Until then, the paper should state that the seven provisional responses are included in the officer tables and that a bound shows no interpretation band changes without them.

Suggested sentence for Chapter IV, after the officer sample description: "The seven provisionally included officer responses are counted in Tables 110, 113 and 116. Because no officer mean in these tables is close enough to a band boundary for seven responses to move it across (the smallest margin is 0.044 of a scale point), excluding them would not change any qualitative description." Use this sentence only after the group has confirmed it against the raw export, or keep the wording "a worst-case bound shows".

## 9. Files

- `D:/Claude/scratch/hiusa-r28/t010/officer_items.csv`: transcribed means (Tables 110, 113, 116).
- `D:/Claude/scratch/hiusa-r28/t010/bound.py`: the computation. Run with `python -I bound.py`.
- `D:/Claude/scratch/hiusa-r28/t010/bound_results.csv` and `bound_output.txt`: its outputs.
