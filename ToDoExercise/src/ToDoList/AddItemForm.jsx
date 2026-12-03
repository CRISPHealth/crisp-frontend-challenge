import PropTypes from 'prop-types';

export default function AddItemForm({
  value,
  onChange,
  onSubmit,
  placeholder,
  buttonLabel,
  children,
}) {
  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmit(value);
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <button type="submit" disabled={!value.trim()}>
        {buttonLabel}
      </button>
      {children}
    </form>
  );
}

AddItemForm.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  placeholder: PropTypes.string.isRequired,
  buttonLabel: PropTypes.string.isRequired,
  children: PropTypes.node,
};
