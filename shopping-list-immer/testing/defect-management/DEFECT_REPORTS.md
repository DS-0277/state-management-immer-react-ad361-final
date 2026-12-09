# Defect Management Report

## 1. Overview

This report documents defects identified during static code review and application testing of the Shopping List application.

The defects were investigated, corrected, and retested to verify that the application behaved as expected after the fixes.

## 2. Defect Report DEF-001

### Defect ID and Title
**DEF-001: Invalid Quantity Input Produces NaN**

### Related Test or Review
- Static code review of `src/ShoppingListWithImmer.jsx`
- Manual browser testing of quantity input
- Related black-box test: BB-03

### Environment
- Operating System: macOS
- Browser: Google Chrome
- Runtime: Node.js
- Framework: React 19
- Build Tool: Vite
- State Management: Immer and use-immer

### Steps to Reproduce
Before the correction:

1. Open the Shopping List application.
2. Enter `Apples` in the item name field.
3. Enter `abc` in the quantity field.
4. Click ADD.

### Expected Result
The application should reject non-numeric quantity input and prevent the item from being added.

### Actual Result
The application converted the invalid quantity into `NaN` and allowed the invalid value to be processed.

### Severity
**Medium** – Invalid data could be added to the shopping list.

### Priority
**High** – Input validation is important for maintaining correct application data.

### Status
**Resolved** – Quantity validation was added using numeric validation. The application now rejects non-numeric, zero, and negative quantities.

---

## 3. Defect Report DEF-002

### Defect ID and Title
**DEF-002: Empty Item Names Were Accepted**

### Related Test or Review
- Static code review of `src/ShoppingListWithImmer.jsx`
- Related black-box test: BB-02

### Environment
- Operating System: macOS
- Browser: Google Chrome
- Runtime: Node.js
- Framework: React 19
- Build Tool: Vite
- State Management: Immer and use-immer

### Steps to Reproduce
Before the correction:

1. Open the Shopping List application.
2. Leave the item name field empty.
3. Enter `1` in the quantity field.
4. Click ADD.

### Expected Result
The application should reject an empty or whitespace-only item name and prevent the item from being added.

### Actual Result
The original `addItem` implementation did not validate the item name before adding it to the list. Static code review identified that empty names could be accepted.

### Severity
**Medium** – Empty item names could create incomplete and confusing shopping list entries.

### Priority
**High** – Item name validation is important for maintaining useful shopping list data.

### Status
**Resolved** – Name validation was added to reject empty or whitespace-only names. The updated application was tested, and BB-02 passed.

---

## 4. Defect Summary

| Defect ID | Description | Severity | Priority | Status |
|---|---|---|---|---|
| DEF-001 | Invalid quantity produces NaN | Medium | High | Resolved |
| DEF-002 | Empty item names accepted | Medium | High | Resolved |

## 5. Conclusion

Two defects were identified during static code review and application testing.

Both defects were corrected by adding input validation to the application. Follow-up black-box testing confirmed that invalid quantities and empty item names were rejected.

Both documented defects are currently resolved.