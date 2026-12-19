// components/BloodGroupSelect.jsx - optional blood group dropdown
import FormField from "./FormField";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const BloodGroupSelect = ({ value, onChange }) => (
  <FormField label="Blood group" optional as="select" name="bloodGroup" value={value} onChange={onChange}>
    <option value="">Not provided</option>
    {BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}
  </FormField>
);

export default BloodGroupSelect;
