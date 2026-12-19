// components/FormField.jsx
// A label with an input. Use as="select" or as="textarea" for the other kinds.

const FormField = ({ label, optional, as: Control = "input", className = "", ...props }) => (
  <label className={`field ${className}`}>
    <span className="field-label">
      {label} {optional && <span className="font-normal text-muted">(optional)</span>}
    </span>
    <Control className="control" {...props} />
  </label>
);

export default FormField;
