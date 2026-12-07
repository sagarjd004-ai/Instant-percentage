
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

function PracticeQuestions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 

  useEffect(() => {
    fetchQuestions();
  }, []);

  async function fetchQuestions() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("questions")
      .select("id, title, question_text, topic, difficulty")
      .eq("is_published", true);

    if (error) {
      setError(error.message);
    } else {
      setQuestions(data || []);
    }

    setLoading(false);
  }

 

  return (
    <div className="practice-questions">
      <h2>Practice Questions</h2>

      {loading && <p>Loading questions...</p>}

      {error && <p>Error: {error}</p>}

      {!loading && !error && questions.length === 0 && (
        <p>No published questions available yet.</p>
      )}


      {questions.map((question) => (
        <div key={question.id} className="question-card">
          <h3>{question.title}</h3>
          <p>{question.question_text}</p>

          {question.topic && (
  <p className="practice-topic">
    Topic: {question.topic}
  </p>
)}

{question.difficulty && (
  <p className="practice-difficulty">
    Difficulty: {question.difficulty}
  </p>
)}
        </div>
      ))}
    </div>
  );
}

export default PracticeQuestions;
