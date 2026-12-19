// pages/Meals/OnOffTab.jsx
// Turn meals on or off. The manager can change anyone, a member only themself.

import { setMealOn } from "../../api/memberApi";
import Badge from "../../components/Badge";
import useAuth from "../../hooks/useAuth";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";

const OnOffTab = ({ rows, onChange }) => {
  const { user } = useAuth();
  const { messId, isManager } = useMess();

  const handleToggle = async (row) => {
    try {
      const result = await setMealOn(messId, row.userId, !row.mealOn);
      onChange(row.userId, result.mealOn);
      showSuccess(`Meals turned ${result.mealOn ? "on" : "off"} for ${row.name}.`);
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <>
      <h2 className="mb-1">Meal on/off</h2>
      <p className="hint mb-3">
        Turn meals off when a member is away. Fill default meals skips members whose meal is off.
        {!isManager && " You can change only your own."}
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Member</th><th>Meal status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.userId}>
                <td>{row.name}{row.userId === user.id && " (you)"}</td>
                <td><Badge color={row.mealOn ? "green" : "grey"}>{row.mealOn ? "On" : "Off"}</Badge></td>
                <td>
                  {isManager || row.userId === user.id
                    ? <button className={`btn btn-sm ${row.mealOn ? "btn-line" : "btn-primary"}`} onClick={() => handleToggle(row)}>{row.mealOn ? "Turn off" : "Turn on"}</button>
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default OnOffTab;
