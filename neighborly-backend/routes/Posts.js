const router = require("express").Router();
const mongoose = require("mongoose");
const Post = require("../models/Post");

const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const verifyToken = require("../middleware/verifyToken");
const { getPosts } = require("../controllers/postController");

// ================= CLOUDINARY SETUP =================
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "neighborly_posts",
    resource_type: "auto",
  },
});

const upload = multer({ storage });

// ================= GET POSTS (UPDATED ✅) =================
router.get("/", verifyToken, getPosts);

// ================= EMERGENCY POSTS =================
router.get("/emergency", async (req, res) => {
  try {
    const { pincode } = req.query;

    const posts = await Post.find({
      pincode,
      type: "emergency",
    }).sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= USER POSTS (PROFILE) =================
router.get("/user/:userId", async (req, res) => {
  try {
    const posts = await Post.find({
      userId: req.params.userId,
    }).sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= CREATE POST =================
router.post(
  "/create",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { userId, userName, pincode, type, description } = req.body;

      if (!userId || !description) {
        return res.status(400).json({ message: "Missing fields" });
      }

      const imageUrl = req.files?.image?.[0]?.path || "";
      const videoUrl = req.files?.video?.[0]?.path || "";

      const post = await Post.create({
        userId,
        userName,
        pincode,
        type,
        description,
        imageUrl,
        videoUrl,
      });

      res.json(post);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ================= LIKE =================
router.post("/:id/like", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const post = await Post.findById(req.params.id);
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userObjectId.toString()
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userObjectId.toString()
      );
    } else {
      post.likes.push(userObjectId);
    }

    await post.save();
    res.json({ likes: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= COMMENT =================
router.post("/:id/comment", async (req, res) => {
  try {
    const { userId, userName, text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Empty comment" });
    }

    const post = await Post.findById(req.params.id);

    post.comments.push({
      userId,
      userName,
      text,
      replies: [],
    });

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= REPLY =================
router.post("/:postId/comment/:commentId/reply", async (req, res) => {
  try {
    const { userId, userName, text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Empty reply" });
    }

    const post = await Post.findById(req.params.postId);
    const comment = post.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    comment.replies.push({ userId, userName, text });
    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= REPORT =================
router.post("/:id/report", async (req, res) => {
  try {
    const { userId, reason } = req.body;

    const post = await Post.findById(req.params.id);

    const alreadyReported = post.reports.some(
      (r) => r.userId.toString() === userId
    );

    if (alreadyReported) {
      return res.status(400).json({ message: "Already reported" });
    }

    post.reports.push({ userId, reason });
    await post.save();

    res.json({ message: "Post reported successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= DELETE POST =================
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;