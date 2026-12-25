// routes/messRoutes.js  ->  /api/messes
// Everything under /:messId first checks that the user belongs to that mess.

const router = require("express").Router();
const mess = require("../controllers/messController");
const { requireAuth, requireMessMember, requireManager } = require("../middleware/auth");

router.use(requireAuth);

// ---------- My messes ----------
router.get("/", mess.getMyMesses);
router.post("/", mess.createMess);

// ---------- One mess ----------
router.use("/:messId", requireMessMember);
router.get("/:messId", mess.getMess);
router.patch("/:messId", requireManager, mess.updateMess);
router.delete("/:messId", requireManager, mess.deleteMess);
router.get("/:messId/months", mess.getMonths);
router.get("/:messId/summary", mess.getSummary);

// ---------- Invitation, ownership, leaving ----------
router.post("/:messId/invite", requireManager, mess.regenerateInvite);
router.delete("/:messId/invite", requireManager, mess.revokeInvite);
router.post("/:messId/transfer", requireManager, mess.transferOwnership);
router.post("/:messId/leave", mess.leaveMess);

// ---------- Resources inside a mess ----------
router.use("/:messId/members", require("./memberRoutes"));
router.use("/:messId/requests", require("./requestRoutes"));
router.use("/:messId/meals", require("./mealRoutes"));
router.use("/:messId/bazar", require("./bazarRoutes"));
router.use("/:messId/schedule", require("./scheduleRoutes"));
router.use("/:messId/deposits", require("./depositRoutes"));
router.use("/:messId/adjustments", require("./adjustmentRoutes"));
router.use("/:messId/polls", require("./pollRoutes"));

module.exports = router;
