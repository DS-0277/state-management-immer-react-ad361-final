import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import ShoppingListWithImmer from "./ShoppingListWithImmer";

const NAME_ALERT = "Please enter an item name.";
const QUANTITY_ALERT = "Please enter a valid positive quantity.";

let user;
let alertSpy;

beforeEach(() => {
  alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
  user = userEvent.setup();
  render(<ShoppingListWithImmer />);
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------- helpers ----------

// Clears the four top inputs, then types the given values (empty = left blank).
async function fillForm(name = "", quantity = "", category = "", notes = "") {
  const fields = [
    ["Item Name", name],
    ["Quantity", quantity],
    ["Category", category],
    ["Notes", notes],
  ];
  for (const [placeholder, value] of fields) {
    const input = screen.getByPlaceholderText(placeholder);
    await user.clear(input);
    if (value) await user.type(input, value);
  }
}

async function addItem(...values) {
  await fillForm(...values);
  await user.click(screen.getByRole("button", { name: "ADD" }));
}

// Fills the top inputs, then clicks UPDATE on the item at `index`.
async function updateItem(index, ...values) {
  await fillForm(...values);
  await user.click(screen.getAllByRole("button", { name: "UPDATE" })[index]);
}

async function removeItem(index) {
  await user.click(screen.getAllByRole("button", { name: "REMOVE" })[index]);
}

// Gives each added item a unique id: mockDateNow(1000, 2000, ...)
function mockDateNow(...ids) {
  const spy = vi.spyOn(Date, "now");
  ids.forEach((id) => spy.mockReturnValueOnce(id));
}

const itemNames = () =>
  screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

function expectItem(name, quantity, category, notes) {
  expect(screen.getByText(`Item Name: ${name}`)).toBeInTheDocument();
  expect(screen.getByText(`Quantity: ${quantity}`)).toBeInTheDocument();
  expect(screen.getByText(`Category: ${category}`)).toBeInTheDocument();
  expect(screen.getByText(`Notes: ${notes}`)).toBeInTheDocument();
}

const expectNoItems = () =>
  expect(screen.queryByText(/Item Name:/)).toBeNull();

// ---------- tests ----------

describe("addItem", () => {
  it("A1: adds a normal item with all fields", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    expectItem("Milk", "2", "Dairy", "2%");
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it("A2: adds an item with empty category and notes", async () => {
    await addItem("Eggs", "12");

    expect(screen.getByText("Item Name: Eggs")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 12")).toBeInTheDocument();
    expect(screen.getByText("Category:").textContent).toBe("Category: ");
    expect(screen.getByText("Notes:").textContent).toBe("Notes: ");
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it("A3: trims the name and accepts a decimal quantity", async () => {
    await addItem("  Milk  ", "1.5");

    expect(screen.getByText("Item Name: Milk")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 1.5")).toBeInTheDocument();
  });

  it("A4: accepts a very small positive quantity", async () => {
    await addItem("Milk", "0.0001");

    expect(screen.getByText("Item Name: Milk")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 0.0001")).toBeInTheDocument();
  });

  it("A5: adds two separate items with the same name", async () => {
    mockDateNow(1000, 2000);

    await addItem("Milk", "1");
    await addItem("Milk", "1");

    expect(screen.getAllByRole("button", { name: "REMOVE" })).toHaveLength(2);
    expect(screen.getAllByText("Item Name: Milk")).toHaveLength(2);
  });

  it("A6: rejects a name made only of spaces", async () => {
    await addItem("   ", "1");

    expect(alertSpy).toHaveBeenCalledWith(NAME_ALERT);
    expectNoItems();
  });

  it("A7: rejects a quantity of zero", async () => {
    await addItem("Milk", "0");

    expect(alertSpy).toHaveBeenCalledWith(QUANTITY_ALERT);
    expectNoItems();
  });

  it("A8: rejects a non-numeric quantity", async () => {
    await addItem("Milk", "abc");

    expect(alertSpy).toHaveBeenCalledWith(QUANTITY_ALERT);
    expectNoItems();
  });
});

describe("updateItem", () => {
  it("U1: updates all fields of an item", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    await updateItem(0, "Bread", "3", "Bakery", "wheat");

    expectItem("Bread", "3", "Bakery", "wheat");
    expect(screen.queryByText("Item Name: Milk")).toBeNull();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it("U2: updates only the selected item", async () => {
    mockDateNow(1000, 2000);
    await addItem("Milk", "2", "Dairy", "2%");
    await addItem("Eggs", "12", "Produce", "large");

    await updateItem(1, "Bread", "3", "Bakery", "wheat");

    expect(itemNames()).toEqual(["Item Name: Milk", "Item Name: Bread"]);
    expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
    expect(screen.getByText("Category: Dairy")).toBeInTheDocument();
    expect(screen.getByText("Notes: 2%")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 3")).toBeInTheDocument();
    expect(screen.getByText("Category: Bakery")).toBeInTheDocument();
    expect(screen.getByText("Notes: wheat")).toBeInTheDocument();
    expect(screen.queryByText("Item Name: Eggs")).toBeNull();
  });

  it("U3: trims the name when updating", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    await updateItem(0, "  Bread  ", "2");

    expect(screen.getByText("Item Name: Bread")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Item Name: Bread"
    );
  });

  it("U6: rejects an empty name and leaves the item unchanged", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    await updateItem(0, "", "1");

    expect(alertSpy).toHaveBeenCalledWith(NAME_ALERT);
    expectItem("Milk", "2", "Dairy", "2%");
  });

  it("U7: rejects a negative quantity and leaves the item unchanged", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    await updateItem(0, "Bread", "-1");

    expect(alertSpy).toHaveBeenCalledWith(QUANTITY_ALERT);
    expectItem("Milk", "2", "Dairy", "2%");
  });

  it("U8: rejects an empty quantity and leaves the item unchanged", async () => {
    await addItem("Milk", "2", "Dairy", "2%");

    await updateItem(0, "Bread", "");

    expect(alertSpy).toHaveBeenCalledWith(QUANTITY_ALERT);
    expectItem("Milk", "2", "Dairy", "2%");
  });
});

describe("removeItem", () => {
  it("R1: removes the middle item and keeps the order of the others", async () => {
    mockDateNow(1000, 2000, 3000);
    await addItem("Milk", "1");
    await addItem("Eggs", "2");
    await addItem("Bread", "3");

    await removeItem(1);

    expect(itemNames()).toEqual(["Item Name: Milk", "Item Name: Bread"]);
  });

  it("R2: removes the first item and keeps the second", async () => {
    mockDateNow(1000, 2000);
    await addItem("Milk", "1");
    await addItem("Eggs", "2");

    await removeItem(0);

    expect(itemNames()).toEqual(["Item Name: Eggs"]);
  });

  it("R3: removes the only item and leaves an empty list", async () => {
    await addItem("Milk", "1");

    await removeItem(0);

    expectNoItems();
    expect(screen.queryAllByRole("button", { name: "REMOVE" })).toHaveLength(0);
  });
});