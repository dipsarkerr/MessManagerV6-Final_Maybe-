// controllers/memberController.js
// Member list, add and remove members, meal on/off and one member's history.

const bcrypt = require("bcryptjs");
const { User, Membership, JoinRequest, Meal, Deposit } = require("../models");
const httpError = require("../utils/httpError");
const randomCode = require("../utils/randomCode");
const { text, isEmail, checkMonth, passwordProblem } = require("../utils/validate");
const { findMember, isMemberElsewhere } = require("../services/memberService");
const { calculateMonth, inMonth, getMealUnits } = require("../services/monthCalc");
const { freeComingDays } = require("../services/scheduleService");
const { notifyUser } = require("../services/notify");

// ---------- Member list ----------

async function getMembers(req, res) {
  const [memberships, summary] = await Promise.all([
    Membership.find({ mess: req.mess._id }).populate("user"),
    calculateMonth(req.mess._id, checkMonth(req.query.month)),
  ]);

  const members = memberships.map((item) => {
    const isSelf = item.user._id.equals(req.user._id);
    // Contact details: the manager sees everyone's. A member sees their own and the manager's.
    const canSeeContact = req.isManager || isSelf || item.role === "manager";
    const row = summary.members.find((member) => member.userId === String(item.user._id));
    return {
      userId: item.user._id,
      name: item.user.name,
      role: item.role,
      joinedAt: item.joinedAt,
      mealOn: item.mealOn,
      phone: canSeeContact ? item.user.phone : null, // null = hidden
      email: canSeeContact ? item.user.email : null,
      bloodGroup: canSeeContact ? item.user.bloodGroup : "",
      units: row.units,
      balance: row.balance,
    };
  });
  members.sort((a, b) => a.name.localeCompare(b.name));
  res.json(members);
}

// ---------- Add and remove (manager) ----------

async function addMember(req, res) {
  const name = text(req.body.name);
  const email = text(req.body.email).toLowerCase();
  const phone = text(req.body.phone);
  if (!name || !phone) throw httpError(400, "Name, email and phone number are required.");
  if (!isEmail(email)) throw httpError(400, "Enter a valid email address.");

  // Use the existing account, or create one with a temporary password
  let user = await User.findOne({ email });
  let temporaryPassword = null;
  if (user && (await findMember(req.mess._id, user._id))) {
    throw httpError(409, "This person is already a member of this mess.");
  }
  if (user && (await isMemberElsewhere(req.mess._id, user._id))) {
    throw httpError(409, "This person is already a member of another mess. They must leave it first.");
  }
  if (!user) {
    // The temporary password follows the password rules too
    do temporaryPassword = randomCode(); while (passwordProblem(temporaryPassword));
    user = await User.create({
      name, email, phone,
      bloodGroup: text(req.body.bloodGroup),
      passwordHash: await bcrypt.hash(temporaryPassword, 10),
    });
  }

  await Membership.create({ mess: req.mess._id, user: user._id });
  // If this person was waiting for approval, that request is finished now
  await JoinRequest.updateMany(
    { mess: req.mess._id, user: user._id, status: "pending" },
    { status: "approved" }
  );
  await notifyUser(user._id, req.mess._id, {
    type: "Membership", title: "Added to mess", message: `You were added to ${req.mess.name}.`,
  });
  // The temporary password is sent only this one time
  res.status(201).json({ name: user.name, email: user.email, temporaryPassword });
}

// Old meals, bazar and deposits of the member stay
async function removeMember(req, res) {
  const membership = await findMember(req.mess._id, req.params.userId);
  if (!membership) throw httpError(404, "Member not found.");
  if (membership.role === "manager") throw httpError(400, "The manager cannot be removed.");
  await membership.deleteOne();
  await freeComingDays(req.mess._id, membership.user);
  res.json({ message: "Member removed." });
}

// ---------- Meal on/off ----------

// The manager can change anyone, a member only themself
async function setMealOn(req, res) {
  const isSelf = req.user._id.equals(req.params.userId);
  if (!req.isManager && !isSelf) throw httpError(403, "You can change only your own meal status.");
  if (typeof req.body.mealOn !== "boolean") throw httpError(400, "Choose on or off.");
  const membership = await findMember(req.mess._id, req.params.userId);
  if (!membership) throw httpError(404, "Member not found.");
  membership.mealOn = req.body.mealOn;
  await membership.save();
  res.json({ mealOn: membership.mealOn });
}

// ---------- One member's history ----------

// The manager can open everyone's history, a member only their own
async function getHistory(req, res) {
  const { userId } = req.params;
  if (!req.isManager && !req.user._id.equals(userId)) {
    throw httpError(403, "You can view only your own history.");
  }
  const filter = { mess: req.mess._id, user: userId, date: inMonth(checkMonth(req.query.month)) };
  const [meals, deposits] = await Promise.all([
    Meal.find(filter).sort("-date").lean(),
    Deposit.find(filter).sort("-date").lean(),
  ]);

  // One row per day
  const days = {};
  meals.forEach((meal) => {
    days[meal.date] = days[meal.date] || { date: meal.date, guest: 0, total: 0 };
    const day = days[meal.date];
    day[meal.type] = meal.status;
    day.guest += meal.guest;
    day.total += getMealUnits(meal);
  });

  res.json({
    meals: Object.values(days),
    deposits: deposits.map((item) => ({
      id: item._id, date: item.date, method: item.method, reference: item.reference, amount: item.amount,
    })),
  });
}

module.exports = { getMembers, addMember, removeMember, setMealOn, getHistory };
