import React, { useEffect, useState } from "react";
import API from "../utils/api";
import { Link, useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
    try {
      const resLessons = await API.get("/lessons");
      const resProgress = await API.get("/progress");

      const lessonsData = resLessons.data || [];
      const completed = resProgress.data?.completedLessons || [];

      const lessonIds = lessonsData.map(l => l._id);
      const validProgress = completed.filter(id => lessonIds.includes(id));

      setLessons(lessonsData);
      setProgress(validProgress);
    } catch (err) {
      alert("Failed to load dashboard data");
    }
  };


    fetchData();
  }, [navigate]);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="container">
      <div className="topbar">
        <h2>Student Dashboard</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <p>
        Completed: <b>{progress.length}</b> / <b>{lessons.length}</b>
      </p>

      <div className="grid">
        {lessons.map((lesson) => (
          <div className="lessonCard" key={lesson._id}>
            <h3>
              {lesson.level} - Chapter {lesson.chapterNo}
            </h3>

            <p>{lesson.title}</p>

            {progress.includes(lesson._id) && (
              <span className="badge">Completed</span>
            )}

            <Link to={`/lesson/${lesson._id}`} className="linkBtn">
              Open Lesson →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
