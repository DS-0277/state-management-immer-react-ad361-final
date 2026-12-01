import { render, screen, fireEvent } from '@testing-library/react'
import ShoppingListWithImmer from './ShoppingListWithImmer'

// Give each new item a different id (the app uses Date.now())
let id = 1000
vi.spyOn(Date, 'now').mockImplementation(() => id++)

// Types into the 4 boxes (does not click anything)
function typeInForm(name, quantity, category, notes) {
  fireEvent.change(screen.getByPlaceholderText('Item Name'), { target: { value: name } })
  fireEvent.change(screen.getByPlaceholderText('Quantity'), { target: { value: quantity } })
  fireEvent.change(screen.getByPlaceholderText('Category'), { target: { value: category } })
  fireEvent.change(screen.getByPlaceholderText('Notes'), { target: { value: notes } })
}

// Types into 4 boxes, then clicks ADD
function addItem(name, quantity, category, notes) {
    typeInForm(name, quantity, category, notes)
    fireEvent.click(screen.getByText('ADD'))
}

// Statement test: addItem [1st automated test case]
test('adds an item', () => {
  render(<ShoppingListWithImmer />)
  addItem('Milk', '2', 'Dairy', 'Low fat')
  expect(screen.getByText('Item Name: Milk')).toBeInTheDocument()
  expect(screen.getByText('Quantity: 2')).toBeInTheDocument()
})

// Statement test: updateItem (find locates the item) [2nd automated test case]
test('updates an item', () => {
  render(<ShoppingListWithImmer />)
  addItem('Milk', '2', 'Dairy', 'Low fat')
  typeInForm('Bread', '1', 'Bakery', 'Whole wheat')
  fireEvent.click(screen.getByText('UPDATE'))
  expect(screen.getByText('Item Name: Bread')).toBeInTheDocument()
  expect(screen.queryByText('Item Name: Milk')).not.toBeInTheDocument()
})

// Branch test: removeItem (filter drops one item and keeps the other) [3rd automated test case]
test('removes only the chosen item', () => {
  render(<ShoppingListWithImmer />)
  addItem('Milk', '2', 'Dairy', 'a')
  addItem('Eggs', '12', 'Dairy', 'b')
  fireEvent.click(screen.getAllByText('REMOVE')[0])
  expect(screen.queryByText('Item Name: Milk')).not.toBeInTheDocument()
  expect(screen.getByText('Item Name: Eggs')).toBeInTheDocument()
})

// Loop test: the list is drawn with 0, 1 and 3 items [4th automated test case]
test('shows 0, 1 and 3 items', () => {
  render(<ShoppingListWithImmer />)
  expect(screen.queryAllByText('REMOVE')).toHaveLength(0)
  addItem('Milk', '1', 'Dairy', 'a')
  expect(screen.getAllByText('REMOVE')).toHaveLength(1)
  addItem('Eggs', '2', 'Dairy', 'b')
  addItem('Rice', '3', 'Dry', 'c')
  expect(screen.getAllByText('REMOVE')).toHaveLength(3)
})