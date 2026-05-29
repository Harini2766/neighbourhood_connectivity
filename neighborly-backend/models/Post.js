const mongoose = require("mongoose");

// ===== REPLY SCHEMA =====
const ReplySchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  userName: String,
  text: String,
  createdAt: { type: Date, default: Date.now },
});

// ===== COMMENT SCHEMA =====
const CommentSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  userName: String,
  text: String,
  createdAt: { type: Date, default: Date.now },
  replies: {
    type: [ReplySchema],
    default: [],
  },
});

// ===== POST SCHEMA =====
const PostSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String,
    pincode: String,

    type: {
      type: String,
      enum: ["general", "emergency", "help", "sell"],
      required: true,
    },

    description: String,

    imageUrl: String,
    videoUrl: String,

    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },

    comments: {
      type: [CommentSchema],
      default: [],
    },

    reports: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        reason: String,
      },
    ],
  },
  {
    timestamps: true, // 🔥 AUTO adds createdAt & updatedAt
  }
);

module.exports = mongoose.model("Post", PostSchema);