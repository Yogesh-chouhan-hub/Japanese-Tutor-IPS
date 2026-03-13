import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../utils/api";
import { Link } from "react-router-dom";

export default function LessonDetails() {
  const { id } = useParams();
  const [lesson, setLesson] = useState(null);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLesson = async () => {
      const res = await API.get(`/lessons/${id}`);
      setLesson(res.data);
    };
    fetchLesson();
  }, [id]);

  const speakJapanese = (text) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    speechSynthesis.speak(utter);
  };

  const markCompleted = async () => {
    const res = await API.post(`/progress/complete/${id}`);
    setMsg(res.data.message);
  };

  if (!lesson) return <p className="container">Loading...</p>;

  return (
    <div className="container">
      <button onClick={() => navigate(-1)}>← Back</button>

      <h2>
        {lesson.level} - Chapter {lesson.chapterNo}: {lesson.title}
      </h2>

      <div className="card">
        <h3>Lesson Content</h3>
        <p>{lesson.content}</p>
      </div>

      <div className="card">
        <h3>Difficult Words (Pronunciation)</h3>
        {lesson.difficultWords.map((w, idx) => (
          <div className="row" key={idx}>
            <b>{w.word}</b> ({w.romaji}) - {w.meaning}
            <button className="smallBtn" onClick={() => speakJapanese(w.word)}>
              🔊 Speak
            </button>
          </div>
        ))}
      </div>

      <button onClick={markCompleted}>✅ Mark Completed</button>
      {msg && <p className="success">{msg}</p>}
      {lesson.quiz && lesson.quiz.length > 0 && (
      <Link to={`/lesson/${lesson._id}/quiz`}>
        <button>📝 Start Quiz</button>
      </Link>
)}

    </div>
  );
}
