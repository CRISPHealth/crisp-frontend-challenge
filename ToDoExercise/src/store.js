import { configureStore } from "@reduxjs/toolkit";
import todosReducer from "./pages/todosSlice";

export const store = configureStore({
  reducer: {
    todos: todosReducer,
  },
});
