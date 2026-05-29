const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  pincode: String,

  // ===== PROFILE CORE =====
  avatar: { type: String, default: "" },
  bio: { type: String, default: "" },
  areaName: { type: String, default: "" },
  memberSince: { type: Date, default: Date.now },

  // ===== TRUST SYSTEM =====
  trustScore: { type: Number, default: 0 }, // out of 5
  badge: { type: String, default: "New Neighbor" },

  // ===== ACTIVITY =====
  totalPosts: { type: Number, default: 0 },
  totalLikes: { type: Number, default: 0 },
  totalComments: { type: Number, default: 0 },
  totalChats: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },

  // ===== HELP SKILLS =====
  skills: {
    emergency: Boolean,
    technical: Boolean,
    medical: Boolean,
    tutoring: Boolean,
    guidance: Boolean,
  },

  // ===== NOTIFICATION SETTINGS =====
  notifications: {
    nearby: { type: Boolean, default: true },
    emergency: { type: Boolean, default: true },
    messages: { type: Boolean, default: true },
    silentHours: { type: Boolean, default: false },
  },

  // ===== PRIVACY =====
  privacy: {
    whoCanMessage: {
      type: String,
      enum: ["everyone", "neighbors"],
      default: "neighbors",
    },
    showOnline: { type: Boolean, default: true },
    hidePosts: { type: Boolean, default: false },
  },
  role: {
  type: String,
  enum: ["user", "admin"],
  default: "user",
},
followers: [
  {
    type: require("mongoose").Schema.Types.ObjectId,
    ref: "User",
  },
],
following: [
  {
    type: require("mongoose").Schema.Types.ObjectId,
    ref: "User",
  },
],

  // ===== SAFETY =====
  blockedUsers: [mongoose.Schema.Types.ObjectId],
  reports: [
    {
      reason: String,
      date: { type: Date, default: Date.now },
    },
  ],
});

module.exports = mongoose.model("User", UserSchema);
