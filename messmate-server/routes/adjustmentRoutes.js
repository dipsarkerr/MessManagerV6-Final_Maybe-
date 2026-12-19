// routes/adjustmentRoutes.js  ->  /api/messes/:messId/adjustments

const router = require("express").Router();
const deposits = require("../controllers/depositController");
const { requireManager } = require("../middleware/auth");

router.get("/", deposits.getAdjustments); // a member gets only their own
router.post("/", requireManager, deposits.addAdjustment);
router.patch("/:id", requireManager, deposits.updateAdjustment);
router.delete("/:id", requireManager, deposits.deleteAdjustment);

module.exports = router;
