import { describe, it, expect } from "vitest";
import { formatDueDate, isOverdue, toDateString, todayString } from "./dueDate";

describe("toDateString", () => {
  it("formats a local date as YYYY-MM-DD with zero padding", () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toDateString(new Date(2026, 11, 25))).toBe("2026-12-25");
  });
});

describe("isOverdue", () => {
  const today = "2026-06-15";

  it("is true for an open item due before today", () => {
    expect(isOverdue({ done: false, dueDate: "2026-06-14" }, today)).toBe(true);
  });

  it("is false on the due date itself", () => {
    expect(isOverdue({ done: false, dueDate: "2026-06-15" }, today)).toBe(false);
  });

  it("is false for a future due date", () => {
    expect(isOverdue({ done: false, dueDate: "2026-06-16" }, today)).toBe(false);
  });

  it("is false for a completed item", () => {
    expect(isOverdue({ done: true, dueDate: "2020-01-01" }, today)).toBe(false);
  });

  it("is false when there is no due date", () => {
    expect(isOverdue({ done: false, dueDate: null }, today)).toBe(false);
    expect(isOverdue({ done: false }, today)).toBe(false);
  });

  it("compares across month and year boundaries", () => {
    expect(isOverdue({ done: false, dueDate: "2025-12-31" }, "2026-01-01")).toBe(true);
    expect(isOverdue({ done: false, dueDate: "2026-02-28" }, "2026-03-01")).toBe(true);
  });

  it("uses today's date by default", () => {
    expect(isOverdue({ done: false, dueDate: "2000-01-01" })).toBe(true);
    expect(isOverdue({ done: false, dueDate: "2999-12-31" })).toBe(false);
    expect(isOverdue({ done: false, dueDate: todayString() })).toBe(false);
  });
});

describe("formatDueDate", () => {
  it("omits the year for the current year", () => {
    const year = new Date().getFullYear();
    expect(formatDueDate(`${year}-03-05`, "en-US")).toBe("Mar 5");
  });

  it("includes the year for other years", () => {
    expect(formatDueDate("2999-12-31", "en-US")).toBe("Dec 31, 2999");
  });
});
