// routes/scheduleRoutes.js  ->  /api/messes/:messId/schedule

const router = require("express").Router();
const schedule = require("../controllers/scheduleController");
const { requireManager } = require("../middleware/auth");

router.get("/", schedule.getSchedule);
router.post("/", requireManager, schedule.addSchedule);
router.post("/auto", requireManager, schedule.autoSchedule);
router.patch("/:id", requireManager, schedule.updateSchedule);
router.patch("/:id/done", requireManager, schedule.setDone);
router.delete("/:id", requireManager, schedule.deleteSchedule);

module.exports = router;
