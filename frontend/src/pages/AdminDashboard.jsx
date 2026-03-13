import React, { useEffect, useState } from "react";
import API from "../utils/api";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [lessons, setLessons] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // lesson form
  const [form, setForm] = useState({
    title: "",
    level: "L5",
    chapterNo: "",
    content: "",
  });

  // difficult words
  const [difficultItem, setDifficultItem] = useState({
    word: "",
    romaji: "",
    meaning: "",
  });
  const [difficultWords, setDifficultWords] = useState([]);

  // quiz
  const [quizQuestion, setQuizQuestion] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
  });
  const [quiz, setQuiz] = useState([]);

  // fetch lessons
  const fetchLessons = async () => {
    const res = await API.get("/lessons");
    setLessons(res.data);
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "admin") navigate("/");
    fetchLessons();
  }, [navigate]);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // add difficult word
  const addDifficultWord = () => {
    if (!difficultItem.word || !difficultItem.meaning) return;
    setDifficultWords([...difficultWords, difficultItem]);
    setDifficultItem({ word: "", romaji: "", meaning: "" });
  };

  // quiz option handler
  const handleOptionChange = (index, value) => {
    const updated = [...quizQuestion.options];
    updated[index] = value;
    setQuizQuestion({ ...quizQuestion, options: updated });
  };

  const addQuizQuestion = () => {
    if (!quizQuestion.question || quizQuestion.options.some(o => !o)) {
      alert("Fill all quiz fields");
      return;
    }

    setQuiz([...quiz, quizQuestion]);
    setQuizQuestion({
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
    });
  };

  // CREATE / UPDATE lesson
  const saveLesson = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!form.title || !form.chapterNo || !form.content) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      if (editingId) {
        // update
        await API.put(`/lessons/${editingId}`, {
          ...form,
          chapterNo: Number(form.chapterNo),
          difficultWords,
          quiz,
        });
      } else {
        // create
        await API.post("/lessons", {
          ...form,
          chapterNo: Number(form.chapterNo),
          difficultWords,
          quiz,
          examples: [],
        });
      }

      resetForm();
      fetchLessons();
    } catch (err) {
      alert(err.response?.data?.message || "Error saving lesson");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ title: "", level: "L5", chapterNo: "", content: "" });
    setDifficultWords([]);
    setQuiz([]);
    setQuizQuestion({
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
    });
  };

  const deleteLesson = async (id) => {
    await API.delete(`/lessons/${id}`);
    fetchLessons();
  };

  // load lesson into form
  const editLesson = (lesson) => {
    setEditingId(lesson._id);
    setForm({
      title: lesson.title,
      level: lesson.level,
      chapterNo: lesson.chapterNo,
      content: lesson.content,
    });
    setDifficultWords(lesson.difficultWords || []);
    setQuiz(lesson.quiz || []);
  };

  return (
    <div className="container">
      <div className="topbar">
        <h2>Admin Dashboard</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <form onSubmit={saveLesson} className="card">
        <h3>{editingId ? "Edit Lesson" : "Add New Lesson"}</h3>

        <input
          placeholder="Lesson Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <select
          value={form.level}
          onChange={(e) => setForm({ ...form, level: e.target.value })}
        >
          <option>L5</option>
          <option>L4</option>
          <option>L3</option>
          <option>L2</option>
          <option>L1</option>
        </select>

        <input
          type="number"
          placeholder="Chapter No"
          value={form.chapterNo}
          onChange={(e) => setForm({ ...form, chapterNo: e.target.value })}
        />

        <textarea
          placeholder="Lesson Content"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />

        <hr />

        <h3>Difficult Words</h3>
        <input
          placeholder="Japanese Word"
          value={difficultItem.word}
          onChange={(e) =>
            setDifficultItem({ ...difficultItem, word: e.target.value })
          }
        />
        <input
          placeholder="Romaji"
          value={difficultItem.romaji}
          onChange={(e) =>
            setDifficultItem({ ...difficultItem, romaji: e.target.value })
          }
        />
        <input
          placeholder="Meaning"
          value={difficultItem.meaning}
          onChange={(e) =>
            setDifficultItem({ ...difficultItem, meaning: e.target.value })
          }
        />
        <button type="button" onClick={addDifficultWord}>
          + Add Word
        </button>

        {/* {difficultWords.map((w, i) => (
          <p key={i}>
            {w.word} ({w.romaji}) - {w.meaning}
          </p>
        ))} */}

          {difficultWords.length > 0 && (
  <div className="listBox">
    <h4>Added Words (Editable)</h4>

    {difficultWords.map((w, i) => (
      <div key={i} className="editRow">
        <input
          value={w.word}
          placeholder="Word"
          onChange={(e) => {
            const copy = [...difficultWords];
            copy[i].word = e.target.value;
            setDifficultWords(copy);
          }}
        />

        <input
          value={w.romaji}
          placeholder="Romaji"
          onChange={(e) => {
            const copy = [...difficultWords];
            copy[i].romaji = e.target.value;
            setDifficultWords(copy);
          }}
        />

        <input
          value={w.meaning}
          placeholder="Meaning"
          onChange={(e) => {
            const copy = [...difficultWords];
            copy[i].meaning = e.target.value;
            setDifficultWords(copy);
          }}
        />

        <button
          type="button"
          className="dangerBtn"
          onClick={() =>
            setDifficultWords(difficultWords.filter((_, idx) => idx !== i))
          }
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}



        <hr />

        <h3>Quiz</h3>

        <input
          placeholder="Question"
          value={quizQuestion.question}
          onChange={(e) =>
            setQuizQuestion({ ...quizQuestion, question: e.target.value })
          }
        />

        {quizQuestion.options.map((opt, i) => (
          <input
            key={i}
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => handleOptionChange(i, e.target.value)}
          />
        ))}

        <select
          value={quizQuestion.correctAnswer}
          onChange={(e) =>
            setQuizQuestion({
              ...quizQuestion,
              correctAnswer: Number(e.target.value),
            })
          }
        >
          <option value={0}>Option 1</option>
          <option value={1}>Option 2</option>
          <option value={2}>Option 3</option>
          <option value={3}>Option 4</option>
        </select>

        <button type="button" onClick={addQuizQuestion}>
          + Add Question
        </button>

        <button className="btn-2" type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : editingId
            ? "Update Lesson"
            : "Create Lesson"}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Edit
          </button>
        )}
      </form>

      <h3>All Lessons</h3>
      <div className="grid">
        {lessons.map((lesson) => (
          <div className="lessonCard" key={lesson._id}>
            <h4>
              {lesson.level} - Ch {lesson.chapterNo}
            </h4>
            <p>{lesson.title}</p>

            <button onClick={() => editLesson(lesson)}>Edit</button>
            <button className="dangerBtn" onClick={() => deleteLesson(lesson._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
