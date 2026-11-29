import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import todosReducer from "./todosSlice";
import MetricsPage from "./MetricsPage";
import { formatDuration } from "./formatDuration";

const MIN = 60 * 1000;

function renderPage(items) {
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
  render(
    <Provider store={store}>
      <MetricsPage />
    </Provider>
  );
}

const stat = (label) => screen.getByText(label).closest("div");

describe("MetricsPage", () => {
  const items = [
    { id: "1", text: "A", done: true, createdAt: 0, completedAt: 20 * MIN },
    { id: "2", text: "B", done: true, createdAt: 0, completedAt: 40 * MIN },
    { id: "3", text: "C", done: false, createdAt: 0, completedAt: null },
    { id: "4", text: "D", done: false, createdAt: 0, completedAt: null },
    { id: "5", text: "E", done: false, createdAt: 0, completedAt: null },
  ];

  it("shows the heading", () => {
    renderPage(items);
    expect(screen.getByRole("heading", { name: "Metrics" })).toBeInTheDocument();
  });

  it("shows the number of completed items", () => {
    renderPage(items);
    expect(within(stat("Completed")).getByText("2")).toBeInTheDocument();
  });

  it("shows the number of open items", () => {
    renderPage(items);
    expect(within(stat("Open")).getByText("3")).toBeInTheDocument();
  });

  it("shows the average time to complete", () => {
    renderPage(items);
    expect(within(stat("Average time to complete")).getByText("30m")).toBeInTheDocument();
    expect(screen.queryByText(/Complete an item/)).not.toBeInTheDocument();
  });

  it("shows a dash and a hint when nothing is completed", () => {
    renderPage([{ id: "1", text: "A", done: false, createdAt: 0, completedAt: null }]);

    expect(within(stat("Completed")).getByText("0")).toBeInTheDocument();
    expect(within(stat("Open")).getByText("1")).toBeInTheDocument();
    expect(within(stat("Average time to complete")).getByText("—")).toBeInTheDocument();
    expect(screen.getByText(/Complete an item/)).toBeInTheDocument();
  });

  it("shows zeros for an empty list", () => {
    renderPage([]);
    expect(within(stat("Completed")).getByText("0")).toBeInTheDocument();
    expect(within(stat("Open")).getByText("0")).toBeInTheDocument();
  });
});

describe("formatDuration", () => {
  it("returns a dash when there is no value", () => {
    expect(formatDuration(null)).toBe("—");
    expect(formatDuration(undefined)).toBe("—");
  });

  it("handles under a minute", () => {
    expect(formatDuration(29 * 1000)).toBe("<1m");
  });

  it("formats minutes", () => {
    expect(formatDuration(30 * MIN)).toBe("30m");
    expect(formatDuration(37.5 * MIN)).toBe("38m");
  });

  it("formats hours and minutes", () => {
    expect(formatDuration(61 * MIN)).toBe("1h 1m");
    expect(formatDuration(60 * MIN)).toBe("1h 0m");
  });

  it("formats days and hours", () => {
    expect(formatDuration(25 * 60 * MIN)).toBe("1d 1h");
  });
});
