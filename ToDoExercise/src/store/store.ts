import { configureStore } from '@reduxjs/toolkit';
import todos, { type TodosState } from './todosSlice';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';

export const makeStore = (preloadedTodos?: TodosState) =>
  configureStore({
    reducer: { todos },
    preloadedState: preloadedTodos ? { todos: preloadedTodos } : undefined,
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

// Typed versions of the react-redux hooks
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
