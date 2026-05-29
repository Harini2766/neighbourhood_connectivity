const router = require("express").Router();
const User = require("../models/User");
const Post = require("../models/Post");

/**
 * GET PROFILE (view self or others)
 */
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find({ userId: user._id });

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        pincode: user.pincode,
        avatar: user.avatar,
        bio: user.bio,              // ✅ THIS WAS THE MISSING PIECE
      },
      stats: {
        posts: posts.length,
        likes: posts.reduce((a, p) => a + p.likes.length, 0),
        comments: posts.reduce((a, p) => a + p.comments.length, 0),
      },
      posts,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * UPDATE PROFILE
 */
router.put("/update/:id", async (req, res) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true } // ← THIS IS THE KEY
  );

  res.json({ user: updatedUser });
});


/**
 * UPLOAD PROFILE IMAGE
 */
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.post("/upload/:id", upload.single("image"), async (req, res) => {
  const imageUrl = `/uploads/${req.file.filename}`;

  await User.findByIdAndUpdate(req.params.id, {
    avatar: imageUrl
  });

  res.json({ imageUrl });
});

module.exports = router;
