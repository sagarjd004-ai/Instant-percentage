
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function CommunityPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");

  const pageSize = 10;
  const totalPages = Math.ceil(totalCount / pageSize);

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      setError("");

      const start = page * pageSize;
      const end = start + pageSize - 1;

    const searchWords = appliedSearch
  .toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, " ")
  .trim()
  .split(/\s+/)
  .filter(Boolean);

   let query = supabase
  .from("community_questions")
  .select(
    "id, title, question_text, topic, created_at, community_answers(count)",
    { count: "exact" }
  )
  .eq("status", "approved");

  if (selectedTopic) {
  query = query.eq("topic", selectedTopic);
 }

   searchWords.forEach((word) => {
   query = query.or(
    `title.ilike.%${word}%,question_text.ilike.%${word}%,topic.ilike.%${word}%`
   );
   });
      const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(start, end);
      if (error) {
      console.error("Community questions error:", error);
      setError(error.message);
      } else {
      setQuestions(data || []);
      setTotalCount(count || 0);
      }

      setLoading(false);
    }

    loadQuestions();
  }, [page, appliedSearch, selectedTopic]);

  return (
    <div className="community-page">
      <Link to="/">← Back to Homepage</Link>

      <h1>Community Questions</h1>
      <p>
        Explore questions shared by other students
        and help them solve their problems.
      </p>
     <form
     className="community-search"
     onSubmit={(e) => {
     e.preventDefault();
     setPage(0);
     setAppliedSearch(searchTerm.trim());
     }}
     >
     <input
    type="text"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    placeholder="Search community questions..."
    />

    <button type="submit">Search</button>
    </form>
    <div className="community-topic-filter">
  <label htmlFor="community-topic">Filter by topic:</label>

  <select
    id="community-topic"
    value={selectedTopic}
    onChange={(e) => {
      setSelectedTopic(e.target.value);
      setPage(0);
    }}
  >
    <option value="">All Topics</option>
    <option value="Percentage">Percentage</option>
    <option value="Increase">Percentage Increase</option>
    <option value="Decrease">Percentage Decrease</option>
    <option value="Discount">Discount</option>
    <option value="Tax">Tax</option>
    <option value="Profit and Loss">Profit and Loss</option>
    <option value="Marks">Marks Percentage</option>
    <option value="Other">Other</option>
    </select>
    </div>

      {loading && <p>Loading questions...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && questions.length === 0 && (
  <div className="community-empty-state">
    <p>
      {appliedSearch || selectedTopic
        ? "No matching community questions found."
        : "No community questions available yet."}
    </p>

    {(appliedSearch || selectedTopic) && (
      <button
        type="button"
        onClick={() => {
          setSearchTerm("");
          setAppliedSearch("");
          setSelectedTopic("");
          setPage(0);
        }}
      >
        Clear Search and Filters
      </button>
    )}
  </div>
)}

      <div className="community-question-list">
        {questions.map((question) => (
          <Link
            to={`/community-question/${question.id}`}
            className="community-question-card"
            key={question.id}
          >
            <h3>{question.title}</h3>

            <p>{question.question_text}</p>

            {question.topic && (
              <span className="community-topic">
                {question.topic}
              </span>
            )}

            <p className="community-answer-count">
              {question.community_answers?.[0]?.count || 0} answers
            </p>
          </Link>
        ))}
      </div>

      {!loading && totalPages > 1 && (
        <div className="community-pagination">
          <button
            type="button"
            onClick={() => setPage((previous) => previous - 1)}
            disabled={page === 0}
          >
            Previous
          </button>

          <span>
            Page {page + 1} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setPage((previous) => previous + 1)}
            disabled={page + 1 >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default CommunityPage;
