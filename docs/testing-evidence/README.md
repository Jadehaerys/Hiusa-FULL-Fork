# Testing evidence

Per-test-case evidence of the HIUSA capstone paper: the screenshot pages of Appendix D (unit testing, Table 92) and Appendix E (integration testing, Table 93), split by module. The pages are copied unchanged from the paper, with a small footer added at the bottom. Figures are numbered D.n (Appendix D) and E.n (Appendix E) within this evidence set; the numbers are continuous across the files in case order. Tables 92 to 95 themselves stay in Chapter III of the paper.

## Files

- [unit-authentication.pdf](unit-authentication.pdf): Authentication and Account Management Module, CASE-001 to CASE-015, 15 cases, 27 pages, source: Appendix D of the capstone paper
- [unit-dashboard-ask-ai.pdf](unit-dashboard-ask-ai.pdf): Dashboard and Ask AI Module, CASE-016 to CASE-021, 6 cases, 12 pages, source: Appendix D of the capstone paper
- [unit-announcements.pdf](unit-announcements.pdf): Announcements and Notifications Module, CASE-022 to CASE-032, 11 cases, 22 pages, source: Appendix D of the capstone paper
- [unit-elections.pdf](unit-elections.pdf): Elections and Officer Transition Module, CASE-033 to CASE-055, 23 cases, 46 pages, source: Appendix D of the capstone paper
- [unit-events-venues.pdf](unit-events-venues.pdf): Events and Venues Module, CASE-056 to CASE-074, 19 cases, 38 pages, source: Appendix D of the capstone paper
- [unit-finance.pdf](unit-finance.pdf): Finance Module, CASE-075 to CASE-100, 26 cases, 53 pages, source: Appendix D of the capstone paper
- [unit-tasks.pdf](unit-tasks.pdf): Tasks Module, CASE-101 to CASE-110, 10 cases, 20 pages, source: Appendix D of the capstone paper
- [unit-merchandise.pdf](unit-merchandise.pdf): Merchandise Module, CASE-111 to CASE-127, 17 cases, 34 pages, source: Appendix D of the capstone paper
- [unit-approvals.pdf](unit-approvals.pdf): Approvals Module, CASE-128 to CASE-137, 10 cases, 20 pages, source: Appendix D of the capstone paper
- [unit-organization-governance.pdf](unit-organization-governance.pdf): Organization Governance Module, CASE-138 to CASE-156, 19 cases, 38 pages, source: Appendix D of the capstone paper
- [unit-compliance-records.pdf](unit-compliance-records.pdf): Compliance and Records Module, CASE-157 to CASE-166, 10 cases, 20 pages, source: Appendix D of the capstone paper
- [unit-grievances-clearance.pdf](unit-grievances-clearance.pdf): Grievances and Clearance Module, CASE-167 to CASE-179, 13 cases, 26 pages, source: Appendix D of the capstone paper
- [integration.pdf](integration.pdf): Integration Testing, all modules, INT-001 to INT-030, 30 cases, 64 pages, source: Appendix E of the capstone paper

Machine-readable detail, including the source page range of each file, is in [manifest.json](manifest.json).

## Automated tests in this repository

- server/tests/Feature (PHPUnit)
- server/tests/Unit (PHPUnit)
- server/tests/Concerns, server/tests/Support, server/tests/Fixtures (shared helpers and fixtures)
- client/e2e (Playwright: journeys, audit, rehearsal, support)
- client/src (Vitest tests next to the components, pages, hooks and libraries they cover)
- ai-service/tests (pytest)
- .github/workflows (CI test runs)
