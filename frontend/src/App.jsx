import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import LessonDetails from "./pages/LessonDetails";
import LessonQuiz from "./pages/LessonQuiz";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/lesson/:id" element={<LessonDetails />} />
        <Route path="/lesson/:id/quiz" element={<LessonQuiz />} />
      </Routes>
    </BrowserRouter>
  );
}
