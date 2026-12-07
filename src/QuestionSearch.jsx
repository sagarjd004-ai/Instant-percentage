
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function QuestionSearch() {
  const [questions, setQuestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuestions() {
      setLoading(true);
      setError("");

      const [officialResult, communityResult] =
        await Promise.all([
          supabase
            .from("questions")
            .select("id, title, question_text, topic, difficulty")
            .eq("is_published", true),

          supabase
            .from("community_questions")
            .select("id, title, question_text, topic")
            .eq("status", "approved"),
        ]);

      if (officialResult.error || communityResult.error) {
        const errors = [
          officialResult.error?.message,
          communityResult.error?.message,
        ].filter(Boolean);

        setError(errors.join(" | "));
      } else {
        const officialQuestions =
          (officialResult.data || []).map((question) => ({
            ...question,
            questionType: "official",
          }));

        const communityQuestions =
          (communityResult.data || []).map((question) => ({
            ...question,
            questionType: "community",
          }));

        setQuestions([
          ...officialQuestions,
          ...communityQuestions,
        ]);
      }

      setLoading(false);
    }

    fetchQuestions();
  }, []);

  const search = searchTerm.trim().toLowerCase();

  const results = search
    ? questions.filter((question) =>
        [
          question.title,
          question.question_text,
          question.topic,
          question.difficulty,
        ].some((value) =>
          value?.toLowerCase().includes(search)
        )
      )
    : [];

  return (
    <div className="question-search-section">
      <input
        type="text"
        placeholder="Search practice and community questions..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {loading && search && (
        <p>Searching questions...</p>
      )}

      {error && <p>Error: {error}</p>}

      {search && !loading && !error && results.length === 0 && (
        <p>No matching questions found.</p>
      )}

      {results.map((question) => (
        <Link
          to={
            question.questionType === "official"
              ? `/question/${question.id}`
              : `/community-question/${question.id}`
          }
          className="question-card"
          key={`${question.questionType}-${question.id}`}
          style={{
            display: "block",
            color: "inherit",
            textDecoration: "none",
          }}
        >
          <p>
            <strong>
              {question.questionType === "official"
                ? "Official Practice Question"
                : "Community Question"}
            </strong>
          </p>

          <h3>{question.title}</h3>

          <p>{question.question_text}</p>

          {question.topic && (
            <p>Topic: {question.topic}</p>
          )}

          {question.difficulty && (
            <p>Difficulty: {question.difficulty}</p>
          )}
        </Link>
      ))}
    </div>
  );
}

export default QuestionSearch;
