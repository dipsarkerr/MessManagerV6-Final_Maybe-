// components/PasswordRules.jsx
// Shows the password rules under a password field. Each rule turns green when it is met.

import { FiCheck, FiX } from "react-icons/fi";
import { PASSWORD_RULES } from "../utils/validate";

const PasswordRules = ({ password }) => (
  <ul className="-mt-1 mb-3 space-y-0.5 text-[13px]" aria-label="Password rules">
    {PASSWORD_RULES.map((rule) => {
      const isMet = rule.test(password);
      return (
        <li key={rule.text} className={`flex items-center gap-1.5 ${isMet ? "text-primary" : "text-muted"}`}>
          {isMet ? <FiCheck size={14} /> : <FiX size={14} />} {rule.text}
        </li>
      );
    })}
  </ul>
);

export default PasswordRules;
