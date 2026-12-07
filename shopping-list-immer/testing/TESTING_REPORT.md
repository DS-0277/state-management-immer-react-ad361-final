# Shopping List Application – Testing Report

## 1. Project Overview

This project focuses on testing a React shopping list application that uses Immer for state management. The purpose of testing is to identify defects, verify application behavior, and document the results.

## 2. Static Testing

Static testing included a manual review of `src/ShoppingListWithImmer.jsx` and automated analysis using ESLint and the Vite production build.

Findings included:
- Empty item names were not prevented.
- Invalid quantities could produce `NaN`.
- The update function did not check whether the requested item existed.

Corrections were made to improve input validation and item updates.

**Results:**
- ESLint completed without errors or warnings.
- The production build completed successfully.

See `static-testing/STATIC_TESTING.md` for the detailed findings and results.

## 3. Black-Box Testing

Black-box testing will evaluate the application's behavior using test inputs and expected results without relying on its internal implementation.

The test cases will cover normal inputs, invalid inputs, and boundary conditions.

## 4. Defect Management

Defects discovered during testing will be documented with:
- Defect ID and title
- Related test case
- Steps to reproduce
- Expected and actual results
- Severity, priority, and status

## 5. Evidence

Screenshots and other supporting evidence will be stored in the `testing/evidence/` folder.

