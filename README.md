# LoopQA Playwright Assessment

Data-driven end-to-end test suite for the LoopQA demo project board (an Asana-like app), built with **Playwright** and **TypeScript**.

## What it tests

Six scenarios, each one:

1. Logs in to the app.
2. Opens a project (Web Application or Mobile Application).
3. Verifies the task is in the expected column.
4. Verifies the task has exactly the expected tags.

| ID | Project | Task | Column | Tags |
|----|---------|------|--------|------|
| TC-01 | Web Application | Implement user authentication | To Do | Feature, High Priority |
| TC-02 | Web Application | Fix navigation bug | To Do | Bug |
| TC-03 | Web Application | Design system updates | In Progress | Design |
| TC-04 | Mobile Application | Push notification system | To Do | Feature |
| TC-05 | Mobile Application | Offline mode | In Progress | Feature, High Priority |
| TC-06 | Mobile Application | App icon design | Done | Design |

## Project structure

```
tests/
├── board.spec.ts        # One loop generates a test per scenario
├── data/
│   └── testCases.json   # Test scenarios (the only file to edit to add a case)
└── helpers/
    └── login.ts         # Reusable login step
playwright.config.ts     # Base URL, browsers, reporter, failure artifacts
```

## Design decisions

- **Data-driven:** scenarios live in `testCases.json`. A single `for...of` loop in `board.spec.ts` creates one test per entry, so adding a scenario requires no code changes.
- **Scoped locators:** each assertion is scoped to the right container. The suite finds the column by its heading, then the card by its task title **inside that column**, then the tags **inside that card**. A task in the wrong column fails the test, even if it exists elsewhere on the page.
- **User-facing locators:** the suite prefers `getByRole` and `getByLabel` over CSS classes. The app has no `data-testid` attributes, so the tag locator relies on a style class (`span.rounded-full`); in a real project I would ask the team to add a `data-testid` there.
- **Each step confirms its own success:** login waits for the project list, and opening a project checks the project title before any task assertion. Failures point to the step that actually broke.
- **Strict tag check:** `toHaveText` with an array verifies the exact number, order, and text of the tags.
- **Validated by failure:** I intentionally changed the expected column and tags in the data to confirm that the tests fail when they should.

## Running the tests

Requirements: Node.js 18+.

```bash
npm install
npx playwright install
npm test
```

Other commands:

```bash
npx playwright test --project=chromium   # Chromium only
npm run test:ui                          # Interactive UI mode
npm run report                           # Open the last HTML report
```

Credentials default to the demo values (`admin` / `password123`) and can be overridden with the `APP_USERNAME` and `APP_PASSWORD` environment variables.

## Reports and debugging

- An **HTML report** is generated after each run.
- On failure, a **screenshot** and a **trace** are kept. Open the trace from the report to replay each step with the DOM, network, and console.

## Continuous integration

A GitHub Actions workflow (`.github/workflows/playwright.yml`) runs the full suite on Chromium, Firefox, and WebKit on every push and pull request, and uploads the HTML report as an artifact.