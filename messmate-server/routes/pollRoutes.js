// routes/pollRoutes.js  ->  /api/messes/:messId/polls

const router = require("express").Router();
const polls = require("../controllers/pollController");
const { requireManager } = require("../middleware/auth");

router.get("/", polls.getPolls);
router.post("/:id/vote", polls.vote);
router.post("/", requireManager, polls.createPoll);
router.post("/:id/publish", requireManager, polls.publishPoll);
router.post("/:id/close", requireManager, polls.closePollNow);
router.delete("/:id", requireManager, polls.deletePoll);

module.exports = router;
