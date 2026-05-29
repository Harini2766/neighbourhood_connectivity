const User = require("../models/User");
const Notification = require("../models/Notification"); // ✅ ADDED

/**
 * FOLLOW USER
 */
exports.followUser = async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow)
      return res.status(404).json({ message: "User not found" });

    if (req.user._id.toString() === req.params.id)
      return res.status(400).json({ message: "You cannot follow yourself" });

    if (currentUser.following.includes(req.params.id))
      return res.status(400).json({ message: "Already following this user" });

    currentUser.following.push(req.params.id);
    userToFollow.followers.push(req.user._id);

    await currentUser.save();
    await userToFollow.save();

    // ✅ ONLY REQUIRED ADDITION
    await Notification.create({
      recipient: req.params.id,
      sender: req.user._id,
      type: "follow",
    });

    res.json({ message: "User followed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * UNFOLLOW USER
 */
exports.unfollowUser = async (req, res) => {
  try {
    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToUnfollow)
      return res.status(404).json({ message: "User not found" });

    currentUser.following = currentUser.following.filter(
      (id) => id.toString() !== req.params.id
    );

    userToUnfollow.followers = userToUnfollow.followers.filter(
      (id) => id.toString() !== req.user._id.toString()
    );

    await currentUser.save();
    await userToUnfollow.save();

    res.json({ message: "User unfollowed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET USER PROFILE
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("followers", "name avatar")
      .populate("following", "name avatar");

    if (!user)
      return res.status(404).json({ message: "User not found" });

    const isFollowing = user.followers.some(
      (follower) => follower._id.toString() === req.user._id.toString()
    );

    res.json({
      user,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      isFollowing,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};