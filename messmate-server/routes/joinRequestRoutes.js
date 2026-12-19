// routes/joinRequestRoutes.js  ->  /api/join-requests (for the person who wants to join)

const router = require("express").Router();
const requests = require("../controllers/joinRequestController");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);
router.get("/", requests.getMyRequests);
router.post("/", requests.sendRequest);

module.exports = router;
