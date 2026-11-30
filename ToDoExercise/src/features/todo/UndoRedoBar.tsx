import { Button, Stack } from '@mui/material'
import RedoIcon from '@mui/icons-material/Redo'
import UndoIcon from '@mui/icons-material/Undo'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { selectCanRedo, selectCanUndo } from '../../store/selectors'
import { redo, undo } from '../../store/tasksSlice'

function UndoRedoBar() {
  const dispatch = useAppDispatch()
  const canUndo = useAppSelector(selectCanUndo)
  const canRedo = useAppSelector(selectCanRedo)

  return (
    <Stack direction="row" spacing={1}>
      <Button
        startIcon={<UndoIcon />}
        onClick={() => dispatch(undo())}
        disabled={!canUndo}
      >
        Undo
      </Button>
      <Button
        startIcon={<RedoIcon />}
        onClick={() => dispatch(redo())}
        disabled={!canRedo}
      >
        Redo
      </Button>
    </Stack>
  )
}

export default UndoRedoBar
