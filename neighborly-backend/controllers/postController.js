const Post = require("../models/Post");

exports.getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const { pincode, type, search } = req.query;

    // 🔹 Build dynamic filter object
    const filter = {};

    if (pincode) filter.pincode = pincode; // filter by same pincode
    if (type && type !== "all") filter.type = type; // filter by type
    if (search) filter.userName = { $regex: search, $options: "i" }; // filter by username

    const totalPosts = await Post.countDocuments(filter);

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
};