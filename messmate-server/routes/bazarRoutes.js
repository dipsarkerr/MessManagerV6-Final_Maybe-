// routes/bazarRoutes.js  ->  /api/messes/:messId/bazar

const router = require("express").Router();
const bazar = require("../controllers/bazarController");
const { requireManager } = require("../middleware/auth");

router.get("/", bazar.getBazar);
router.post("/", requireManager, bazar.addBazar);
router.patch("/:id", requireManager, bazar.updateBazar);
router.delete("/:id", requireManager, bazar.deleteBazar);

module.exports = router;
