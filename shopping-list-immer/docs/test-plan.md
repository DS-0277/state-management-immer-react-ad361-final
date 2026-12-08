# Test Plan

Application: Shopping List with Immer (React, Vite, Immer). Features tested: add, view, update, remove items, and handling of blank or invalid input.

## Test objectives
- Check that users can add, view, update and remove items for the shopping list.
- Check how the application handles blank or invalid input.

## Scope
- In scope:
  - Adding and viewing items
  - Updating items
  - Removing items
  - Input validation
- Out of scope:
  - Data persistence (the app has none)
  - Visual design and style

## Test environment and tools
- Browser: Chrome
- Terminal: Node.js (v24.12.0)
- Library/Tool: React, Vite, Immer, use-immer, React 19, Vitest, React Testing Library, ESLint
- Track/Host: Git/GitHub

## Test approach
- Static testing - review code without running it, and run ESLint
- Black-box testing - test the screen without relying on the code, using equivalence partitioning and boundary value analysis
- White-box testing - write automated tests for statement, branch and loop coverage, and generate a coverage report
- Defect management - report, prioritize, fix and retest bugs
- AI-assisted testing - Use at least three prompts and check answers against the code

## Risks
- A fix breaks another feature, so we rerun the automated tests and the related black-box cases after each fix
- AI gives wrong suggestions, so we check them against the code and run tests
- `updateItem` does nothing, with no error or alert, when the item id is not found, so we cover it with a test and report it as a low-severity defect
- `Date.now()` ids can repeat for items added in the same millisecond, so update or remove may hit the wrong item; we test this with a fixed `Date.now`
- `Number()` may convert input unexpectedly (e.g. '1e3' becomes 1000, spaces become 0), so we test these plus negatives and decimals
- A mocked `window.alert` can hide validation gaps, so tests check the alert message and that the list is unchanged

## Entry and exit criteria
- Entry criteria:
  - The app starts successfully
  - The code is on GitHub
  - Any needed tools are installed
  - Expected results for each field, including alert behavior, are listed in the black-box test cases
- Exit criteria:
  - All planned tests have been run and recorded
  - There are at least 6 black-box test cases and 4 automated tests
  - Remaining bugs are documented
  - All automated tests pass and no high-severity defect in add, update or remove stays open
  - Coverage report generated, and uncovered lines or branches explained
  - Static testing and ESLint results recorded, 6+ black-box cases using 2+ techniques, 2+ defect reports and 3+ AI uses recorded

## Test deliverables
- Test plan
- Static, black-box and white-box testing documents
- Automated test files and coverage report
- Defect reports
- AI prompts and explanations
- Presentation slides
- Partner contribution summary