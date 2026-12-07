# AI-Assisted Testing


## AI Use 1: Test design for addItem, updateItem and removeItem
- **Tool:** Claude (Anthropic)
- **Testing activity supported:** Test design (normal, edge and error cases) for `addItem`, `updateItem` and `removeItem`. The cases support both black-box and white-box test planning.
- **Context provided:**
  - Only the three functions from `src/ShoppingListWithImmer.jsx`, plus the state line `const [shoppingList, updateShoppingList] = useImmer([]);`.
  - The app is a React and Immer shopping list.
  - A limit of 8 cases per function, with at least 2 normal, 3 edge and 2 error cases for each.
  - Instructions to base every case strictly on the code, not to invent features, to write "unclear from the code" where behavior is not obvious, and not to write test code yet.
- **Complete prompt:** (final version, revision 3)

```text
You are a software tester. You are testing a shopping list application built with React and Immer.

Below are its three functions, addItem, updateItem and removeItem. They update the shoppingList array, which is created with: const [shoppingList, updateShoppingList] = useImmer([]);

const addItem = (name, quantity, category, notes) => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName) { alert("Please enter an item name."); return; }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) { alert("Please enter a valid positive quantity."); return; }
    updateShoppingList(draft => {
        draft.push({ id: Date.now(), name: trimmedName, quantity: parsedQuantity, details: { category: category, notes: notes } });
    });
};

const updateItem = (id, name, quantity, category, notes) => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName) { alert("Please enter an item name."); return; }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) { alert("Please enter a valid positive quantity."); return; }
    updateShoppingList(draft => {
        const matchedItem = draft.find(item => item.id === id);
        if (!matchedItem) { return; }
        matchedItem.name = trimmedName;
        matchedItem.quantity = parsedQuantity;
        matchedItem.details.category = category;
        matchedItem.details.notes = notes;
    });
};

const removeItem = (id) => {
    updateShoppingList(draft => {
        const filterShoppingList = draft.filter(item => item.id !== id);
        return filterShoppingList;
    });
};

Design test cases for each of the three functions. Give no more than 8 test cases per function, choosing the most valuable ones. For each function, include at least two normal cases, three edge cases and two error cases. Present the results in one table with these columns: Test ID, Function, Input, Expected result, and Reason chosen (one line). Base every case strictly on the code above, do not invent features, and write "unclear from the code" where the expected behavior is not obvious. Do not write test code yet.
```

- **Prompt history:**
  - Revision 1 had no case limit. It produced too many cases (about 27, many redundant).
  - Revision 2 limited the output to 5 cases per function, but that left too few edge cases.
  - Revision 3 (above) used 8 per function with required counts of normal, edge and error cases.
- **How I used the response:**
  - Claude returned a 23-case table (A1-A8, U1-U8, R1-R7), shown below.
  - I used it as the basis for the Vitest tests in AI Use 2 and for the white-box tests.
  - `removeItem` has 7 cases because it has no validation branches.
  - Claude flagged these risks: `updateItem` and `removeItem` silently do nothing for a missing id (no alert, no error), and `Date.now()` ids can collide when two items are added in the same millisecond.

| ID | Function | Input | Expected result | Reason chosen |
|---|---|---|---|---|
| A1 | addItem | "Milk", "2", "Dairy", "2%" | Item added: name "Milk", quantity 2 (number), details {category "Dairy", notes "2%"}, numeric id | Normal: main path and string-to-number conversion |
| A2 | addItem | "Eggs", 12, "", "" | Added with empty category and notes stored as "" | Normal: optional fields left blank |
| A3 | addItem | "  Milk  ", 1.5, "", "" | Added with name "Milk" (trimmed), quantity 1.5 | Edge: trimming and decimal quantity |
| A4 | addItem | "Milk", 0.0001 | Added | Edge: smallest positive boundary above 0 |
| A5 | addItem | "Milk" added twice | Two separate items in the list | Edge: duplicate names are not blocked |
| A6 | addItem | "   ", 1, "", "" | alert "Please enter an item name.", list unchanged | Error: whitespace-only name |
| A7 | addItem | "Milk", 0 | alert "Please enter a valid positive quantity.", list unchanged | Error: boundary of the `<= 0` rule |
| A8 | addItem | "Milk", "abc" | Same quantity alert (NaN), list unchanged | Error: non-numeric quantity |
| U1 | updateItem | Existing id, "Bread", "3", "Bakery", "wheat" | All four fields updated; id unchanged | Normal: main path |
| U2 | updateItem | List of 2 items, update one | Only the matching item changes; the other is untouched | Normal: correct item targeted |
| U3 | updateItem | Existing id, "  Bread  ", 2, "", "" | Stored name "Bread" (trimmed) | Edge: trimming on update |
| U4 | updateItem | Missing id, valid inputs | No change, no alert, no error (silent no-op) | Edge: likely defect, no feedback |
| U5 | updateItem | Empty list, any id, valid inputs | No change, no error | Edge: empty-list boundary |
| U6 | updateItem | Existing id, "", 1 | Name alert, item unchanged | Error: validation blocks update |
| U7 | updateItem | Existing id, "Bread", -1 | Quantity alert, item unchanged | Error: negative quantity |
| U8 | updateItem | Existing id, "Bread", "" | Quantity alert (Number("") is 0), item unchanged | Error: empty quantity |
| R1 | removeItem | Existing id in a list of 3 | That item removed; others remain in order | Normal: main path |
| R2 | removeItem | Existing id in a list of 2 | One item left | Normal: confirms the correct item is kept |
| R3 | removeItem | Only item's id | List becomes empty | Edge: removing the last item |
| R4 | removeItem | Empty list, any id | List stays empty, no error | Edge: empty-list boundary |
| R5 | removeItem | Id "1" (string) for numeric id 1 | No match (`!==`), list unchanged | Edge: type mismatch; unclear from the code whether callers ever pass strings |
| R6 | removeItem | Missing id | List unchanged | Error: no match |
| R7 | removeItem | Id undefined | List unchanged (no item has undefined id) | Error: missing argument |

- **Accepted / revised / rejected:**
  - **Per-case decisions:** All 23 cases (A1-A8, U1-U8, R1-R7) were reviewed one by one and accepted without changes. No case was revised or rejected.

    | ID | Decision | Reason / change |
    |---|---|---|
    | A1 | Accepted | Read against the code: "Milk".trim() passes the name check, Number("2") is 2 so it passes the quantity check, and the push creates {id: Date.now(), name: "Milk", quantity: 2, details: {category: "Dairy", notes: "2%"}}. The expected result matches. |
    | A2 | Accepted | Read against the code: "Eggs" passes the name check, Number(12) is 12 so it passes the quantity check, and category and notes are not validated, so they are stored as "". In the UI the item shows its name and quantity with blank category and notes. |
    | A3 | Accepted | Read against the code: "  Milk  ".trim() gives "Milk" and the trimmed name is stored. Number(1.5) is 1.5, which is finite and above 0, and there is no whole-number rule, so decimals are allowed. Confirmed in the running app: trimming works and 1.5 is displayed. |
    | A4 | Accepted | Read against the code: Number(0.0001) is 0.0001, which is finite and above 0, so `parsedQuantity <= 0` is false and the item is added. This is the boundary just above 0 (A7 covers 0 itself). Note: the AI's input omitted category and notes, so in the real test they should be passed explicitly (for example "" and ""), otherwise they are stored as undefined. 0.0001 displays normally, but JavaScript shows values below 1e-6 in scientific notation (for example 1e-7), which this case does not cover. |
    | A5 | Accepted | Read against the code: nothing checks for existing names, and each push creates a new object with its own Date.now() id, so two "Milk" items appear. Risk: two adds within the same millisecond could share an id, which would affect `key={item.id}` and removeItem. This is unlikely by hand, so the case holds for normal use. In an automated test, the two calls may need a fake timer or a short delay so the ids differ. |
    | A6 | Accepted | Read against the code: "   ".trim() is "", so `!trimmedName` is true. The code shows the alert "Please enter an item name." and returns before `updateShoppingList` runs, so the list cannot change and the quantity check never runs. Reasoning: the item name is the most important field and must not be blank or whitespace-only. |
    | A7 | Accepted | Read against the code: Number(0) is 0, which is finite, but `parsedQuantity <= 0` is true, so the alert "Please enter a valid positive quantity." shows and the code returns before the list is updated. 0 is exactly the boundary of the rule and pairs with A4 (0.0001 allowed, 0 not). Reasoning: quantity must be positive. Note: the AI's input omitted the name's category and notes, which does not matter here because validation stops first. |
    | A8 | Accepted | Read against the code: Number("abc") is NaN and Number.isFinite(NaN) is false, so the quantity check triggers, the alert "Please enter a valid positive quantity." shows, and the list is not updated. Confirmed in the running app by typing "abc" in the quantity field. Non-numeric input is possible because the quantity input is `type="text"` (line 83 of `ShoppingListWithImmer.jsx`). |
    | U1 | Accepted | Read against the code: validation passes, `draft.find` locates the item and sets name, quantity, details.category and details.notes. The id is never reassigned, so it is unchanged. Confirmed in the running app: typed Bread / 3 / Bakery / wheat in the top fields, clicked UPDATE on an item, and the item updated correctly. |
    | U2 | Accepted | Read against the code: `draft.find` returns only the item whose id matches, and only that object is modified. Confirmed in the running app with 4 items: updating one left the other 3 unchanged. The manual test used 4 items instead of the 2 in the case, and it was done in the same run as U1. The automated test should use 2 items as written. |
    | U3 | Accepted | Read against the code: `name.trim()` runs before the assignment, so `matchedItem.name` receives the trimmed value. Tried in the running app and the trim works, but HTML collapses spaces visually, so the code reading is the stronger evidence. The automated test should assert the stored name equals "Bread" exactly. |
    | U4 | Accepted | Verified by code reading only: the UI renders UPDATE buttons only for existing items, so a missing id cannot be triggered manually. Confirmed by reading `updateItem`: `draft.find` returns undefined, the early `return` (`if (!matchedItem) { return; }`) runs, and nothing changes, with no alert and no error. This is a silent no-op risk and a possible low-severity defect to pass to the partner who owns Defect Management. It should be proven by an automated white-box test that calls updateItem with an unknown id and asserts the list is unchanged. The case documents current behavior and does not claim the behavior is correct. |
    | U5 | Accepted | Verified by code reading only: an empty list has no UPDATE button, so it cannot be triggered in the UI. `draft.find` returns undefined and the early `return` runs, so nothing changes and nothing throws. It shares its code path with U4, so it adds little branch coverage, but it is a valid empty-list boundary. It should be proven by an automated test. |
    | U6 | Accepted | Read against the code: "".trim() is empty, so the alert "Please enter an item name." shows and the function returns before `updateShoppingList` runs, leaving the item unchanged. Verified by code reading only. |
    | U7 | Accepted | Read against the code: Number(-1) is -1, which is finite but not above 0, so `parsedQuantity <= 0` is true. The alert "Please enter a valid positive quantity." shows and the function returns before touching the list. Verified by code reading only. |
    | U8 | Accepted | Read against the code: Number("") is 0 in JavaScript, which is not above 0, so the alert "Please enter a valid positive quantity." shows and the function returns. Dara reports the quantity alert pops up as expected. A blank quantity is rejected only because Number("") is 0, and it gets the same message as an invalid number. |
    | R1 | Accepted | Read against the code: `draft.filter(item => item.id !== id)` keeps every item except the matching one, in original order, and the returned array replaces the state. Verified in the running app: the list went from 3 items to 2 and the others remained. |
    | R2 | Accepted | Same code path as R1. Verified in the running app: the list went from 2 items to 1. R2 overlaps heavily with R1, but it confirms the correct item is the one kept. |
    | R3 | Accepted | Read against the code: `filter` returns [] and the state becomes empty. Verified in the running app: removing the last item broke nothing, and no item or REMOVE button is shown afterward. |
    | R4 | Accepted | Verified by code reading only: `filter` on an empty array returns an empty array, so nothing changes and nothing throws. The UI has no REMOVE button on an empty list, so it cannot be triggered manually. It should be proven by an automated test. Note: removeItem always returns a new array from `filter`, so the state gets a new array reference even when nothing is removed. The test should assert the list is empty, not that the reference is unchanged. |
    | R5 | Accepted | Verified by code reading only: the filter uses `item.id !== id` (strict comparison), so 1 and "1" differ in type and the item is kept. In the real app the REMOVE button passes `item.id` directly (line 94 of `ShoppingListWithImmer.jsx`), which is a number, so this cannot happen in the UI. The case documents that the code does no type conversion. |
    | R6 | Accepted | Verified by code reading only: no item has that id, so `filter` keeps every item, nothing changes and nothing throws. It cannot happen in the UI because REMOVE buttons exist only for real items. It is a silent no-op like U4, but it has less user impact, since removing something that is not there leaves the list in the state the user wanted. It is labelled an "error" case, but the code gives no error, so the test should assert the list is unchanged. |
    | R7 | Accepted | Verified by code reading only: every item has a numeric id, so `item.id !== undefined` is true for all items and `filter` keeps everything. Nothing throws. The UI always passes `item.id`, so this cannot happen there. |

  - **Note on A1 and A2 inputs:** A1 uses a string quantity ("2") on purpose because the UI's text input always sends strings, while A2 uses a number (12). Both work because the code applies `Number(quantity)`.

  - **How the cases were verified:** Every case was checked by reading the code against the function. Cases reachable from the UI were also tried in the running app where noted in the table (for example A3, A8, U1, U2, R1-R3). Cases the UI cannot trigger (a missing id, an empty list, a string or undefined id) rely on code reading alone. Automated tests for all of them are planned in AI Use 2.
  - **Documented risk (not tested manually):** `Date.now()` ids can collide if two items are added in the same millisecond. This is unlikely by hand, so it is recorded as a risk only.


## AI Use 2: Writing automated tests from the accepted cases
- **Tool:** Claude (Anthropic), in a new chat
- **Testing activity supported:** Writing automated tests. The accepted cases from AI Use 1 were turned into Vitest and React Testing Library tests that run through the UI.
- **Context provided:**
  - The real code of `addItem`, `updateItem` and `removeItem`, plus the `useImmer` state line.
  - UI details: the four top inputs and their placeholders, the ADD, UPDATE and REMOVE buttons, and the exact text each item renders. UPDATE reads the top inputs, and ADD does not clear them.
  - An instruction to mock `window.alert` with `vi.spyOn` and to mock `Date.now` when a test adds more than one item, so ids stay unique.
  - The 17 accepted cases that can be reached through the UI: A1-A8, U1-U3, U6-U8 and R1-R3. One test per case ID, and no extra tests.
  - U4, U5 and R4-R7 were excluded in the prompt because they can only be decided by reading the code.
- **Complete prompt:**

```text
You are a test automation engineer. Write one Vitest test file, src/ShoppingListWithImmer.test.jsx, for a React 19 shopping list component. Use Vitest, React Testing Library (@testing-library/react), @testing-library/user-event and @testing-library/jest-dom, with the jsdom environment. Import the component with: import ShoppingListWithImmer from './ShoppingListWithImmer'; (default export). Return only the complete test file, then a short list of any assumptions.

COMPONENT UNDER TEST (verbatim code):

const [shoppingList, updateShoppingList] = useImmer([]);

const addItem = (name, quantity, category, notes) => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);

    if (!trimmedName) {
        alert("Please enter an item name.");
        return;
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
        alert("Please enter a valid positive quantity.");
        return;
    }

    updateShoppingList(draft => {
        draft.push({
            id: Date.now(),
            name: trimmedName,
            quantity: parsedQuantity,
            details: {
                category: category,
                notes: notes
            }
        });
    });
};

const updateItem = (id, name, quantity, category, notes) => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);

    if (!trimmedName) {
        alert("Please enter an item name.");
        return;
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
        alert("Please enter a valid positive quantity.");
        return;
    }

    updateShoppingList(draft => {
        const matchedItem = draft.find(item => item.id === id);

        if (!matchedItem) {
            return;
        }

        matchedItem.name = trimmedName;
        matchedItem.quantity = parsedQuantity;
        matchedItem.details.category = category;
        matchedItem.details.notes = notes;
    });
};

const removeItem = (id) => {
    updateShoppingList(draft => {
        const filterShoppingList = draft.filter(item => item.id !== id);
        return filterShoppingList;
    });
};

UI DETAILS (the functions are not exported, so test only through the UI):
- Four text inputs at the top with placeholders "Item Name", "Quantity", "Category", "Notes" (all type="text", so quantity is always a string). Use screen.getByPlaceholderText.
- One "ADD" button at the top calls addItem with the top input values.
- Each item renders: <h2>Item Name: {name}</h2>, <p>Quantity: {quantity}</p>, <p>Category: {category}</p>, <p>Notes: {notes}</p>, plus an "UPDATE" button and a "REMOVE" button.
- UPDATE does NOT use per-item inputs. It sends the current values of the four TOP inputs plus that item's id. To update an item, first clear and retype the top inputs, then click that item's UPDATE button.
- ADD does not clear the top inputs. Call user.clear() on each input before typing the next values.
- Use getAllByRole("button", { name: "UPDATE" }) and the same for "REMOVE", and pick the item by index.

TEST SETUP:
- Use userEvent.setup() and render a fresh <ShoppingListWithImmer /> in each test.
- In beforeEach, mock the alert with: const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {}); In afterEach, call vi.restoreAllMocks().
- ids come from Date.now(). Whenever a test adds two or more items, mock Date.now with vi.spyOn(Date, "now") using mockReturnValueOnce(1000).mockReturnValueOnce(2000) (and so on) so ids are unique.
- Assert alert text exactly: "Please enter an item name." or "Please enter a valid positive quantity.". When validation fails, assert that no item appears (queryByText(/Item Name:/) is null) or that the existing item is unchanged.
- Assert displayed text with the exact strings "Item Name: Milk", "Quantity: 2", "Category: Dairy", "Notes: 2%".
- Put the case ID at the start of every test name, for example it("A1: adds a normal item with all fields", ...). Use describe blocks "addItem", "updateItem" and "removeItem". Write exactly one test per case ID below (17 tests), with no extra tests.

CASES TO IMPLEMENT (all reachable through the UI):

addItem:
- A1: ADD with name "Milk", quantity "2", category "Dairy", notes "2%". Expect Item Name: Milk, Quantity: 2, Category: Dairy, Notes: 2%. No alert.
- A2: ADD with name "Eggs", quantity "12", category and notes left empty. Expect the item is added with "Category: " and "Notes: " blank. No alert.
- A3: ADD with name "  Milk  " (leading and trailing spaces), quantity "1.5". Expect "Item Name: Milk" (trimmed) and "Quantity: 1.5".
- A4: ADD with name "Milk", quantity "0.0001". Expect the item is added and "Quantity: 0.0001" is shown.
- A5: ADD "Milk" quantity "1" twice, with Date.now mocked to give different ids. Expect two separate items (two ADD results, two REMOVE buttons, and getAllByText("Item Name: Milk") has length 2).
- A6: ADD with name "   " (spaces only), quantity "1". Expect the alert "Please enter an item name." and no item.
- A7: ADD with name "Milk", quantity "0". Expect the alert "Please enter a valid positive quantity." and no item.
- A8: ADD with name "Milk", quantity "abc". Expect the same quantity alert and no item.

updateItem (add the item(s) first, then change the TOP inputs, then click UPDATE):
- U1: Add "Milk"/"2"/"Dairy"/"2%". Clear the top inputs and type "Bread", "3", "Bakery", "wheat". Click UPDATE. Expect Bread / 3 / Bakery / wheat shown and "Item Name: Milk" gone. No alert.
- U2: Add two items (mock Date.now for two ids). Update only the second. Expect the second changed and the first untouched.
- U3: Add an item, then UPDATE with top name "  Bread  " and quantity "2". Expect "Item Name: Bread" shown (trimmed) and, to confirm exact storage, expect the h2 textContent to equal "Item Name: Bread".
- U6: Add an item, then UPDATE with top name "" and quantity "1". Expect the alert "Please enter an item name." and the item unchanged.
- U7: Add an item, then UPDATE with name "Bread" and quantity "-1". Expect the quantity alert and the item unchanged.
- U8: Add an item, then UPDATE with name "Bread" and quantity "" (empty). Expect the quantity alert and the item unchanged.

removeItem:
- R1: Add three items (mock Date.now for three ids). Click REMOVE on the second. Expect the other two remain, in the original order.
- R2: Add two items. Remove the first. Expect only the second remains.
- R3: Add one item and remove it. Expect no items and no REMOVE buttons are left, and nothing crashes.

EXCLUDED (do NOT write tests for these, they cannot be triggered from the UI): U4, U5 (missing id, empty list for updateItem) and R4, R5, R6, R7 (empty list, string id, missing id, undefined id for removeItem).

STYLE RULES: Keep the file concise and readable. Use small helper functions (for example fillForm(user, name, quantity, category, notes) and addItem(user, ...)) to avoid repeating code. Do not invent behavior that is not in the code above. Do not add snapshot tests. Use await with every user-event call.
```

- **How I used the response:**
  - I saved Claude's output unmodified as `src/ShoppingListWithImmer.ai.test.jsx` (committed on `white-box-branch`). Note: the prompt asked for the file name `src/ShoppingListWithImmer.test.jsx`.
  - I ran it with Vitest. The 17 AI-written tests plus my 4 original white-box tests gave 21 passing tests.
  - Mutation check: in `addItem` I changed `parsedQuantity <= 0` to `parsedQuantity < 0`. Only test A7 failed (alert called 0 times), which shows the suite catches a boundary bug. I then restored the code and all 21 tests passed again.
  - Evidence: ![Mutation check: A7 fails](images/ai-use-2-mutation-fail.png)
    *Figure: with `<= 0` changed to `< 0`, only A7 fails ("alert called 0 times").*
  - ![All 21 tests pass](images/ai-use-2-all-pass.png)
    *Figure: after restoring the code, all 21 tests pass (17 AI-generated and 4 original).*
- **Accepted / revised / rejected:**
  - **Accepted:** all 17 tests exactly as generated. I reviewed the generated code and found no issues, so I copied it without changes.
  - **Revised:** none. I did not edit the AI-generated file.
  - **Rejected:** nothing was generated and then rejected. Before running the prompt, I excluded 7 cases (U4, U5, R4-R7) because they cannot be reached through the UI. Those cases were verified by code reading in AI Use 1.
  - The tests were checked by running them and by the mutation check above, not only by reading them.

## AI Use 3: <short title>
(same five items)
