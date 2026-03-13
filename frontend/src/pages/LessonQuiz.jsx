import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../utils/api";

// chart imports
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function LessonQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const fetchQuiz = async () => {
      const res = await API.get(`/lessons/${id}`);
      setQuiz(res.data.quiz || []);
    };
    fetchQuiz();
  }, [id]);

  const selectAnswer = (qIndex, optIndex) => {
    setAnswers({ ...answers, [qIndex]: optIndex });
  };

  const submitQuiz = async () => {
    let correct = 0;

    quiz.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) correct++;
    });

    setScore(correct);
    setSubmitted(true);

    // save progress (optional backend call)
    try {
      await API.post("/progress/complete", {
        lessonId: id,
        score: correct,
        total: quiz.length,
      });
    } catch (err) {
      console.log("Progress save error");
    }
  };

  if (!quiz.length) {
    return <h3 style={{ padding: 20 }}>No quiz available</h3>;
  }

  // chart data
  const chartData = {
    labels: ["Correct", "Wrong"],
    datasets: [
      {
        data: [score, quiz.length - score],
        backgroundColor: ["#4CAF50", "#F44336"],
      },
    ],
  };

  const percentage = Math.round((score / quiz.length) * 100);

  return (
    <div className="quizPage">
      <h2 className="quizTitle">Lesson Quiz</h2>

      {!submitted ? (
        <>
          {quiz.map((q, qIndex) => (
            <div className="quizBox" key={qIndex}>
              <h4>
                Q{qIndex + 1}. {q.question}
              </h4>

              <div className="optionsBox">
                {q.options.map((opt, optIndex) => (
                  <button
                    key={optIndex}
                    className={`optionBtn ${
                      answers[qIndex] === optIndex ? "selected" : ""
                    }`}
                    onClick={() => selectAnswer(qIndex, optIndex)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button className="submitQuizBtn" onClick={submitQuiz}>
            Submit Quiz
          </button>
        </>
      ) : (
        <div className="resultBox">
          <h3>Quiz Result</h3>

          <p>
            Score: <b>{score}</b> / <b>{quiz.length}</b>
          </p>

          <p>Performance: <b>{percentage}%</b></p>

          <div style={{ width: 300, margin: "20px auto" }}>
            <Pie data={chartData} />
          </div>

          <button onClick={() => navigate(-1)}>
            Back to Lesson
          </button>
        </div>
      )}
    </div>
  );
}