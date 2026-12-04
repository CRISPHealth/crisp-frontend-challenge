import React from 'react'
import PropTypes from 'prop-types'
import TextField from '@mui/material/TextField'
import { getTranslation } from '../helpers'

export const DueDateField = ({ value, onChange }) => {
  return (
    <TextField
      className="due-field"
      size="small"
      type="date"
      label={getTranslation('dueDateOptional')}
      InputLabelProps={{ shrink: true }}
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  )
}

DueDateField.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}