import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import todosReducer from "./todosSlice";
import TodoPage from "./TodoPage";
import { toDateString, todayString } from "./dueDate";

const DEFAULT_ITEMS = [
  { id: "1", text: "Write report", done: false },
  { id: "2", text: "Buy milk", done: false },
  { id: "3", text: "Call the bank", done: true },
];

// Each test gets its own store so state never leaks between tests
function renderPage(items = DEFAULT_ITEMS) {
  const store = configureStore({
    reducer: { todos: todosReducer },
    preloadedState: {
      todos: {
        items,
        draft: "",
        draftDueDate: "",
        filter: "all",
        editingId: null,
        editDraft: "",
        editDueDate: "",
        lastDeleted: null,
      },
    },
  });
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <TodoPage />
    </Provider>
  );
  return { store, user };
}

const input = () => screen.getByRole("textbox", { name: "New to-do item" });
const addButton = () => screen.getByRole("button", { name: "Add" });
const checkbox = (text) =>
  screen.getByRole("checkbox", { name: new RegExp(`^Mark "${text}"`) });
const tab = (name) => screen.getByRole("tab", { name });
const itemTexts = () =>
  screen.getAllByRole("listitem").map((li) => li.textContent);

describe("TodoPage", () => {
  describe("rendering", () => {
    it("shows the heading and every item", () => {
      renderPage();
      expect(screen.getByRole("heading", { name: "Today" })).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
      expect(screen.getByText("Write report")).toBeInTheDocument();
      expect(screen.getByText("Buy milk")).toBeInTheDocument();
      expect(screen.getByText("Call the bank")).toBeInTheDocument();
    });

    it("shows how many items are left to do", () => {
      renderPage();
      expect(screen.getByText("2 items left to do.")).toBeInTheDocument();
    });

    it("uses the singular for one remaining item", () => {
      renderPage([
        { id: "1", text: "Write report", done: false },
        { id: "2", text: "Call the bank", done: true },
      ]);
      expect(screen.getByText("1 item left to do.")).toBeInTheDocument();
    });

    it("says all caught up when nothing is left", () => {
      renderPage([{ id: "1", text: "Call the bank", done: true }]);
      expect(screen.getByText("All caught up.")).toBeInTheDocument();
    });

    it("marks completed items as checked", () => {
      renderPage();
      expect(checkbox("Call the bank")).toHaveAttribute("aria-checked", "true");
      expect(checkbox("Buy milk")).toHaveAttribute("aria-checked", "false");
    });
  });

  describe("adding items", () => {
    it("adds an item with the Add button and clears the input", async () => {
      const { user } = renderPage();
      await user.type(input(), "Walk the dog");
      await user.click(addButton());

      expect(screen.getByText("Walk the dog")).toBeInTheDocument();
      expect(input()).toHaveValue("");
      expect(screen.getByText("3 items left to do.")).toBeInTheDocument();
    });

    it("adds an item when Enter is pressed", async () => {
      const { user } = renderPage();
      await user.type(input(), "Walk the dog{Enter}");

      expect(screen.getByText("Walk the dog")).toBeInTheDocument();
      expect(input()).toHaveValue("");
    });

    it("puts the new item at the top of the list", async () => {
      const { user } = renderPage();
      await user.type(input(), "Walk the dog{Enter}");

      expect(itemTexts()[0]).toBe("Walk the dog");
      expect(screen.getAllByRole("listitem")).toHaveLength(4);
    });

    it("trims whitespace around the text", async () => {
      const { store, user } = renderPage();
      await user.type(input(), "   Walk the dog   {Enter}");

      expect(store.getState().todos.items[0].text).toBe("Walk the dog");
    });

    it("ignores empty and whitespace-only input", async () => {
      const { user } = renderPage();
      await user.click(addButton());
      await user.type(input(), "    {Enter}");

      expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });
  });

  describe("completing and deleting", () => {
    it("toggles an item done and updates the count", async () => {
      const { user } = renderPage();
      await user.click(checkbox("Write report"));

      expect(checkbox("Write report")).toHaveAttribute("aria-checked", "true");
      expect(screen.getByText("1 item left to do.")).toBeInTheDocument();
    });

    it("toggles a done item back to not done", async () => {
      const { user } = renderPage();
      await user.click(checkbox("Call the bank"));

      expect(checkbox("Call the bank")).toHaveAttribute("aria-checked", "false");
      expect(screen.getByText("3 items left to do.")).toBeInTheDocument();
    });

    it("deletes an item", async () => {
      const { user } = renderPage();
      await user.click(screen.getByRole("button", { name: 'Delete "Buy milk"' }));

      expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("clears all completed items", async () => {
      const { user } = renderPage();
      await user.click(screen.getByRole("button", { name: "Clear completed" }));

      expect(screen.queryByText("Call the bank")).not.toBeInTheDocument();
      expect(screen.getByText("Write report")).toBeInTheDocument();
      expect(screen.getByText("Buy milk")).toBeInTheDocument();
    });

    it("hides Clear completed when no items are done", () => {
      renderPage([{ id: "1", text: "Write report", done: false }]);
      expect(
        screen.queryByRole("button", { name: "Clear completed" })
      ).not.toBeInTheDocument();
    });
  });

  describe("filtering", () => {
    it("starts on the All filter", () => {
      renderPage();
      expect(tab("All")).toHaveAttribute("aria-selected", "true");
    });

    it("shows only unfinished items on the To do filter", async () => {
      const { user } = renderPage();
      await user.click(tab("To do"));

      expect(tab("To do")).toHaveAttribute("aria-selected", "true");
      expect(itemTexts()).toEqual(["Write report", "Buy milk"]);
    });

    it("shows only finished items on the Done filter", async () => {
      const { user } = renderPage();
      await user.click(tab("Done"));

      expect(itemTexts()).toEqual(["Call the bank"]);
    });

    it("shows every item again after returning to All", async () => {
      const { user } = renderPage();
      await user.click(tab("Done"));
      await user.click(tab("All"));

      expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });

    it("updates the visible list when an item is completed on the To do filter", async () => {
      const { user } = renderPage();
      await user.click(tab("To do"));
      await user.click(checkbox("Write report"));

      expect(itemTexts()).toEqual(["Buy milk"]);
    });
  });

  describe("empty states", () => {
    it("prompts for a first item when the list is empty", () => {
      renderPage([]);
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
      expect(
        screen.getByText("Nothing on your list. Add your first item above.")
      ).toBeInTheDocument();
    });

    it("says nothing is completed on an empty Done filter", async () => {
      const { user } = renderPage([{ id: "1", text: "Write report", done: false }]);
      await user.click(tab("Done"));

      expect(screen.getByText("No completed items yet.")).toBeInTheDocument();
    });

    it("congratulates when the To do filter has nothing left", async () => {
      const { user } = renderPage([{ id: "1", text: "Call the bank", done: true }]);
      await user.click(tab("To do"));

      expect(screen.getByText("Everything is done. Nice work.")).toBeInTheDocument();
    });

    it("shows the empty state after the last item is deleted", async () => {
      const { user } = renderPage([{ id: "1", text: "Write report", done: false }]);
      const list = screen.getByRole("list");
      await user.click(
        within(list).getByRole("button", { name: 'Delete "Write report"' })
      );

      expect(
        screen.getByText("Nothing on your list. Add your first item above.")
      ).toBeInTheDocument();
    });
  });

  describe("renaming items", () => {
    const editButton = (text) =>
      screen.getByRole("button", { name: `Edit "${text}"` });
    const renameInput = (text) =>
      screen.getByRole("textbox", { name: `Rename "${text}"` });

    it("opens a field containing the current name", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));

      expect(renameInput("Buy milk")).toHaveValue("Buy milk");
      expect(screen.getByRole("button", { name: 'Save "Buy milk"' })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: 'Cancel editing "Buy milk"' })
      ).toBeInTheDocument();
    });

    it("renames an item with the Save button", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.clear(renameInput("Buy milk"));
      await user.type(renameInput("Buy milk"), "Buy oat milk");
      await user.click(screen.getByRole("button", { name: 'Save "Buy milk"' }));

      expect(screen.getByText("Buy oat milk")).toBeInTheDocument();
      expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: /^Rename/ })).not.toBeInTheDocument();
    });

    it("renames an item when Enter is pressed", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.clear(renameInput("Buy milk"));
      await user.type(renameInput("Buy milk"), "Buy oat milk{Enter}");

      expect(screen.getByText("Buy oat milk")).toBeInTheDocument();
    });

    it("keeps the item's position and done state when renamed", async () => {
      const { user } = renderPage();
      await user.click(editButton("Call the bank"));
      await user.clear(renameInput("Call the bank"));
      await user.type(renameInput("Call the bank"), "Call the dentist{Enter}");

      expect(itemTexts()).toEqual(["Write report", "Buy milk", "Call the dentist"]);
      expect(checkbox("Call the dentist")).toHaveAttribute("aria-checked", "true");
    });

    it("trims whitespace around the new name", async () => {
      const { store, user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.clear(renameInput("Buy milk"));
      await user.type(renameInput("Buy milk"), "   Buy oat milk   {Enter}");

      expect(store.getState().todos.items[1].text).toBe("Buy oat milk");
    });

    it("cancels with Escape and keeps the old name", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.clear(renameInput("Buy milk"));
      await user.type(renameInput("Buy milk"), "Something else{Escape}");

      expect(screen.getByText("Buy milk")).toBeInTheDocument();
      expect(screen.queryByText("Something else")).not.toBeInTheDocument();
    });

    it("cancels with the Cancel button and keeps the old name", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.type(renameInput("Buy milk"), " extra");
      await user.click(screen.getByRole("button", { name: 'Cancel editing "Buy milk"' }));

      expect(screen.getByText("Buy milk")).toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: /^Rename/ })).not.toBeInTheDocument();
    });

    it("does not save an empty name and stays in edit mode", async () => {
      const { store, user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.clear(renameInput("Buy milk"));
      await user.type(renameInput("Buy milk"), "   {Enter}");

      expect(store.getState().todos.items[1].text).toBe("Buy milk");
      expect(screen.getByRole("textbox", { name: 'Rename "Buy milk"' })).toBeInTheDocument();
    });

    it("edits only one item at a time", async () => {
      const { user } = renderPage();
      await user.click(editButton("Buy milk"));
      await user.click(editButton("Write report"));

      expect(screen.getAllByRole("textbox", { name: /^Rename/ })).toHaveLength(1);
      expect(renameInput("Write report")).toBeInTheDocument();
    });
  });

  describe("due dates", () => {
    const PAST = "2000-01-01";
    const FUTURE = "2999-12-31";

    const withDates = [
      { id: "1", text: "Late task", done: false, dueDate: PAST },
      { id: "2", text: "Future task", done: false, dueDate: FUTURE },
      { id: "3", text: "Late but done", done: true, dueDate: PAST },
      { id: "4", text: "No date", done: false, dueDate: null },
    ];

    const itemFor = (text) => screen.getByText(text).closest("li");
    const overdueMark = (text) =>
      within(itemFor(text)).queryByRole("img", { name: "Overdue" });
    const editButton = (text) =>
      screen.getByRole("button", { name: `Edit "${text}"` });
    const editDate = (text) => screen.getByLabelText(`Due date for "${text}"`);
    const save = (text) => screen.getByRole("button", { name: `Save "${text}"` });

    it("shows the due date on items that have one", () => {
      renderPage(withDates);
      expect(within(itemFor("Late task")).getByText(/^Due.*2000/)).toBeInTheDocument();
      expect(within(itemFor("Future task")).getByText(/^Due.*2999/)).toBeInTheDocument();
      expect(within(itemFor("No date")).queryByText(/^Due/)).not.toBeInTheDocument();
    });

    it("shows a red exclamation mark on an open item past its due date", () => {
      renderPage(withDates);
      expect(overdueMark("Late task")).toBeInTheDocument();
      expect(overdueMark("Late task")).toHaveTextContent("!");
    });

    it("does not show the mark for an item due in the future", () => {
      renderPage(withDates);
      expect(overdueMark("Future task")).not.toBeInTheDocument();
    });

    it("does not show the mark for a completed item", () => {
      renderPage(withDates);
      expect(overdueMark("Late but done")).not.toBeInTheDocument();
    });

    it("does not show the mark for an item with no due date", () => {
      renderPage(withDates);
      expect(overdueMark("No date")).not.toBeInTheDocument();
    });

    it("does not show the mark on the due date itself", () => {
      renderPage([{ id: "1", text: "Submit taxes", done: false, dueDate: todayString() }]);
      expect(within(itemFor("Submit taxes")).getByText(/^Due/)).toBeInTheDocument();
      expect(overdueMark("Submit taxes")).not.toBeInTheDocument();
    });

    it("shows the mark for an item that was due yesterday", () => {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      renderPage([{ id: "1", text: "Renew passport", done: false, dueDate: toDateString(d) }]);
      expect(overdueMark("Renew passport")).toBeInTheDocument();
    });

    it("removes the mark when the item is completed and restores it when reopened", async () => {
      const { user } = renderPage(withDates);

      await user.click(checkbox("Late task"));
      expect(overdueMark("Late task")).not.toBeInTheDocument();

      await user.click(checkbox("Late task"));
      expect(overdueMark("Late task")).toBeInTheDocument();
    });

    it("adds an item with a due date and clears the date field", async () => {
      const { user } = renderPage([]);
      await user.type(input(), "Pay rent");
      fireEvent.change(screen.getByLabelText("Due date"), { target: { value: FUTURE } });
      await user.click(addButton());

      expect(within(itemFor("Pay rent")).getByText(/^Due.*2999/)).toBeInTheDocument();
      expect(screen.getByLabelText("Due date")).toHaveValue("");
    });

    it("marks a new item overdue when its due date is in the past", async () => {
      const { user } = renderPage([]);
      await user.type(input(), "Pay rent");
      fireEvent.change(screen.getByLabelText("Due date"), { target: { value: PAST } });
      await user.click(addButton());

      expect(overdueMark("Pay rent")).toBeInTheDocument();
    });

    it("adds items without a due date by default", async () => {
      const { user } = renderPage([]);
      await user.type(input(), "Pay rent{Enter}");

      expect(within(itemFor("Pay rent")).queryByText(/^Due/)).not.toBeInTheDocument();
    });

    it("adds an item when Enter is pressed in the due date field", async () => {
      const { user } = renderPage([]);
      await user.type(input(), "Pay rent");
      fireEvent.change(screen.getByLabelText("Due date"), { target: { value: FUTURE } });
      await user.type(screen.getByLabelText("Due date"), "{Enter}");

      expect(within(itemFor("Pay rent")).getByText(/^Due.*2999/)).toBeInTheDocument();
    });

    it("saves when Enter is pressed in the edit date field", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("No date"));
      fireEvent.change(editDate("No date"), { target: { value: FUTURE } });
      await user.type(editDate("No date"), "{Enter}");

      expect(within(itemFor("No date")).getByText(/^Due.*2999/)).toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: /^Rename/ })).not.toBeInTheDocument();
    });

    it("cancels when Escape is pressed in the edit date field", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));
      fireEvent.change(editDate("Future task"), { target: { value: PAST } });
      await user.type(editDate("Future task"), "{Escape}");

      expect(within(itemFor("Future task")).getByText(/^Due.*2999/)).toBeInTheDocument();
      expect(overdueMark("Future task")).not.toBeInTheDocument();
    });

    it("saves a new name and a new due date together", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("No date"));
      await user.clear(screen.getByRole("textbox", { name: 'Rename "No date"' }));
      await user.type(screen.getByRole("textbox", { name: 'Rename "No date"' }), "Renamed task");
      fireEvent.change(editDate("No date"), { target: { value: FUTURE } });
      await user.click(save("No date"));

      expect(within(itemFor("Renamed task")).getByText(/^Due.*2999/)).toBeInTheDocument();
    });

    it("shows the current due date in the edit field", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));

      expect(editDate("Future task")).toHaveValue(FUTURE);
    });

    it("changes a due date while editing", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));
      fireEvent.change(editDate("Future task"), { target: { value: "2998-06-01" } });
      await user.click(save("Future task"));

      expect(within(itemFor("Future task")).getByText(/^Due.*2998/)).toBeInTheDocument();
    });

    it("adds a due date to an item that had none", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("No date"));
      fireEvent.change(editDate("No date"), { target: { value: FUTURE } });
      await user.click(save("No date"));

      expect(within(itemFor("No date")).getByText(/^Due.*2999/)).toBeInTheDocument();
    });

    it("removes a due date when the field is cleared", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));
      fireEvent.change(editDate("Future task"), { target: { value: "" } });
      await user.click(save("Future task"));

      expect(within(itemFor("Future task")).queryByText(/^Due/)).not.toBeInTheDocument();
    });

    it("marks an item overdue after its due date is moved into the past", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));
      fireEvent.change(editDate("Future task"), { target: { value: PAST } });
      await user.click(save("Future task"));

      expect(overdueMark("Future task")).toBeInTheDocument();
    });

    it("keeps the old due date when editing is cancelled", async () => {
      const { user } = renderPage(withDates);
      await user.click(editButton("Future task"));
      fireEvent.change(editDate("Future task"), { target: { value: PAST } });
      await user.click(screen.getByRole("button", { name: 'Cancel editing "Future task"' }));

      expect(within(itemFor("Future task")).getByText(/^Due.*2999/)).toBeInTheDocument();
      expect(overdueMark("Future task")).not.toBeInTheDocument();
    });
  });

  describe("undoing a delete", () => {
    const del = (text) => screen.getByRole("button", { name: `Delete "${text}"` });
    const undo = () => screen.getByRole("button", { name: "Undo" });
    const notice = () => screen.queryByRole("status");

    it("shows nothing before anything is deleted", () => {
      renderPage();
      expect(notice()).not.toBeInTheDocument();
    });

    it("shows a message with an Undo button after a delete", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));

      expect(notice()).toHaveTextContent('Deleted "Buy milk"');
      expect(undo()).toBeInTheDocument();
    });

    it("puts the item back in its original position", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));
      expect(itemTexts()).toEqual(["Write report", "Call the bank"]);

      await user.click(undo());
      expect(itemTexts()).toEqual(["Write report", "Buy milk", "Call the bank"]);
      expect(notice()).not.toBeInTheDocument();
    });

    it("restores the first and last items to their places", async () => {
      const { user } = renderPage();

      await user.click(del("Write report"));
      await user.click(undo());
      expect(itemTexts()[0]).toBe("Write report");

      await user.click(del("Call the bank"));
      await user.click(undo());
      expect(itemTexts()[2]).toBe("Call the bank");
    });

    it("restores the done state and due date", async () => {
      const { user } = renderPage([
        { id: "1", text: "Write report", done: false, dueDate: null },
        { id: "2", text: "Call the bank", done: true, dueDate: "2999-12-31" },
      ]);
      await user.click(del("Call the bank"));
      await user.click(undo());

      expect(checkbox("Call the bank")).toHaveAttribute("aria-checked", "true");
      expect(screen.getByText(/^Due.*2999/)).toBeInTheDocument();
    });

    it("restores the item when it was the only one on the list", async () => {
      const { user } = renderPage([{ id: "1", text: "Write report", done: false }]);
      await user.click(del("Write report"));
      expect(
        screen.getByText("Nothing on your list. Add your first item above.")
      ).toBeInTheDocument();

      await user.click(undo());
      expect(itemTexts()).toEqual(["Write report"]);
    });

    it("restores an item while a filter is active", async () => {
      const { user } = renderPage();
      await user.click(tab("Done"));
      await user.click(del("Call the bank"));
      await user.click(undo());

      expect(itemTexts()).toEqual(["Call the bank"]);
    });

    it("can only undo the most recent delete", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));
      await user.click(del("Write report"));
      expect(notice()).toHaveTextContent('Deleted "Write report"');

      await user.click(undo());
      expect(screen.getByText("Write report")).toBeInTheDocument();
      expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
      expect(notice()).not.toBeInTheDocument();
    });

    it("keeps the item being edited open when another item is deleted", async () => {
      const { user } = renderPage();
      await user.click(screen.getByRole("button", { name: 'Edit "Buy milk"' }));
      await user.click(del("Write report"));

      expect(screen.getByRole("textbox", { name: 'Rename "Buy milk"' })).toBeInTheDocument();
      expect(notice()).toHaveTextContent('Deleted "Write report"');
    });

    it("keeps the undo available after an item is added", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));
      await user.type(input(), "Walk the dog{Enter}");
      await user.click(undo());

      expect(screen.getByText("Buy milk")).toBeInTheDocument();
      expect(screen.getByText("Walk the dog")).toBeInTheDocument();
    });

    it("does not offer an undo for Clear completed", async () => {
      const { user } = renderPage();
      await user.click(screen.getByRole("button", { name: "Clear completed" }));

      expect(notice()).not.toBeInTheDocument();
    });

    it("hides the message without restoring when dismissed", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));
      await user.click(screen.getByRole("button", { name: "Dismiss" }));

      expect(notice()).not.toBeInTheDocument();
      expect(screen.queryByText("Buy milk")).not.toBeInTheDocument();
    });

    it("updates the items-left count when an item is restored", async () => {
      const { user } = renderPage();
      await user.click(del("Buy milk"));
      expect(screen.getByText("1 item left to do.")).toBeInTheDocument();

      await user.click(undo());
      expect(screen.getByText("2 items left to do.")).toBeInTheDocument();
    });
  });
});
