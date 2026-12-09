# Black-Box Testing Report

## 1. Objective

The objective of black-box testing is to verify that the Shopping List application behaves correctly when users enter information, add items, update items, and remove items.

Testing focuses on application behavior without relying on its internal implementation.

## 2. Test Environment and Tools

- Browser: Google Chrome
- Runtime: Node.js
- Framework: React 19
- Build Tool: Vite
- State Management: Immer and use-immer
- Code Analysis: ESLint
- Version Control: Git and GitHub
- Testing Method: Manual browser testing

## 3. Testing Techniques

### Technique 1: Equivalence Partitioning (EP)

Equivalence partitioning divides input data into groups that are expected to behave similarly.

| Input | Valid Equivalence Class | Invalid Equivalence Class |
|---|---|---|
| Item name | Non-empty name | Empty or whitespace-only name |
| Quantity | Positive numeric value | Non-numeric, zero, or negative value |

The following test cases used equivalence partitioning:

- BB-01: Valid item information
- BB-02: Empty item name
- BB-03: Non-numeric quantity

### Technique 2: Boundary Value Analysis (BVA)

Boundary value analysis tests values at or near the boundaries of acceptable input.

| Input | Boundary Value | Expected Behavior |
|---|---|---|
| Quantity | 0 | Reject quantity |
| Quantity | 1 | Accept quantity |
| Quantity | Negative number | Reject quantity |

The following test cases used boundary value analysis:

- BB-04: Quantity of 0
- BB-05: Quantity of 1

## 4. Black-Box Test Cases and Results

| Test ID | Technique | Test Scenario | Test Input / Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| BB-01 | EP | Add an item with valid information | Name: Apples; Quantity: 2 | Item is added and displayed with the correct information. | Apples was successfully added and displayed with quantity 2. | PASS |
| BB-02 | EP | Submit an empty item name | Leave name blank; Quantity: 1 | Application rejects the input and does not add an item. | Application rejected the empty item name and did not add an item. | PASS |
| BB-03 | EP | Submit a non-numeric quantity | Name: Apples; Quantity: abc | Application rejects the quantity and does not add an item. | Application rejected the non-numeric quantity and did not add an item. | PASS |
| BB-04 | BVA | Submit quantity at the lower invalid boundary | Name: Apples; Quantity: 0 | Application rejects the quantity and does not add an item. | Application rejected quantity 0 and did not add an item. | PASS |
| BB-05 | BVA | Submit the lowest valid quantity | Name: Apples; Quantity: 1 | Application accepts the quantity and adds the item. | Application accepted quantity 1 and successfully added the item. | PASS |
| BB-06 | Functional | Update an existing item | Add Apples with quantity 2, change values to Oranges and 3, then click UPDATE. | Existing item is updated with the new information. | Apples was successfully updated to Oranges with quantity 3. | PASS |
| BB-07 | Functional | Remove an existing item | Add Bananas with quantity 2 and click REMOVE. | The selected item disappears from the list. | Bananas was successfully removed from the shopping list. | PASS |

## 5. Test Execution Summary

- Total test cases: 7
- Passed: 7
- Failed: 0
- Not run: 0

### Results by Technique

- Equivalence Partitioning: 3 passed
- Boundary Value Analysis: 2 passed
- Functional testing: 2 passed

### Overall Result

All seven executed black-box test cases passed during manual browser testing.

## 6. Findings

The application successfully handled the tested scenarios:

- Valid item information was accepted.
- Empty item names were rejected.
- Non-numeric quantities were rejected.
- Quantity 0 was rejected.
- Quantity 1 was accepted.
- Existing items could be updated.
- Items could be removed successfully.

No failures were observed in the seven executed test cases.

## 7. Evidence

Screenshots supporting the test results will be stored in:

`testing/evidence/`

Evidence should include successful item addition, rejected inputs, quantity boundary testing, item updates, and item removal.

## 8. Conclusion

Black-box testing was completed using equivalence partitioning and boundary value analysis, along with functional checks for updating and removing items.

All seven test cases passed. The results indicate that the tested application behaviors worked as expected during manual browser testing.

Automated testing, additional defect investigation, and coverage analysis are documented separately as part of the overall testing assignment.