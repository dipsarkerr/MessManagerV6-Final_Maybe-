// routes/mealRoutes.js  ->  /api/messes/:messId/meals

const router = require("express").Router();
const meals = require("../controllers/mealController");
const { requireManager } = require("../middleware/auth");

router.get("/day", meals.getDay);
router.put("/day", requireManager, meals.saveDay);
router.get("/history", meals.getHistory);

module.exports = router;
