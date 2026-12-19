// routes/memberRoutes.js  ->  /api/messes/:messId/members
// (login and membership are already checked in messRoutes.js)

const router = require("express").Router();
const members = require("../controllers/memberController");
const { requireManager } = require("../middleware/auth");

router.get("/", members.getMembers);
router.post("/", requireManager, members.addMember);
router.delete("/:userId", requireManager, members.removeMember);
router.patch("/:userId/meal-on", members.setMealOn); // manager: anyone, member: only themself
router.get("/:userId/history", members.getHistory); // manager: anyone, member: only themself

module.exports = router;
