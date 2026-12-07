
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";
import CommunityQuestionForm from "./CommunityQuestionForm";

function CommunityQuestions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function loadCommunityQuestions() {
      const { data, error } = await supabase
        .from("community_questions")
        .select(`
          id,
          title,
          question_text,
          topic,
          created_at,
          community_answers(count)
        `)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) {
        console.error("Community questions error:", error.message);
        setError("Unable to load community questions.");
      } else {
        setQuestions(data || []);
      }

      setLoading(false);
    }

    loadCommunityQuestions();
    }, [refreshKey]);

  return (
    <section className="community-section">
      <div className="section-title">
        <h2>Ask the Community</h2>
        <p>
          Have a percentage problem? Ask other students.
          Share your knowledge by answering their questions.
        </p>
      </div>

      {loading && <p>Loading community questions...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && questions.length === 0 && (
        <p>
          No community questions yet. Be the first to ask!
        </p>
      )}

      <CommunityQuestionForm
      onQuestionSubmitted={() => {
      setRefreshKey((previous) => previous + 1);
      }}
      />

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
      <div className="community-view-all">
      <Link to="/community">
      View All Community Questions →
      </Link>
      </div>
     </section>
  );
}

export default CommunityQuestions;