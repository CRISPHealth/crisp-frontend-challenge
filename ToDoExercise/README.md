# ToDo Exercise

React + TypeScript + Redux Toolkit + MUI, built with Vite.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm test` | Unit tests (Vitest + React Testing Library) |
| `npm run typecheck` / `npm run lint` | TypeScript check / ESLint |
| `npm run build` | Typecheck + production build |

## Features

- Add, edit (button or double-click), delete and complete tasks
- Undo and redo for add and delete
- Metrics page: tasks completed, open tasks, average time to complete
- Bonus: categories, category filter, due dates with an overdue indicator, redo, double-click to edit, lazy-loaded pages
- Starts with 10 sample tasks, two in each category (Work, Personal, Shopping, Health, Other)

## Structure

```
src/
  store/        Redux slice (tasks, filter, undo/redo stacks) and selectors
  features/     todos/ and metrics/ pages and components
  components/   app layout
  utils/        date helpers
  types/        Todo type and category list
```
