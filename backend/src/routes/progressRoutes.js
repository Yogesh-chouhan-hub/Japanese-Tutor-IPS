const express = require("express");
const Progress = require("../models/Progress");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// Get progress
router.get("/", protect, async (req, res) => {
  let progress = await Progress.findOne({ userId: req.user._id });

  if (!progress) {
    progress = await Progress.create({ userId: req.user._id, completedLessons: [] });
  }

  res.json(progress);
});

// Mark lesson completed
router.post("/complete/:lessonId", protect, async (req, res) => {
  let progress = await Progress.findOne({ userId: req.user._id });

  if (!progress) {
    progress = await Progress.create({ userId: req.user._id, completedLessons: [] });
  }

  const lessonId = req.params.lessonId;

  if (!progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId);
    await progress.save();
  }

  res.json({ message: "Lesson marked completed ✅", progress });
});

module.exports = router;
