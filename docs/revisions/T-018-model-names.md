# T-018: Align the model names in the paper with the models the system is configured to use

Prepared for the research group to edit. Source text: the PAIRFECT manuscript; page numbers are the printed page numbers (the number printed at the head of each page, which agrees with the table of contents); "line" is the line in the text copy `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`.

## 1. The finding

The paper names one Claude model version and one Groq model. The Claude name matches what production runs; the Groq name differs from the code default.

| Provider | What the paper says | What the system is configured to use | Where the system says it |
|---|---|---|---|
| Claude (Anthropic) | "Claude Sonnet 5.5" | Production runs `claude-sonnet-5-5`, that is, Claude Sonnet 5.5 (switched on 1 December 2026; the earlier server environment file is kept as `env-pre-sonnet-20261201T071149Z`). The code default is `claude-opus-5-5` for the one-shot calls (setting `ANTHROPIC_MODEL`) and for Ask AI conversations (setting `ANTHROPIC_CHAT_MODEL`), and the server's setting overrides it | `D:/Claude/worktrees/hiusa-r28/server/config/services.php`, the `anthropic` entry: `'model' => env('ANTHROPIC_MODEL', 'claude-opus-5-5')` (line 69) and `'chat_model' => env('ANTHROPIC_CHAT_MODEL', 'claude-opus-5-5')` (line 79). The code default in `server/app/Services/Ai/ClaudeMessagesService.php` (lines 506 and 511) is the same id. `server/.env.example` also lists `claude-opus-5-5` for both. |
| Groq | "default model openai/gpt-oss-20b" | `openai/gpt-oss-120b` (setting `GROQ_MODEL`) | `services.php`, the `groq` entry: `'model' => env('GROQ_MODEL', 'openai/gpt-oss-120b')` (line 57); `.env.example` lists the same. |

Note that the configuration entry for Claude is named `anthropic`, not `claude`; the Claude settings are the `ANTHROPIC_*` ones.

The Claude evaluation run of 1 December 2026 (T-009 sections 4.1 and 5.2; `D:/Claude/scratch/hiusa-r28/eval/ai/claude-summary.txt`) used `claude-sonnet-5-5` (Claude Sonnet 5.5) for both `services.anthropic.model` and `services.anthropic.chat_model`, set in the local worktree environment file for that run. That is the model the paper already names ("Claude Sonnet 5.5"), and it is not the code default `claude-opus-5-5`. Production runs claude-sonnet-5-5 (switched on 1 December 2026), which is the model evaluated here and the one this paper names. So the Chapter IV results describe the model production runs, and the Claude rows need no paper edit, because the paper names the model production runs. Only the Groq wording in section 2 changes.

The values above are the configured defaults in the code. A server's own environment file can override them; for Claude the live server does (it runs `claude-sonnet-5-5`, as stated above). The live values were read on the server on 1 December 2026 (`config('services.anthropic.model')`, `config('services.anthropic.chat_model')` and `config('services.groq.model')` through artisan tinker): `claude-sonnet-5-5`, `claude-sonnet-5-5` and `openai/gpt-oss-120b`. Production therefore runs the Groq default `openai/gpt-oss-120b`, while the Groq evaluation runs of T-009 used `openai/gpt-oss-20b` (set in the local environment for those runs). The paper should name `openai/gpt-oss-120b` as the production fallback (rows 4 and 5 above) and say that the Groq results in Chapter IV were measured on `openai/gpt-oss-20b`. On 2 December 2026 the AI live evaluation (T-009) was changed to record the model identifier that the provider returns with each answer (commit dbf96ef8; before, the Groq record could show the configured name and not what the provider sent). In the two budget-advice calls made that day, Groq returned `openai/gpt-oss-20b` and Claude returned `claude-sonnet-5-5`, and the paper can quote these as the identifiers the providers returned. The held-out result files carry no per-call records, so only those two calls carry the identifier; for the others only the configured name is recorded.

## 2. Corrected wording for the five places that name a model

The Claude rows need no paper edit, because the paper names the model production runs; only the Groq wording (and the deadline in the fourth row) changes.

| Page | Line | Current text | Corrected text |
|---|---|---|---|
| 9 (Chapter I, Rationale, natural language processing) | 2957 to 2958 | "...through a provider-neutral text generation layer in the Laravel server: Claude Sonnet 5.5, a model from Anthropic, is the primary provider and is used first;" | No change: the Claude name matches the model production runs. |
| 30 (Chapter II, Large Language Models) | 3710 to 3711 | "...which calls Claude Sonnet 5.5 first and calls the Groq API automatically when Claude is not configured or does not respond in time..." | No change: the Claude name matches the model production runs. |
| 87 (Chapter III, Language model layer) | 5422 | "Claude Sonnet 5.5 is asked first." | No change: the Claude name matches the model production runs. |
| 87 (Chapter III, Language model layer) | 5424 | "...the request passes to the Groq API (default model openai/gpt-oss-20b), and the two attempts share one deadline of 12 seconds, except that a streamed Ask AI answer may stay open for up to 75 seconds." | "...the request passes to the Groq API (default model openai/gpt-oss-120b, set by the GROQ_MODEL setting), and the two attempts share one deadline of 37 seconds (25 for Claude and 12 for Groq), except that a streamed Ask AI answer may stay open for up to 75 seconds and the event plan has its own deadline of 45 seconds." |
| 533 (Chapter III, technology stack table, Generative AI row) | 23039 to 23042 | "Claude Sonnet 5.5 (primary, set by the ANTHROPIC_MODEL setting) and the Groq API (fallback, default model openai/gpt-oss-20b, set by the GROQ_MODEL setting)" | "Claude Sonnet 5.5 (primary, set by the ANTHROPIC_MODEL setting) and the Groq API (fallback, default model openai/gpt-oss-120b, set by the GROQ_MODEL setting)" |

The deadline change in the fourth row is not a model name but sits in the same sentence and is also out of step with the code. `D:/Claude/worktrees/hiusa-r28/server/config/services.php` states that Claude and Groq "share one 37 second deadline per request (this 25 plus Groq's 12)"; `server/app/Services/Ai/FallbackTextGenerator.php` fixes the same split (25 and 12 seconds) and a chat margin of 15 seconds over the 60 second chat timeout, which gives the 75 seconds the paper already states. The event plan deadline is `services.ai.plan_deadline_seconds`, 45 by default. If the group prefers not to touch the sentence beyond the model names, change only the model identifiers and raise the deadline separately, but the paper's "12 seconds" is the Groq share only and should not be left as the shared deadline.

## 3. Wording rule for the other mentions

The other mentions below name a provider ("Claude", "the Groq API") and no model or version. They are correct as long as Claude is the first provider and Groq the fallback, and need no change. To avoid a reader asking which Claude, state the model once, in Chapter I where the LLM is first described (row 1 above), and once in Chapter III (rows 3 to 5), and let the other places say "Claude". Suggested first-use wording for the early mentions in Chapter I (line 2829, page 5, and line 3002, page 10), where the paper first says "Claude first and the Groq API as an automatic fallback": add "(Claude Sonnet 5.5)" after "Claude" at the first mention only.

Model names change as providers retire them. A sentence the group may add to Chapter III, after the corrected row 3: "The model names are settings and can be changed without changing the code; the evaluations in Chapter IV report the model identifier that each run used."

## 4. Related items the group should know about

- Page 14 (line 3133), Chapter I, Scope and Limitations, contains a leftover placeholder: "the quality of the drafts Claude writes and their acceptability to SAO staff and Deans have not yet been measured [to be filled after the evaluation]." Remove the bracket, or fill it from the AI live evaluation (T-009).
- Page 590 (line 26123) and page 1058 (line 34200) say the engine badge reads "Built-in rules" because "no Claude or Groq key is set on the test server." Those pages show a test server with no provider key. If Chapter IV reports AI results from the live provider, say in each table which provider and model produced them, so a reader does not confuse the template path with the model path (Panel 2, question 3: "Which AI outputs were actually evaluated: Claude, Groq, or the template?").
- Page 89 (line 5477 to 5486), the evaluation of the language features: "A command of the server (ai:live-eval) runs each of the eight features once through Claude" and "the harness can run without a Claude key, and it then measures the fallback and not the model." The model-name correction does not change these. The Claude results in T-009 now state the model identifier next to each result (`claude-sonnet-5-5`); the "without a Claude key" sentence in the paper describes how the harness behaves and stays true.

## 5. Every place the paper names a model or an AI provider

Search used: `claude`, `groq`, `sonnet`, `opus`, `haiku`, `llama`, `gpt-oss`, `anthropic` (case-insensitive) over the manuscript body; the reference list and the questionnaire pages (from line 29300) were skipped, except line 34200, which repeats the test-server note, and none of them names a model. "haiku" and "llama" and "opus" other than the Sonnet statements returned no hits. The paper mentions "ChatGPT OpenAI" only in a cited reference title (Potestas, 2025, line 29717), which is not a model the system uses. 76 lines matched.

| Line | Page | Kind | Text (start of the line) |
|---|---|---|---|
| 2829 | 5 | provider name only | Algorithm for intelligent officer task delegation, and a Large Language Model (LLM), Claude fir... |
| 2830 | 5 | provider name only | and the Groq API as an automatic fallback, to support AI-assisted functions such as organizatio... |
| 2957 | 9 | model name or version: no change (Claude Sonnet 5.5 stays) | through a provider-neutral text generation layer in the Laravel server: Claude Sonnet 5.5, a mo... |
| 2958 | 9 | provider name only | from Anthropic, is the primary provider and is used first; the Groq API is the secondary provid... |
| 2959 | 9 | provider name only | and is used automatically when Claude is not configured or does not answer in time; and a built... |
| 3002 | 10 | provider name only | Language Model (LLM), Claude first, and the Groq API as an automatic fallback, which converts |
| 3020 | 11 | provider name only | Planning Assistant, powered by a Large Language Model (LLM) (Claude first and the Groq API |
| 3133 | 14 | provider name only | so the quality of the drafts Claude writes and their acceptability to SAO staff and Deans have ... |
| 3308 | 19 | provider name only | module of Hiusa that utilizes a Large Language Model (LLM), Claude first and the Groq API as |
| 3343 | 20 | provider name only | utilizes a Large Language Model (LLM), Claude, first, and the Groq API as an automatic fallback... |
| 3387 | 21 | provider name only | Claude first and the Groq API as an automatic fallback, to translate the outputs of the Ordinar... |
| 3415 | 22 | provider name only | comprehend and produce natural language text. In Hiusa, the Claude API is used first. The Groq |
| 3416 | 22 | provider name only | API is used automatically when Claude is not configured or does not answer in time, to provide |
| 3553 | 26 | provider name only | Claude with the Groq API as an automatic fallback, which writes a plain-language summary of |
| 3705 | 30 | provider name only | HIUSA, where a Large Language Model, served by Claude with the Groq API as an automatic |
| 3710 | 30 | model name or version: no change (Claude Sonnet 5.5 stays) | through a provider-neutral text generation layer in its Laravel server, which calls Claude Sonn... |
| 3711 | 30 | model name or version: no change (Claude Sonnet 5.5 stays) | 5.5 first and calls the Groq API automatically when Claude is not configured or does not respon... |
| 3843 | 33 | provider name only | served by Claude with the Groq API as an automatic fallback, to generate structured event |
| 4116 | 40 | provider name only | that uses a Large Language Model (LLM), served by Claude with the Groq API as an automatic |
| 4271 | 45 | provider name only | coordination. Meanwhile, the Large Language Model (LLM), served by Claude with the Groq API |
| 4371 | 48 | provider name only | Algorithm for SBO officer task delegation, and a Large Language Model (LLM), served by Claude |
| 4372 | 48 | provider name only | with the Groq API as an automatic fallback, for announcement drafting, financial report |
| 4402 | 49 | provider name only | capabilities by using a Large Language Model (LLM), served by Claude with the Groq API as an |
| 4439 | 50 | provider name only | a Large Language Model (LLM), served by Claude with the Groq API as an automatic fallback, |
| 4473 | 52 | provider name only | by Claude with the Groq API as an automatic fallback, for announcement drafting, financial repo... |
| 4617 | 55 | provider name only | delegation, and a Large Language Model (LLM), served by Claude with the Groq API as an |
| 5015 | 66 | provider name only | What the AI providers receive. Only the Laravel server calls Claude or Groq, and the |
| 5098 | 69 | provider name only | Rule-Based Weighted Scoring for task delegation, and connected a Large Language Model, Claude, |
| 5099 | 69 | provider name only | first with the Groq API as an automatic fallback, for announcement drafting, event planning, |
| 5337 | 83 | provider name only | such as OLS financial forecasting, budget advisory, language model features (Claude with Groq a... |
| 5369 | 86 | provider name only | text generation layer (Claude first, with the Groq API as an automatic fallback and a built-in |
| 5422 | 87 | model name or version: no change (Claude Sonnet 5.5 stays) | generation contract and tries the providers in a fixed order. Claude Sonnet 5.5 is asked first.... |
| 5423 | 87 | provider name only | Claude is not configured, does not answer, or does not answer in time, the request passes to th... |
| 5424 | 87 | model name or version: change | Groq API (default model openai/gpt-oss-20b), and the two attempts share one deadline of 12 |
| 5478 | 89 | provider name only | the eight features once through Claude on invented demonstration data in a temporary database a... |
| 5486 | 89 | provider name only | harness can run without a Claude key, and it then measures the fallback and not the model. Chap... |
| 7009 | 127 | provider name only | Post-condition an AI draft (Claude, with Groq as a fallback and a labeled template as the |
| 7053 | 128 | provider name only | model (Claude first, then Groq as a fallback). |
| 8435 | 157 | provider name only | 7.5 Asks the language model (Claude first, then Groq as a |
| 9089 | 173 | provider name only | The system uses a Large Language Model (Claude, with Groq as a fallback) |
| 9127 | 174 | provider name only | the active officer positions to the language model (Claude |
| 9128 | 174 | provider name only | first, then Groq). |
| 9197 | 176 | provider name only | 4.11 Asks the language model (Claude first, then Groq) to |
| 9755 | 189 | provider name only | report. model (Claude, with Groq as a fallback). |
| 9789 | 190 | provider name only | the findings to the language model (Claude first, then Groq |
| 9876 | 192 | provider name only | with budget rules. A Large Language Model (Claude, with Groq as a |
| 9992 | 194 | provider name only | explanation of the forecast and the model (Claude, with Groq as a fallback) when the forecast |
| 10057 | 196 | provider name only | (Claude first, then Groq as a fallback). |
| 10770 | 212 | provider name only | of the assignment. (Claude, with Groq as a fallback) when the task is saved. |
| 11094 | 219 | provider name only | sends only those facts to the language model (Claude first, |
| 11096 | 219 | provider name only | then Groq as a fallback). |
| 11315 | 224 | provider name only | 7.3 Asks the language model (Claude first, then Groq as a |
| 17441 | 402 | provider name only | financial forecasting, rule-based budget advisory, Claude and Groq LLM-assisted financial |
| 22813 | 525 | provider name only | Python service and a Large Language Model that is reached through Claude, with the Groq API as |
| 22830 | 526 | provider name only | Language Model (LLM) accessed through Claude, with the Groq API as a fallback, for |
| 22849 | 527 | provider name only | Language Model (LLM) accessed through Claude, with the Groq API as a fallback, generates AI- |
| 22868 | 527 | provider name only | task delegation, and a Large Language Model (LLM) accessed through Claude, with the Groq API |
| 22894 | 528 | provider name only | Language Model (LLM) accessed through Claude, with the Groq API as a fallback, for |
| 22914 | 529 | provider name only | for officer task delegation, and a Large Language Model (LLM) accessed through Claude, with the |
| 22915 | 529 | provider name only | Groq API as a fallback, for announcement drafting, financial report summarization, AI-assisted |
| 22963 | 531 | provider name only | rule-based grievance classification, while Laravel communicates with Claude, and with the Groq |
| 22964 | 531 | provider name only | API when Claude does not answer, to access the Large Language Model (LLM) solely for |
| 23001 | 533 | provider name only | integrates a Large Language Model (LLM), Claude first with the Groq API as a fallback, to suppo... |
| 23039 | 533 | model name or version: no change (Claude Sonnet 5.5 stays) | Generative AI Claude Sonnet 5.5 (primary, set by the |
| 23040 | 533 | model name or version: no change (Claude Sonnet 5.5 stays) | ANTHROPIC_MODEL setting) and the Groq API |
| 23041 | 533 | model name or version: change | (fallback, default model openai/gpt-oss-20b, set by |
| 23042 | 533 | provider name only | the GROQ_MODEL setting), both called from |
| 23304 | 540 | provider name only | sent to external services such as Claude or Groq (never a student number, the name of a |
| 23829 | 549 | provider name only | Rule-Based Weighted Scoring for task delegation, the Budget Advisory mechanism, and Groq |
| 23847 | 550 | provider name only | the structure and consistency of Claude- and Groq-generated outputs. Additional tests verify th... |
| 26123 | 590 | provider name only | rules" because no Claude |
| 26124 | 590 | provider name only | or Groq key is set on the |
| 26761 | 609 | provider name only | validating HIUSA's AI-assisted and intelligent components, including Claude- and Groq-generated |
| 26840 | 611 | provider name only | including Claude- and Groq-generated outputs, Ordinary Least Squares (OLS) financial |
| 26889 | 612 | provider name only | advisory, AI-assisted event planning, grievance classification, and Claude- and Groq-assisted |
| 34200 | 1058 | provider name only | rules" because no Claude or Groq key is set on the test server. |
