const mongoose = require("mongoose");
const exampleSchema = new mongoose.Schema(
  {
    jp: { type: String, required: true },
    romaji: { type: String, default: "" },
    meaning: { type: String, required: true },
  },
  { _id: false }
);

const difficultWordSchema = new mongoose.Schema(
  {
    word: { type: String, required: true },
    romaji: { type: String, default: "" },
    meaning: { type: String, required: true },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: {
      type: [String],
      validate: {
        validator: (v) => v.length === 4,
        message: "Quiz must have exactly 4 options",
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    level: {
      type: String,
      enum: ["L5", "L4", "L3", "L2", "L1"], // ✅ matches frontend
      required: true,
      default: "L5",
    },

    chapterNo: {
      type: Number,
      required: true,
      min: 1,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    examples: {
      type: [exampleSchema],
      default: [],
    },

    difficultWords: {
      type: [difficultWordSchema],
      default: [],
    },

    quiz: {
      type: [quizSchema],
      default: [],
    },

    isPremium: {
      type: Boolean,
      default: false,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

lessonSchema.index({ level: 1, chapterNo: 1 }, { unique: true });

module.exports = mongoose.model("Lesson", lessonSchema);
