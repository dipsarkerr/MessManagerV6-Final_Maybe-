// components/MemberSelect.jsx
// Dropdown of people for a form. "people" is the members list of the month summary.
// Only current members can be chosen, plus the person already on the record that is being edited.

import FormField from "./FormField";

const MemberSelect = ({ people, currentId, ...props }) => (
  <FormField as="select" {...props}>
    {people
      .filter((person) => person.isMember || person.userId === currentId)
      .map((person) => <option key={person.userId} value={person.userId}>{person.name}</option>)}
  </FormField>
);

export default MemberSelect;
