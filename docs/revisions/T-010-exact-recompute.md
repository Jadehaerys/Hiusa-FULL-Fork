# T-010: Resolve the seven provisional officer responses and the survey scoring, exactly, from the raw data

Prepared for the research group to paste from. Source text: the PAIRFECT manuscript; "line" is the line in the text copy `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`. Panel 2 (signed, final defense 2026-11-29): "Resolve the seven provisional records and survey scoring first because both affect the headline results." Question 1: "What exactly establishes acceptability, and do the seven provisional financial officer responses change the finding?"

Every figure below was produced by a script (`D:/Claude/scratch/hiusa-r28/t010-exact/recompute.py`) from the three raw exports, and is saved in `results.json` and `results.txt` in the same folder. Respondents are identified by row number only. No name, email, school identifier, section or free-text answer was read into any output.

## 1. Answer in brief

1. The paper's counts reproduce exactly from the raw data with the group's own notebook rules. Officers: 247 raw, 197 strictly valid, 7 provisional, 43 excluded, 204 included. Students: 200 raw, 186 included, 14 excluded. Advisers: 9 raw, 8 included, 1 excluded. Total included 398, excluded 58, of 456.
2. The seven provisional officer responses are rows 1, 2, 3, 4, 204, 209, 237 of OFFICER_DATA.csv (row 1 is the first response under the header). Section 4 gives the reason for each.
3. The seven do not change any officer finding. Of the 52 officer Likert items, 0 change verbal interpretation between the 204 set and the 197 set. The largest change in any item mean is 0.088 (item B19). The officer Section C and D grand means stay in the Strongly Agree band: 4.3948 to 4.4034 (C) and 4.3702 to 4.3799 (D), with and without the seven.
4. Printed item means against recomputed means: 0 officer, 0 student and 0 adviser items differ by more than 0.01. Every printed item mean agrees with the raw data to rounding. The scoring problems that do exist are not arithmetic errors in item means. They are (a) the Section B grand means, which are not produced by the notebooks' method and are only reproduced by averaging all items without reverse-coding (one per group, three in all), (b) one printed label inconsistent with its printed mean (student Table 109 item 17), and (c) an unstated acceptability rule. Section 6 lists them.
5. The paper states no acceptability decision rule or threshold. Acceptability is shown only by the Table 3 band of the Section C and D grand means (Strongly Agree is 4.21 to 5.00). Section 8 quotes the lines.

## 2. Method

**Inputs.** `OFFICER_DATA.csv`, `STUDENT_DATA.csv`, `ADVISER_DATA.csv` (247, 200 and 9 data rows; 456 in all) and the three notebooks `HIUSA_{Officer,Student,Adviser}_Colab_SINCERITY_COMPLETE.ipynb`. The notebooks were read as JSON text only. Their literal configuration lines (question banks, pair positions, soft pairs, thresholds) were parsed with `ast.literal_eval`; no notebook code was executed. The script is my own re-implementation in standard-library Python (pandas and numpy are not installed on this machine), run with `python -I`.

**Column mapping.** As in the notebooks, the Likert block is located by header similarity to the first and last printed question. All 52 officer, 48 student and 56 adviser headers matched the printed questions (header check MATCH 52, 48 and 56; REVIEW 0; STOP 0). Each file has eight or seven leading profile and experience columns, the Likert block, and one trailing column headed "Your Answer:" (the Section E free-text field, never read by my script), and no acceptability items.

**Screening rules, read from the notebooks.** A Likert cell is scored 1 to 5 from its text. Section B, C and D each contain three pairs of oppositely worded statements, nine pairs in all. A pair is a contradiction when both answers are Agree or above, or both are Disagree or below. Pairs flagged as soft in the notebook (officer: B task clarity, B merchandise stock, B record continuity, C task recommendations; student: B vote confirmation, D my orders; adviser: C approval notification, D event oversight, D financial reports, D approval page) are recorded as a diagnostic tension and do not count as a failure. A response is invalid when 2 or more direct-pair contradictions occur. The officer notebook also excludes a response with less than 80% of the 52 items answered; the student and adviser notebooks have no completion exclusion. The notebooks set the eight-Neutral limit as a flag only (ENFORCE_NEUTRAL_THRESHOLD is False), so it never excludes. A response that is not invalid but has a missing or neutral-mismatch pair, a diagnostic tension, fewer than 80% answered, or more than 8 Neutral answers is a REVIEW response, included provisionally. This tier (VALID, REVIEW, INVALID) exists only in the officer notebook; the student and adviser notebooks print VALID and INVALID only.

**Scoring.** The notebooks use the unweighted arithmetic mean of the valid answers to each item (blank answers are skipped), the sample standard deviation, and the bands 4.21 to 5.00 Strongly Agree, 3.41 to 4.20 Agree, 2.61 to 3.40 Neutral, 1.81 to 2.60 Disagree, 1.00 to 1.80 Strongly Disagree. These are the bands of the paper's Table 3 (lines 4949 to 4966). The band is applied to the unrounded mean. The notebooks' Section C and D grand mean is the mean of the item means with the second (reverse-check) item of each pair left out, and the grand SD is the mean of the item SDs. The notebooks do not compute a Section B grand mean.

**204 and 197.** "204" is every officer row that is not INVALID (VALID plus REVIEW). "197" is the VALID rows only, that is, the same 204 without the seven provisional rows.

**Printed values.** The item means, labels, grand means and grand SDs printed in Tables 109 to 117 were transcribed by hand from the text copy into `paper_values.py` (table and line ranges are in the file and in Sections 5 and 6). Where the table text layout was displaced, the means were still unambiguous; only item SDs were uncertain, and those are checked separately (Section 6).

**Cross-check against the notebooks' own stored output.** The notebooks keep their printed run output. My counts agree with it line for line: officer total 247, VALID 197, REVIEW 7, INVALID 43, included 204, excluded by two or more pair failures 41, excluded for incomplete 2, diagnostic tensions 46, ambiguous or missing pair flags 36; student 200, VALID 186, INVALID 14, neutral flags 5, ambiguous or missing pair flags 108; adviser 9, VALID 8, INVALID 1, neutral flags 0, ambiguous or missing pair flags 7. The same flags over all raw rows in my run were officer 46 and 36, student 5 neutral flags and 108, adviser 0 and 7.

## 3. Reproduced counts

| Group | Raw | Strictly valid (no review flag) | Provisional (REVIEW) | Excluded | Included | Paper prints |
|---|---|---|---|---|---|---|
| SBO Officers | 247 | 197 | 7 | 43 | 204 | 247 initial; 197 strictly valid, 7 provisional, 43 excluded; 204 included (lines 27170 to 27173; Table 2) |
| Students | 200 | 186 (by the student notebook's own VALID count) | 0 | 14 | 186 | 186 included (Table 2) |
| SBO Advisers | 9 | 8 (by the adviser notebook's own VALID count) | 0 | 1 | 8 | 8 included (Table 2) |
| Total | 456 | 391 | 7 | 58 | 398 | 456 initial; 398 included (87.28%); 58 excluded (12.72%); 391 strictly valid plus 7 provisional (lines 4784 to 4791) |

All counts reproduce. Percentages: 398/456 = 87.28%, 58/456 = 12.72%; officers 51.26%, students 46.73%, advisers 2.01% of the 398 included.

Officer exclusions (43): 41 for two or more direct-pair contradictions, 2 for less than 80% completion, 0 for both. Student exclusions (14): all 14 for two or more direct-pair contradictions. Adviser exclusion (1): 1 for two or more direct-pair contradictions.

**One definitional point the panel can exploit.** The paper's 391 strictly valid responses is 186 students plus 8 advisers plus 197 officers. It reproduces only because each group is counted by its own notebook: the officer notebook has a REVIEW tier, the student and adviser notebooks do not. The same flag definition (a missing or neutral-mismatch pair, a diagnostic tension, fewer than 80% answered, or more than 8 Neutral answers) applied to every group gives these counts:

| Group | VALID (no flag) | REVIEW (included provisionally) | INVALID |
|---|---|---|---|
| SBO Officers | 197 | 7 | 43 |
| Students | 64 | 122 | 14 |
| SBO Advisers | 1 | 7 | 1 |

Under one definition for all groups the strictly valid total is 262 and the provisional total is 136, not 391 and 7. The inclusion decisions and the 398 do not change. If the group keeps the wording of lines 4784 to 4791, it should say that the "provisional" tier was defined and applied to the officer file only, and that students and advisers were screened by the exclusion rule alone. The officer provisional rows are not unusual by comparison: 122 student rows carry the same kinds of flag.

Sensitivity to the notebooks' documented switches (VALID, REVIEW, INVALID), shown only so the group knows which rule produces the paper's counts. The defaults above are what the paper used.

| Group | Defaults | Eight-Neutral exclusion on | Diagnostic pairs counted as failures |
|---|---|---|---|
| Officers | 197, 7, 43 | 197, 5, 45 | 197, 2, 48 |
| Students | 64, 122, 14 | 64, 121, 15 | 64, 116, 20 |
| Advisers | 1, 7, 1 | 1, 7, 1 | 1, 7, 1 |

If the eight-Neutral exclusion that the notebook describes as the original study rule had been enforced, two officer rows (209 and 237, both over the limit) would drop out, leaving 202 included and 5 provisional. The paper's 204 therefore depends on treating the Neutral limit as a flag only; the paper's method paragraph (lines 4775 to 4778) does say that neutral responses were "reviewed rather than automatically rejected", which is consistent with the notebook default.

## 4. The seven provisional officer responses

Row numbers are data rows of `OFFICER_DATA.csv` counted from 1 under the header (the notebook's response id suffix; the spreadsheet row is the data row plus 1). None failed two direct-pair checks and none fell below 80% completion, so none met an exclusion rule. Each is provisional for the reasons listed.

| Row | Direct-pair contradictions (2 needed to exclude) | Items unanswered of 52 | Neutral answers (flag above 8) | Pairs with one Neutral and one non-Neutral answer, or a missing answer | Diagnostic tensions (soft pairs, not counted) |
|---|---|---|---|---|---|
| 1 | 0 | 0 | 7 | B task clarity (neutral mismatch); D digital ledger (neutral mismatch); D workflow tasks (neutral mismatch) | B record continuity, C task recommendations |
| 2 | 1 (C one vote) | 0 | 3 | B task clarity (neutral mismatch) | B record continuity |
| 3 | 0 | 0 | 4 | none | B task clarity, B record continuity |
| 4 | 0 | 0 | 6 | B task clarity (neutral mismatch) | none |
| 204 | 1 (C one vote) | 0 | 7 | C announcement approval (neutral mismatch); D workflow tasks (neutral mismatch); D timely updates (neutral mismatch) | B merchandise stock, B record continuity, C task recommendations |
| 209 | 0 | 0 | 52 | none | none |
| 237 | 1 (C announcement approval) | 5 | 14 | B task clarity (neutral mismatch); B merchandise stock (neutral mismatch); C one vote (neutral mismatch); D digital ledger (missing answer); D workflow tasks (missing answer); D timely updates (missing answer) | B record continuity, C task recommendations |

Reasons, in words:

- Row 1: 3 pairs answered Neutral on one side and not on the other (B task clarity, D digital ledger, D workflow tasks); 2 diagnostic tensions in soft pairs (B record continuity, C task recommendations).
- Row 2: one direct-pair contradiction (C one vote), one short of the two needed to exclude; 1 pair answered Neutral on one side and not on the other (B task clarity); 1 diagnostic tension in soft pairs (B record continuity).
- Row 3: 2 diagnostic tensions in soft pairs (B task clarity, B record continuity).
- Row 4: 1 pair answered Neutral on one side and not on the other (B task clarity).
- Row 204: one direct-pair contradiction (C one vote), one short of the two needed to exclude; 3 pairs answered Neutral on one side and not on the other (C announcement approval, D workflow tasks, D timely updates); 3 diagnostic tensions in soft pairs (B merchandise stock, B record continuity, C task recommendations).
- Row 209: all 52 answers are Neutral, so no pair can contradict and the response is flagged only for the Neutral count (52 against the limit of 8, which is a flag and not an exclusion).
- Row 237: one direct-pair contradiction (C announcement approval), one short of the two needed to exclude; 5 Likert items unanswered (completion 90.4%, above the 80% minimum), which leaves 3 pairs with a missing answer; 14 Neutral answers, above the flag limit of 8; 3 pairs answered Neutral on one side and not on the other (B task clarity, B merchandise stock, C one vote); 2 diagnostic tensions in soft pairs (B record continuity, C task recommendations).

I did not read the Position Held column, so I cannot say whether any of the seven holds a finance post. The paper calls them "SBO Officer" responses (lines 4787 to 4790 and 27170 to 27173); "financial officer" is the panel's wording.

## 5. Officer tables: printed value, recomputed value with 204 and with 197, bands

Columns: Paper is the mean printed in the table (two decimals). 204 and 197 are the recomputed means (four decimals). Band uses the Table 3 cut-offs on the unrounded mean. Changed is yes when the band at 204 differs from the band at 197. Role: R is the reverse-check item (second item of a sincerity pair); P is the first item of a pair; blank is an unpaired statement. Difference is paper minus 204.

### Table 110, officer, Section B, current process (lines 27951-28037)

| Item | Role | Paper | 204 | 197 | Band 204 | Band 197 | Changed | Difference |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 4.38 | 4.3824 | 4.3909 | SA | SA | no | -0.0024 |
| 2 |  | 4.40 | 4.3971 | 4.4213 | SA | SA | no | +0.0029 |
| 3 |  | 4.35 | 4.3480 | 4.3655 | SA | SA | no | +0.0020 |
| 4 |  | 4.28 | 4.2843 | 4.2843 | SA | SA | no | -0.0043 |
| 5 |  | 4.40 | 4.4020 | 4.4061 | SA | SA | no | -0.0020 |
| 6 |  | 4.44 | 4.4363 | 4.4315 | SA | SA | no | +0.0037 |
| 7 |  | 4.39 | 4.3922 | 4.3858 | SA | SA | no | -0.0022 |
| 8 |  | 4.29 | 4.2941 | 4.3096 | SA | SA | no | -0.0041 |
| 9 |  | 4.34 | 4.3431 | 4.3553 | SA | SA | no | -0.0031 |
| 10 |  | 4.38 | 4.3824 | 4.4061 | SA | SA | no | -0.0024 |
| 11 |  | 4.35 | 4.3480 | 4.3706 | SA | SA | no | +0.0020 |
| 12 |  | 4.31 | 4.3088 | 4.3198 | SA | SA | no | +0.0012 |
| 13 |  | 4.38 | 4.3824 | 4.4010 | SA | SA | no | -0.0024 |
| 14 |  | 4.35 | 4.3529 | 4.3858 | SA | SA | no | -0.0029 |
| 15 | P | 1.70 | 1.6961 | 1.6294 | SD | SD | no | +0.0039 |
| 16 | R | 4.34 | 4.3431 | 4.3706 | SA | SA | no | -0.0031 |
| 17 | P | 1.66 | 1.6618 | 1.5990 | SD | SD | no | -0.0018 |
| 18 | R | 4.36 | 4.3627 | 4.4010 | SA | SA | no | -0.0027 |
| 19 | P | 1.67 | 1.6667 | 1.5787 | SD | SD | no | +0.0033 |
| 20 | R | 4.40 | 4.4020 | 4.4213 | SA | SA | no | -0.0020 |
| GRAND MEAN | | 3.96 | 3.9593 | 3.9617 | A | A | no | +0.0007 |

Grand mean row: all 20 items averaged without reverse-coding. Printed grand SD 0.80; recomputed average item SD 0.8039 (204) and 0.7809 (197). Printed grand label Agree.

Section B grand mean under other methods, for the record: excluding the reverse-check items (the Section C and D method) gives 3.8870 (204) and 3.8847 (197), band Agree; reverse-coding the three negatively worded reverse-check items (items 16, 18 and 20, which officers agree with, means 4.34 to 4.40) gives 3.5485 (204) and 3.5424 (197), band Agree. Reversing items that sit at 4.3 or above lowers the all-item mean. The printed 3.96 is reproduced only by the unrecoded all-item average (3.9593). The notebooks deliberately report no Section B grand mean, because the section mixes statements about what officers do with statements about problems.

### Table 113, officer, Section C, proposed mechanisms or techniques (lines 28271-28344)

| Item | Role | Paper | 204 | 197 | Band 204 | Band 197 | Changed | Difference |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 4.41 | 4.4069 | 4.4162 | SA | SA | no | +0.0031 |
| 2 |  | 4.37 | 4.3676 | 4.3706 | SA | SA | no | +0.0024 |
| 3 |  | 4.47 | 4.4657 | 4.4619 | SA | SA | no | +0.0043 |
| 4 |  | 4.41 | 4.4069 | 4.4264 | SA | SA | no | +0.0031 |
| 5 |  | 4.41 | 4.4069 | 4.4010 | SA | SA | no | +0.0031 |
| 6 |  | 4.35 | 4.3529 | 4.3655 | SA | SA | no | -0.0029 |
| 7 |  | 4.34 | 4.3431 | 4.3350 | SA | SA | no | -0.0031 |
| 8 |  | 4.43 | 4.4314 | 4.4569 | SA | SA | no | -0.0014 |
| 9 |  | 4.35 | 4.3529 | 4.3604 | SA | SA | no | -0.0029 |
| 10 |  | 4.30 | 4.3039 | 4.3147 | SA | SA | no | -0.0039 |
| 11 | P | 4.41 | 4.4069 | 4.4162 | SA | SA | no | +0.0031 |
| 12 | R | 1.63 | 1.6324 | 1.5838 | SD | SD | no | -0.0024 |
| 13 | P | 4.45 | 4.4510 | 4.4721 | SA | SA | no | -0.0010 |
| 14 | R | 1.58 | 1.5784 | 1.5279 | SD | SD | no | +0.0016 |
| 15 | P | 4.44 | 4.4363 | 4.4467 | SA | SA | no | +0.0037 |
| 16 | R | 1.58 | 1.5784 | 1.5533 | SD | SD | no | +0.0016 |
| GRAND MEAN | | 4.39 | 4.3948 | 4.4034 | SA | SA | no | -0.0048 |

Grand mean row: the 13 items left after the reverse-check items are excluded (the notebooks' method). Printed grand SD 0.76; recomputed average item SD 0.7564 (204) and 0.7488 (197). Printed grand label Strongly Agree.

### Table 116, officer, Section D, key features (lines 28595-28685)

| Item | Role | Paper | 204 | 197 | Band 204 | Band 197 | Changed | Difference |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 4.38 | 4.3824 | 4.3858 | SA | SA | no | -0.0024 |
| 2 |  | 4.38 | 4.3775 | 4.3807 | SA | SA | no | +0.0025 |
| 3 |  | 4.43 | 4.4314 | 4.4264 | SA | SA | no | -0.0014 |
| 4 |  | 4.38 | 4.3775 | 4.3858 | SA | SA | no | +0.0025 |
| 5 |  | 4.41 | 4.4118 | 4.4061 | SA | SA | no | -0.0018 |
| 6 |  | 4.39 | 4.3873 | 4.3959 | SA | SA | no | +0.0027 |
| 7 |  | 4.34 | 4.3382 | 4.3604 | SA | SA | no | +0.0018 |
| 8 |  | 4.39 | 4.3873 | 4.4112 | SA | SA | no | +0.0027 |
| 9 |  | 4.32 | 4.3235 | 4.3452 | SA | SA | no | -0.0035 |
| 10 |  | 4.33 | 4.3284 | 4.3299 | SA | SA | no | +0.0016 |
| 11 | P | 4.42 | 4.4167 | 4.4467 | SA | SA | no | +0.0033 |
| 12 | R | 1.59 | 1.5862 | 1.5533 | SD | SD | no | +0.0038 |
| 13 | P | 4.35 | 4.3498 | 4.3604 | SA | SA | no | +0.0002 |
| 14 | R | 1.67 | 1.6650 | 1.6396 | SD | SD | no | +0.0050 |
| 15 | P | 4.30 | 4.3005 | 4.3046 | SA | SA | no | -0.0005 |
| 16 | R | 1.71 | 1.7094 | 1.6954 | SD | SD | no | +0.0006 |
| GRAND MEAN | | 4.37 | 4.3702 | 4.3799 | SA | SA | no | -0.0002 |

Grand mean row: the 13 items left after the reverse-check items are excluded (the notebooks' method). Printed grand SD 0.77; recomputed average item SD 0.7726 (204) and 0.7628 (197). Printed grand label Strongly Agree.

Item n: all officer items have n = 204 (197) except Section D items 12 to 16, which have n = 203 (197) because one provisional response (row 237) left those five items unanswered.

Officer acceptability sections, without the seven. In Section C, 13 of 13 items counted in the grand mean are Strongly Agree at 197 (lowest item 10, mean 4.3147); at 204 the lowest is item 10, mean 4.3039. In Section D, 13 of 13 are Strongly Agree at 197 (lowest item 15, mean 4.3046); at 204 the lowest is item 15, mean 4.3005. All six reverse-check items stay Strongly Disagree at both sizes (highest 1.7094 at 204 and 1.6954 at 197).

Nearest to a band boundary among all 52 officer items at either size: item B4 at 4.2843 (204), 0.0743 from the cut-off. The largest movement caused by removing the seven is 0.088.

## 6. Printed versus recomputed: mismatch lists

Rule used: an item is a mismatch when the printed mean differs from the recomputed 204-set (officers) or included-set (students, advisers) mean by more than 0.01. Rounding alone can produce a difference of up to 0.005.

| Group | Items checked | Items differing by more than 0.01 | Largest absolute difference | Printed label differs from recomputed band | Printed label inconsistent with the printed mean |
|---|---|---|---|---|---|
| SBO Officers | 52 | 0 | 0.0050 | 0 | 0 |
| Student | 48 | 0 | 0.0048 | 0 | 1 (item B17) |
| Adviser | 56 | 0 | 0.0050 | 0 | 0 |

**Item means.** None. All 52 officer, 48 student and 56 adviser printed item means agree with the raw data (largest difference 0.005, which is rounding of a four-decimal mean to two decimals). The panel's worry that the seven provisional records disturb the scoring is therefore not borne out at item level: the printed officer tables are exactly the 204 set.

**Item SDs, officers.** 45 printed officer item SDs that could be tied unambiguously to an item (Section B and D in full; Section C only items 1, 3 and 10 to 16, because the table text layout is displaced for the others) were compared with the recomputed sample SD: 0 differ by more than 0.01.

**Grand means and grand SDs.** The paper's grand SD is the average of the item SDs (stated at lines 28431 and 28809), which is the notebooks' definition. The table below compares each printed grand mean with the notebook method (reverse-check items left out) and with the all-item average.

| Table | Group and section | Printed | Notebook method (reverse-check items left out) | All items, no reverse-coding | All items, reverse-coded | Printed SD | Recomputed average item SD under the matching method |
|---|---|---|---|---|---|---|---|
| Table 110 | officer B | 3.96 (Agree) | 3.8870 (Agree) | 3.9593 (Agree) | 3.5485 (Agree) | 0.80 | 0.8039 |
| Table 113 | officer C | 4.39 (Strongly Agree) | 4.3948 (Strongly Agree) | 3.8701 (Agree) | 4.3964 (Strongly Agree) | 0.76 | 0.7564 |
| Table 116 | officer D | 4.37 (Strongly Agree) | 4.3702 (Strongly Agree) | 3.8608 (Agree) | 4.3657 (Strongly Agree) | 0.77 | 0.7726 |
| Table 109 | student B | 3.95 (Agree) | 3.8878 (Agree) | 3.9465 (Agree) | 3.5487 (Agree) | 0.78 | 0.7811 |
| Table 112 | student C | 4.42 (Strongly Agree) | 4.4202 (Strongly Agree) | 3.8901 (Agree) | 4.4177 (Strongly Agree) | 0.68 | 0.6788 |
| Table 115 | student D | 4.40 (Strongly Agree) | 4.4005 (Strongly Agree) | 3.7601 (Agree) | 4.3945 (Strongly Agree) | 0.72 | 0.7200 |
| Table 111 | adviser B | 4.03 (Agree) | 4.4531 (Strongly Agree) | 4.0329 (Agree) | 3.5855 (Agree) | 0.53 | 0.5314 |
| Table 114 | adviser C | 4.45 (Strongly Agree) | 4.4536 (Strongly Agree) | 3.9544 (Agree) | 4.4683 (Strongly Agree) | 0.49 | 0.4873 |
| Table 117 | adviser D | 4.56 (Strongly Agree) | 4.5625 (Strongly Agree) | 4.0921 (Agree) | 4.5395 (Strongly Agree) | 0.50 | 0.5038 |

Reading the table. For Section C and D in all three groups the printed grand mean and grand SD equal the notebook method to two decimals (6 of 6). For Section B the notebooks compute no grand mean, and the three printed values (officer 3.96, student 3.95, adviser 4.03) are reproduced only by averaging every item, including the reverse-check items, without reverse-coding. That mixes statements agreed with (about 4.2 to 4.8) and positively worded statements disagreed with (about 1.6 to 1.9), so the number describes neither agreement nor disagreement. The band label happens to be Agree under every method for officers and students. For advisers it is not stable: the printed 4.03 is Agree and so is the reverse-coded 3.5855, but the notebook method gives 4.4531, Strongly Agree. Section B is a description of current practice and is not part of the acceptability finding, so no acceptability result depends on it, but the three Section B grand means are the scoring defect a panel could point to.

Reverse-coding rule used in the column "All items, reverse-coded". In each sincerity pair the negatively worded statement is identified from the item text in the raw CSV headers and its mean is reversed (6 minus the mean). It is the second item of the pair in every group and section except adviser Section B, where the first item is negative (items 14, 16 and 18: DIFFICULT TO MONITOR, LIMITED VISIBILITY, DIFFICULTY following) and the second is positive. In officer and student Section B the negatively worded items are the ones respondents agree with (means 4.21 to 4.40), so reversing them lowers the all-item mean (officers 3.9593 to 3.5485, students 3.9465 to 3.5487). The positively worded items they disagree with (means 1.63 to 1.80) are left as scored. In adviser Section B the negative items are agreed with (means 4.38 to 4.50), so reversing them lowers the mean (4.0329 to 3.5855). Reversing the positively worded Section B items instead would give 4.3569 (officers), 4.3613 (students) and 4.4145 (advisers); that is a different direction convention, not the one used here. A reverse-coded all-item mean is not guaranteed to be at or above the notebook-method mean, because the notebook method drops the three reversed items and keeps only the other items: the reverse-coded mean is lower than the notebook-method mean in officer D, student C and D, and adviser D, by 0.0025 to 0.023, where the reversed values (6 minus 1.4 to 1.8) average slightly below the retained items. It is always above the unrecoded all-item mean where the reversed items are below 3, and that holds in all six Section C and D cells for officers and students and in all of adviser C and D.

**Label inconsistency.** Student Table 109, item 17 prints a mean of 4.21 with the label Agree. By Table 3 a printed 4.21 is Strongly Agree. The label follows the unrounded mean (4.2097), which is below 4.21. Either print the label from the printed (rounded) mean, which makes it Strongly Agree, or print the mean to three decimals. No other printed item label in any of the nine tables differs from the recomputed band, and no other printed label is inconsistent with its printed mean (the officer, student and adviser items on the Strongly Disagree and Disagree side included).

### Student and adviser item tables

n is the number of answers behind the mean (it is below the group size where an item was left blank). Role is as in Section 5.

#### Table 109, student, Section B, current process (lines 27862-27949); included n = 186

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 186 | 4.44 | 4.4355 | +0.0045 | SA | SA | no |
| 2 |  | 186 | 4.34 | 4.3387 | +0.0013 | SA | SA | no |
| 3 |  | 186 | 4.44 | 4.4355 | +0.0045 | SA | SA | no |
| 4 |  | 186 | 4.45 | 4.4516 | -0.0016 | SA | SA | no |
| 5 |  | 186 | 4.40 | 4.4032 | -0.0032 | SA | SA | no |
| 6 |  | 186 | 4.43 | 4.4301 | -0.0001 | SA | SA | no |
| 7 |  | 186 | 4.48 | 4.4785 | +0.0015 | SA | SA | no |
| 8 |  | 186 | 4.38 | 4.3763 | +0.0037 | SA | SA | no |
| 9 |  | 186 | 4.38 | 4.3763 | +0.0037 | SA | SA | no |
| 10 |  | 186 | 4.34 | 4.3387 | +0.0013 | SA | SA | no |
| 11 |  | 186 | 4.35 | 4.3548 | -0.0048 | SA | SA | no |
| 12 |  | 186 | 4.35 | 4.3495 | +0.0005 | SA | SA | no |
| 13 |  | 186 | 4.38 | 4.3763 | +0.0037 | SA | SA | no |
| 14 | P | 186 | 1.80 | 1.8011 | -0.0011 | SD | SD | no |
| 15 | R | 186 | 4.27 | 4.2688 | +0.0012 | SA | SA | no |
| 16 | P | 186 | 1.63 | 1.6290 | +0.0010 | SD | SD | no |
| 17 | R | 186 | 4.21 | 4.2097 | +0.0003 | A | A | no |
| 18 | P | 186 | 1.63 | 1.6290 | +0.0010 | SD | SD | no |
| 19 | R | 186 | 4.30 | 4.3011 | -0.0011 | SA | SA | no |
| GRAND MEAN | | | 3.95 | 3.9465 | +0.0035 | A | A | no |

#### Table 112, student, Section C, proposed mechanisms or techniques (lines 28203-28269); included n = 186

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 186 | 4.34 | 4.3441 | -0.0041 | SA | SA | no |
| 2 |  | 186 | 4.38 | 4.3763 | +0.0037 | SA | SA | no |
| 3 |  | 186 | 4.41 | 4.4140 | -0.0040 | SA | SA | no |
| 4 |  | 186 | 4.44 | 4.4355 | +0.0045 | SA | SA | no |
| 5 |  | 186 | 4.37 | 4.3656 | +0.0044 | SA | SA | no |
| 6 |  | 186 | 4.41 | 4.4086 | +0.0014 | SA | SA | no |
| 7 |  | 186 | 4.46 | 4.4624 | -0.0024 | SA | SA | no |
| 8 |  | 186 | 4.46 | 4.4570 | +0.0030 | SA | SA | no |
| 9 |  | 186 | 4.48 | 4.4839 | -0.0039 | SA | SA | no |
| 10 |  | 186 | 4.40 | 4.4032 | -0.0032 | SA | SA | no |
| 11 | P | 186 | 4.42 | 4.4194 | +0.0006 | SA | SA | no |
| 12 | R | 186 | 1.59 | 1.5914 | -0.0014 | SD | SD | no |
| 13 | P | 186 | 4.46 | 4.4570 | +0.0030 | SA | SA | no |
| 14 | R | 186 | 1.62 | 1.6237 | -0.0037 | SD | SD | no |
| 15 | P | 186 | 4.44 | 4.4355 | +0.0045 | SA | SA | no |
| 16 | R | 186 | 1.56 | 1.5645 | -0.0045 | SD | SD | no |
| GRAND MEAN | | | 4.42 | 4.4202 | -0.0002 | SA | SA | no |

#### Table 115, student, Section D, key features (lines 28517-28593); included n = 186

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 186 | 4.42 | 4.4194 | +0.0006 | SA | SA | no |
| 2 |  | 186 | 4.45 | 4.4462 | +0.0038 | SA | SA | no |
| 3 |  | 186 | 4.38 | 4.3817 | -0.0017 | SA | SA | no |
| 4 |  | 186 | 4.35 | 4.3548 | -0.0048 | SA | SA | no |
| 5 |  | 186 | 4.40 | 4.4032 | -0.0032 | SA | SA | no |
| 6 |  | 186 | 4.44 | 4.4355 | +0.0045 | SA | SA | no |
| 7 |  | 186 | 4.34 | 4.3387 | +0.0013 | SA | SA | no |
| 8 | P | 186 | 4.41 | 4.4140 | -0.0040 | SA | SA | no |
| 9 | R | 186 | 1.56 | 1.5645 | -0.0045 | SD | SD | no |
| 10 | P | 186 | 4.48 | 4.4785 | +0.0015 | SA | SA | no |
| 11 | R | 186 | 1.58 | 1.5753 | +0.0047 | SD | SD | no |
| 12 | P | 186 | 4.33 | 4.3333 | -0.0033 | SA | SA | no |
| 13 | R | 186 | 1.74 | 1.7366 | +0.0034 | SD | SD | no |
| GRAND MEAN | | | 4.40 | 4.4005 | -0.0005 | SA | SA | no |

#### Table 111, adviser, Section B, current process (lines 28040-28123); included n = 8

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 2 |  | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 3 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 4 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 5 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 6 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 7 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 8 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 9 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 10 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 11 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 12 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 13 |  | 8 | 4.75 | 4.7500 | +0.0000 | SA | SA | no |
| 14 | P | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 15 | R | 8 | 1.88 | 1.8750 | +0.0050 | D | D | no |
| 16 | P | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 17 | R | 8 | 1.75 | 1.7500 | +0.0000 | SD | SD | no |
| 18 | P | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 19 | R | 8 | 1.75 | 1.7500 | +0.0000 | SD | SD | no |
| GRAND MEAN | | | 4.03 | 4.0329 | -0.0029 | A | A | no |

#### Table 114, adviser, Section C, proposed mechanisms or techniques (lines 28346-28426); included n = 8

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 8 | 4.88 | 4.8750 | +0.0050 | SA | SA | no |
| 2 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 3 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 4 |  | 8 | 4.12 | 4.1250 | -0.0050 | A | A | no |
| 5 |  | 8 | 4.12 | 4.1250 | -0.0050 | A | A | no |
| 6 |  | 7 | 4.43 | 4.4286 | +0.0014 | SA | SA | no |
| 7 |  | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 8 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 9 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 10 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 11 |  | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 12 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 13 | P | 7 | 4.86 | 4.8571 | +0.0029 | SA | SA | no |
| 14 | R | 8 | 1.12 | 1.1250 | -0.0050 | SD | SD | no |
| 15 | P | 7 | 4.14 | 4.1429 | -0.0029 | A | A | no |
| 16 | R | 8 | 2.00 | 2.0000 | +0.0000 | D | D | no |
| 17 | P | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 18 | R | 8 | 1.25 | 1.2500 | +0.0000 | SD | SD | no |
| GRAND MEAN | | | 4.45 | 4.4536 | -0.0036 | SA | SA | no |

#### Table 117, adviser, Section D, key features (lines 28687-28805); included n = 8

| Item | Role | n | Paper | Recomputed | Difference | Printed label | Recomputed band | Label differs |
|---|---|---|---|---|---|---|---|---|
| 1 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 2 |  | 8 | 4.75 | 4.7500 | +0.0000 | SA | SA | no |
| 3 |  | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 4 |  | 8 | 4.25 | 4.2500 | +0.0000 | SA | SA | no |
| 5 |  | 8 | 4.00 | 4.0000 | +0.0000 | A | A | no |
| 6 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 7 |  | 8 | 4.88 | 4.8750 | +0.0050 | SA | SA | no |
| 8 |  | 8 | 4.75 | 4.7500 | +0.0000 | SA | SA | no |
| 9 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 10 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 11 |  | 8 | 4.38 | 4.3750 | +0.0050 | SA | SA | no |
| 12 |  | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 13 |  | 8 | 4.50 | 4.5000 | +0.0000 | SA | SA | no |
| 14 | P | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 15 | R | 8 | 1.75 | 1.7500 | +0.0000 | SD | SD | no |
| 16 | P | 8 | 4.62 | 4.6250 | -0.0050 | SA | SA | no |
| 17 | R | 8 | 1.62 | 1.6250 | -0.0050 | SD | SD | no |
| 18 | P | 8 | 4.88 | 4.8750 | +0.0050 | SA | SA | no |
| 19 | R | 8 | 1.38 | 1.3750 | +0.0050 | SD | SD | no |
| GRAND MEAN | | | 4.56 | 4.5625 | -0.0025 | SA | SA | no |

The three adviser items with n = 7 (Section C items 6, 13 and 15) are consistent with the printed means 4.43, 4.86 and 4.14, which cannot be produced from eight answers. With eight advisers, every other adviser mean is a multiple of 0.125 and the printed two-decimal values agree with that.

The student and adviser files have no 204 versus 197 comparison because the paper does not set aside provisional responses for those groups (Section 3). The strict-only values under the officer-notebook definition are in `results.json` (`included` against `strict`) if the group decides to extend the provisional tier to them; for advisers that would leave a single response, so no adviser mean could be reported.

## 7. What the 7 do to the officer numbers, in one place

| Section | Grand mean with 204 | Grand mean with 197 | Change | Band 204 | Band 197 |
|---|---|---|---|---|---|
| B (all items, as printed) | 3.9593 | 3.9617 | +0.0024 | Agree | Agree |
| C (notebook method) | 4.3948 | 4.4034 | +0.0086 | Strongly Agree | Strongly Agree |
| D (notebook method) | 4.3702 | 4.3799 | +0.0097 | Strongly Agree | Strongly Agree |

Officer items whose verbal interpretation changes between 204 and 197: 0 of 52. Officer items whose printed mean differs from the recomputed 204 value by more than 0.01: 0.

## 8. What establishes acceptability in the paper, and whether the officer findings stand

**There is no stated acceptability rule.** Searching the manuscript for a threshold, cut-off or decision rule finds none. What the paper does say:

- Objective 4 (line 2898): "Evaluate the level of acceptability of the proposed system."
- Scoring Procedure (lines 4943 to 4946): "The researchers used a five-point Likert scale to gauge respondents' levels of agreement or disagreement with each statement. This approach will allow the researchers to analyze respondents' perceptions, evaluate system features, and determine the overall acceptability of the proposed system."
- Table 3, the only interpretation scale (lines 4949 to 4966): 5 is 4.21 to 5.00 Strongly Agree; 4 is 3.41 to 4.20 Agree; 3 is 2.61 to 3.40 Neutral; 2 is 1.81 to 2.60 Disagree; 1 is 1.00 to 1.80 Strongly Disagree. The descriptions beside the scale are about satisfaction with functionality (for example, Strongly Agree: "Entirely satisfied with the system's functionality"). The text copy prints this table out of order, but the ranges and the descriptions are the same as the notebooks' bands.
- Chapter IV results (lines 28429 to 28431 and 28909 to 28913): the grand means of Sections C and D are "all interpreted as Strongly Agree" and "all within the Strongly Agree range", and the Chapter IV text says (lines 28508 to 28510) "these findings establish respondents' acceptance of the proposed mechanisms rather than independently confirming their operational effectiveness", and (lines 28911 to 28913) "These measures reflect respondents' ratings of proposed functionality, rather than independently verified system outcomes."

So the operative rule is implicit: the grand mean of the Section C items (mechanisms) and the Section D items (key features) is read against Table 3, and a Strongly Agree reading (4.21 or higher) is reported as strong agreement and described as acceptance. The paper does not say that 3.41 (Agree) or 4.21 (Strongly Agree) is the line between acceptable and not acceptable, and it does not say which sections count. The notebooks go further and say that the survey is not a validated acceptability measure: the notebooks' own text states "Descriptive agreement, not validated system acceptability; no dedicated acceptability questionnaire section supplied" (step 5, Chapter IV statistics), records "Dedicated acceptability section available" as NO because Section E holds recommendations and not acceptability ratings, and ends with "Do not report a valid acceptability score without a dedicated acceptability instrument." (step 6, export). The same text is in all three notebooks. The raw files agree: each has only a trailing free-text column (headed "Your Answer:") after the Likert block and no acceptability items.

Suggested wording for the group, if it wants a rule it can defend (this is not in the paper): "HIUSA is regarded as accepted by a respondent group when the grand mean of that group's Section C and Section D items, computed with the second item of each sincerity pair excluded, is at least 3.41 (Agree on Table 3); it is regarded as strongly accepted when the grand mean is at least 4.21." On that wording every group qualifies as strongly accepted, and the claim should still be limited to perceived acceptance of the described mechanisms and features, as lines 28508 to 28510 already do.

**Do the seven change the finding? No.**

- Without the seven, the officer Section C grand mean is 4.4034 and the Section D grand mean is 4.3799, both Strongly Agree, against 4.3948 and 4.3702 with them.
- All 26 officer items that enter those grand means stay in the Strongly Agree band at 197 (lowest 4.3046), and all six reverse-check items stay Strongly Disagree.
- No officer item among the 52 changes band. The largest shift in any item mean is 0.088.
- The printed officer tables are the 204 set exactly (no item differs by more than 0.01), so the headline numbers are not affected by any scoring slip in the officer data.
- What the seven cannot settle is the separate question of whether a response set that excludes 43 of 247 officer responses is representative. The worst-case bound for the seven is in T-010-provisional-responses.md and is not repeated here.

## 9. Things to correct or state in the paper

1. Say that the "provisional" tier was defined in the officer notebook only (Section 3), or apply one definition to all three groups.
2. Either delete the three Section B grand means (Tables 109, 110, 111), as the notebooks do, or state that they average all items without reverse-coding and that they are descriptive only. The adviser value changes band under the notebook method only (4.4531, Strongly Agree).
3. Table 109 item 17: print the label from the printed mean (Strongly Agree) or give the mean to three decimals.
4. State the acceptability rule explicitly (Section 8), and state that no dedicated acceptability instrument was used.
5. State that the eight-Neutral limit was a flag only; two officer rows (209 and 237) are the ones it would remove.

## 10. Limits of this check

- The item means of Tables 109 to 117 were checked against the raw files using the notebooks' rules. I did not run a scripted check of the narrative sentences that quote item means. A visual scan of the officer Section B, C and D highlights and the adviser extremes found them in agreement with the tables.
- Printed item SDs were checked for the officer tables only, and for Section C only partly (Section 6).
- That the seven rows identified here are the same seven the group flagged in its workbook is inferred from the exact match of the counts (197, 7, 43) and of the notebooks' stored output, not from sight of the group's workbook.
- Row numbers refer to the exports as supplied. If the export is re-downloaded or sorted, the numbers will change.

