// routes/requestRoutes.js  ->  /api/messes/:messId/requests (manager only)

const router = require("express").Router();
const requests = require("../controllers/joinRequestController");
const { requireManager } = require("../middleware/auth");

router.use(requireManager);
router.get("/", requests.getPendingRequests);
router.patch("/:requestId", requests.answerRequest);

module.exports = router;
