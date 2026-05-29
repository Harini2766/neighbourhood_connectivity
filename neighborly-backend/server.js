require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/posts", require("./routes/Posts"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/users", require("./routes/users")); // ✅ MOVE THIS UP
app.use("/api/notifications", require("./routes/notifications"));
app.use("/uploads", express.static("uploads"));

// ❗ ERROR HANDLER MUST BE LAST
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});