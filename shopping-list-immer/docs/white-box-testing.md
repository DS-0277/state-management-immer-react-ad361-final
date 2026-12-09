# White-Box Testing

**Application:** Shopping List (React 19, Vite, `use-immer`)
**Code under test:** `src/ShoppingListWithImmer.jsx` (functions `addItem`, `updateItem`, `removeItem`, and the `map()` that draws the list)
**Tools:** Vitest, React Testing Library, jsdom, `@vitest/coverage-v8`

## 1. How to run

From the `shopping-list-immer/` folder:

```bash
npm install          # first time only
npm test             # runs all tests once (vitest run)
npm run coverage     # runs all tests and prints the coverage table (vitest run --coverage)
```

## 2. Test files

| File | Written by | Tests |
|------|-----------|-------|
| `src/ShoppingListWithImmer.test.jsx` | Dara (white-box tests, this document) | 4 |
| `src/ShoppingListWithImmer.ai.test.jsx` | Generated with AI, reviewed and verified (see `docs/ai-assisted-testing.md`) | 17 |

The 4 white-box tests below are the required automated test cases. The AI-generated tests add extra coverage, mostly of the input-validation branches, and are described in `docs/ai-assisted-testing.md`.

## 3. Automated white-box test cases

Each test renders the component, types into the four input boxes (Item Name, Quantity, Category, Notes) and clicks the real buttons. `Date.now()` is mocked so every new item gets a different id.

| ID | Test name | Technique | Code covered | Expected result | Result |
|----|-----------|-----------|--------------|-----------------|--------|
| WB-01 | `adds an item` | Statement | `addItem`: trim name, parse quantity, `draft.push(...)` (lines 13-37) | "Item Name: Milk" and "Quantity: 2" appear | Pass |
| WB-02 | `updates an item` | Statement | `updateItem`: `draft.find(...)` finds the item, then name, quantity, category and notes are assigned (lines 41-66) | "Item Name: Bread" appears and "Item Name: Milk" is gone | Pass |
| WB-03 | `removes only the chosen item` | Branch | `removeItem`: `filter(item => item.id !== id)` drops the chosen item (true) and keeps the other (false) (lines 70-75) | Milk is removed, Eggs stays | Pass |
| WB-04 | `shows 0, 1 and 3 items` | Loop | `shoppingList.map(...)` in the UI (lines 87-96) | 0, then 1, then 3 REMOVE buttons shown | Pass |

### Statement testing
WB-01 and WB-02 execute the main statements of `addItem` and `updateItem`: the successful path that creates or changes an item. WB-03 executes the statements of `removeItem`. Together with the AI-generated tests, every statement is executed except one (see section 5).

### Branch testing
WB-03 exercises both outcomes of the `filter` condition `item.id !== id`: the removed item gives false and the remaining item gives true. The validation `if` branches (empty name, invalid quantity) in `addItem` and `updateItem` are exercised by the AI-generated tests (for example A6, A7, A8, U6, U7, U8). The `if (!matchedItem)` branch in `updateItem` is only taken on its "item found" side (see section 5).

### Loop testing
WB-04 tests the only loop in the application, `shoppingList.map(...)`, with zero iterations (empty list), one iteration, and several iterations (3 items). The code has no `for` or `while` loops, so no other loop testing applies.

## 4. Test results

`npm test` result:

```
 Test Files  2 passed (2)
      Tests  21 passed (21)
```

The 21 tests are my 4 white-box tests plus the 17 tests in `src/ShoppingListWithImmer.ai.test.jsx`. All pass.

## 5. Code coverage report

`npm run coverage` result:

| File | % Stmts | % Branch | % Funcs | % Lines | Uncovered line |
|------|---------|----------|---------|---------|----------------|
| `ShoppingListWithImmer.jsx` | 97.91 | 92.85 | 100 | 97.82 | 59 |

![Coverage report from npm run coverage](images/white-box-coverage.png)

*Figure 1: Terminal output of `npm run coverage` showing 97.91% statements, 92.85% branches, 100% functions and 97.82% lines, with only line 59 uncovered.*

### Why line 59 is not covered

Line 59 is the `return;` inside `if (!matchedItem)` in `updateItem`:

```js
const matchedItem = draft.find(item => item.id === id);

if (!matchedItem) {
    return;   // line 59, never executed
}
```

This is a defensive guard. It protects against a crash if `updateItem` is called with an id that is not in the list, because `matchedItem` would then be `undefined` and the next line would throw. No test reaches it, and the user interface cannot reach it either: each UPDATE button is created from an existing item, so the id always exists.

So line 59 is an unreached defensive branch, not a failing test, and coverage is not 100%. If this path were ever reached, the update would be a silent no-op with no alert or error message. This matches the low-severity risk about silent failures recorded in the test plan.

### Conclusion
All 21 automated tests pass. Coverage is high (97.91% statements, 92.85% branches, 100% functions, 97.82% lines). The single gap is explained above and is low risk. No application code was changed for these tests.
