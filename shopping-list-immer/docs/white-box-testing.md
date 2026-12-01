# White-Box Testing

File tested: `src/ShoppingListWithImmer.jsx`
Test file: `src/ShoppingListWithImmer.test.jsx`
Tools: Vitest, React Testing Library, jsdom, coverage-v8
Commands: `npm test` and `npm run coverage`

## Test cases

| ID | Technique | What is tested | Expected result | Result |
|----|-----------|----------------|-----------------|--------|
| WB-01 | Statement | `addItem` adds Milk | Milk with quantity 2 appears | Pass |
| WB-02 | Statement | `updateItem` changes Milk to Bread | Bread shown, Milk gone | Pass |
| WB-03 | Branch | `removeItem` with two items | Removed item gone, other item kept | Pass |
| WB-04 | Loop | List drawn with `map()` | 0, then 1, then 3 items shown | Pass |

The code has no `if` statements, so the branches are item kept or dropped (`filter`) and item found (`find`).

## Test results

```
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

## Coverage report

```
File           | % Stmts | % Branch | % Funcs | % Lines
All files      |     100 |      100 |     100 |     100
 ...hImmer.jsx |     100 |      100 |     100 |     100
```
