import { Button, ButtonGroup } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../store/store';
import { redo, undo } from '../../../store/todosSlice';

export default function UndoRedoButtons() {
  const dispatch = useAppDispatch();
  const canUndo = useAppSelector((state) => state.todos.undoStack.length > 0);
  const canRedo = useAppSelector((state) => state.todos.redoStack.length > 0);

  return (
    <ButtonGroup variant="outlined" size="small">
      <Button disabled={!canUndo} onClick={() => dispatch(undo())}>
        Undo
      </Button>
      <Button disabled={!canRedo} onClick={() => dispatch(redo())}>
        Redo
      </Button>
    </ButtonGroup>
  );
}
