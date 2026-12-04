import React from 'react'
import PropTypes from 'prop-types'
import TextField from '@mui/material/TextField'
import { getTranslation } from '../helpers'

export const CategoryField = ({ value, onChange }) => {
  return (
    <TextField
      className="task-category"
      size="small"
      label={getTranslation('categoryOptional')}
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  )
}

CategoryField.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}