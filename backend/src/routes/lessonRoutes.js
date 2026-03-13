const express = require("express");
const Lesson = require("../models/Lesson");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Get all lessons
router.get("/", protect, async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ level: 1, chapterNo: 1 });
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch lessons" });
  }
});

// Get single lesson
router.get("/:id", protect, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ message: "Invalid lesson ID" });
  }
});

//  Admin create lesson
router.post("/", protect, isAdmin, async (req, res) => {
  try {
    console.log("Incoming lesson data:", req.body); //  DEBUG

    const lesson = await Lesson.create(req.body);

    res.status(201).json({
      message: "Lesson created successfully",
      lesson,
    });
  } catch (err) {
    console.error("Lesson create error:", err); // ERROR
    res.status(400).json({
      message: err.message || "Error creating lesson",
    });
  }
});

// Admin update lesson
router.put("/:id", protect, isAdmin, async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    res.json({ message: "Lesson updated ✅", lesson });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin delete lesson
router.delete("/:id", protect, isAdmin, async (req, res) => {
  try {
    await Lesson.findByIdAndDelete(req.params.id);
    res.json({ message: "Lesson deleted ✅" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete lesson" });
  }
});

module.exports = router;
