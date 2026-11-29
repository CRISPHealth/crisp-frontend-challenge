import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import NavBar from "./NavBar";

const PAGES = [
  { label: "To-do", href: "#/", path: "/" },
  { label: "Metrics", href: "#/metrics", path: "/metrics" },
];

const renderNavBar = (current = "/") => render(<NavBar current={current} />);

describe("NavBar", () => {
  describe("structure", () => {
    it("renders a main navigation landmark", () => {
      renderNavBar();
      expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    });

    it("lists a link for every page", () => {
      renderNavBar();
      const list = screen.getByRole("list");
      expect(within(list).getAllByRole("link")).toHaveLength(PAGES.length);
    });

    it("shows the page links in order", () => {
      renderNavBar();
      const list = screen.getByRole("list");
      const labels = within(list)
        .getAllByRole("link")
        .map((link) => link.textContent);

      expect(labels).toEqual(["To-do", "Metrics"]);
    });
  });

  describe("links", () => {
    it.each(PAGES)("links $label to $href", ({ label, href }) => {
      renderNavBar();
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    });
  });

  describe("current page", () => {
    it.each(PAGES)("marks $label as the current page", ({ label, path }) => {
      renderNavBar(path);
      expect(screen.getByRole("link", { name: label })).toHaveAttribute(
        "aria-current",
        "page"
      );
    });

    it.each(PAGES)("marks only $label when it is current", ({ label, path }) => {
      renderNavBar(path);
      const list = screen.getByRole("list");
      const marked = within(list)
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page");

      expect(marked).toHaveLength(1);
      expect(marked[0]).toHaveTextContent(label);
    });

    it("does not mark the brand link as the current page", () => {
      renderNavBar("/");
      expect(screen.getByRole("link", { name: "Tasks" })).not.toHaveAttribute(
        "aria-current"
      );
    });

    it("marks nothing when the current path matches no link", () => {
      renderNavBar("/somewhere-else");
      const list = screen.getByRole("list");

      within(list)
        .getAllByRole("link")
        .forEach((link) => {
          expect(link).not.toHaveAttribute("aria-current");
        });
    });

    it("moves the mark when the current page changes", () => {
      const { rerender } = renderNavBar("/");
      expect(screen.getByRole("link", { name: "To-do" })).toHaveAttribute(
        "aria-current",
        "page"
      );

      rerender(<NavBar current="/metrics" />);

      expect(screen.getByRole("link", { name: "To-do" })).not.toHaveAttribute(
        "aria-current"
      );
      expect(screen.getByRole("link", { name: "Metrics" })).toHaveAttribute(
        "aria-current",
        "page"
      );
    });
  });
});
