// routes/depositRoutes.js  ->  /api/messes/:messId/deposits

const router = require("express").Router();
const deposits = require("../controllers/depositController");
const { requireManager } = require("../middleware/auth");

router.get("/", deposits.getDeposits); // a member gets only their own
router.post("/", requireManager, deposits.addDeposit);
router.patch("/:id", requireManager, deposits.updateDeposit);
router.delete("/:id", requireManager, deposits.deleteDeposit);

module.exports = router;
