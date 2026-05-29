const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const {
  getMyNotifications,
  markAsRead,
} = require("../controllers/notificationController");

router.get("/", verifyToken, getMyNotifications);
router.put("/read", verifyToken, markAsRead);

module.exports = router;