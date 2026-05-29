const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const { getUserProfile } = require("../controllers/userController");

const {
  followUser,
  unfollowUser,
} = require("../controllers/userController");

router.get("/:id", verifyToken, getUserProfile);
router.put("/follow/:id", verifyToken, followUser);
router.put("/unfollow/:id", verifyToken, unfollowUser);

module.exports = router;