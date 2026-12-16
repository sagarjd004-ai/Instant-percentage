
import { useEffect, useState, useRef} from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

import { lazy, Suspense } from "react";

const MathLiveLoader = lazy(() =>
  import("mathlive").then(() => ({
    default: () => null
  }))
);
import "katex/dist/katex.min.css";
import katex from "katex";



function renderCommunityAnswer(text) {
  const parts = text.split(/(\\\[[\s\S]*?\\\]|\\\(.*?\\\))/g);

  return parts.map((part, index) => {
    if (part.startsWith("\\[") && part.endsWith("\\]")) {
      const expression = part.slice(2, -2);

      return (
        <div
          key={index}
          className="community-math-display"
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(expression, {
              displayMode: true,
              throwOnError: false,
              trust: false
            })
          }}
        />
      );
    }

    if (part.startsWith("\\(") && part.endsWith("\\)")) {
      const expression = part.slice(2, -2);

      return (
        <span
          key={index}
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(expression, {
              displayMode: false,
              throwOnError: false,
              trust: false
            })
          }}
        />
      );
    }

    return (
      <span key={index} style={{ whiteSpace: "pre-wrap" }}>
        {part}
      </span>
    );
  });
}

function CommunityQuestionDetail() {
  const { id } = useParams();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [showSolutions, setShowSolutions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [mathSteps, setMathSteps] = useState([""]);
  const mathFieldRefs = useRef([]);
  const [explanation, setExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
   
    async function loadQuestion() {
      const {
  data: { user }
} = await supabase.auth.getUser();

setCurrentUser(user);
      const { data: questionData, error: questionError } =
        await supabase
          .from("community_questions")
          .select("*")
          .eq("id", id)
          .single();

      if (questionError) {
        setMessage("Unable to load this question.");
        setLoading(false);
        return;
      }

      setQuestion(questionData);

      const { data: answerData, error: answerError } =
        await supabase
          .from("community_answers")
          .select("id, user_id, answer_text, explanation, created_at")
          .eq("question_id", id)
          .order("created_at", { ascending: true });

      if (answerError) {
        setMessage("Unable to load answers.");
      } else {
        setAnswers(answerData || []);
      }

      setLoading(false);
    }

    loadQuestion();
    }, [id]);

    

const submitCommunityAnswer = async (e) => {
  e.preventDefault();
  setMessage("");

  if (!currentUser) {
    setMessage("Please sign in to submit an answer.");
    return;
  }

  const finalAnswer = [
    ...mathSteps
      .filter((step) => step.trim())
      .map((step) => `\\[${step.trim()}\\]`),
    answerText.trim()
  ]
    .filter(Boolean)
    .join("\n\n");

  if (!finalAnswer.trim()) {
    setMessage("Please enter your solution.");
    return;
  }

  setSubmitting(true);

  const { error } = await supabase
    .from("community_answers")
    .insert({
      question_id: id,
      user_id: currentUser.id,
      answer_text: finalAnswer,
      explanation: explanation.trim() || null
    });

  if (error) {
    setMessage("Unable to submit answer: " + error.message);
  } else {
    setMessage("Your answer has been submitted successfully!");
    setAnswerText("");
    setMathSteps([""]);
    setExplanation("");
    mathFieldRefs.current = [];

    const { data } = await supabase
      .from("community_answers")
      .select("id, user_id, answer_text, explanation, created_at")
      .eq("question_id", id)
      .order("created_at", { ascending: true });

    setAnswers(data || []);
  }

  setSubmitting(false);
};

  if (loading) {
    return <p>Loading question...</p>;
  }

  if (!question) {
    return (
      <div className="community-detail-page">
        <p>{message || "Question not found."}</p>
        <Link to="/">Back to Homepage</Link>
      </div>
    );
  }
   
  async function deleteCommunityAnswer(answerId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this answer?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("community_answers")
    .delete()
    .eq("id", answerId);

  if (error) {
    console.error("Delete answer error:", error.message);
    alert("Unable to delete your answer. Please try again.");
    return;
  }

  setAnswers((previous) =>
    previous.filter((answer) => answer.id !== answerId)
  );
}
  return (
    <div className="community-detail-page">
      <Link to="/">← Back to Homepage</Link>

      <h1>{question.title}</h1>

      <p className="community-detail-question">
        {question.question_text}
      </p>

      {question.topic && (
        <span className="community-topic">
          {question.topic}
        </span>
      )}

      <div className="community-solution-toggle">
  <button
    type="button"
    onClick={() =>
      setShowSolutions((previous) => !previous)
    }
  >
    {showSolutions ? "Hide Solutions" : "View Solution"}
  </button>
</div>

{showSolutions && (
  <div className="community-solutions-section">
    <h2>Community Solutions ({answers.length})</h2>

    {answers.length === 0 ? (
      <p>No solutions submitted yet. Be the first to help!</p>
    ) : (
      answers.map((answer) => (
        <div
          className="community-solution-card"
          key={answer.id}
        >
          <p className="community-answer-text">
            {renderCommunityAnswer(answer.answer_text)}
          </p>

          {answer.explanation && (
            <p>{answer.explanation}</p>
          )}

          {currentUser && currentUser.id === answer.user_id && (
  <button
    type="button"
    onClick={() => deleteCommunityAnswer(answer.id)}
  >
    Delete Answer
  </button>
)}
        </div>
      ))
    )}
  </div>
)}
      

      <h2>Contribute to the Community</h2>
      {currentUser ? (
  <form
    className="community-answer-form"
    onSubmit={submitCommunityAnswer}
  >
    <h3>Write Your Answer</h3>

   <label>Write Your Mathematical Solution</label>

<label>Mathematical Solution</label>

<Suspense fallback={<p>Loading mathematical editor...</p>}>
  <MathLiveLoader />
</Suspense>

{mathSteps.map((step, index) => (
  <div className="math-step-field" key={index}>
    <label>Step {index + 1}</label>

    <math-field
      ref={(element) => {
        mathFieldRefs.current[index] = element;
      }}
      value={step}
      virtual-keyboard-mode="on"
      onInput={(e) => {
        const newValue = e.target.value;

        setMathSteps((previous) =>
          previous.map((item, i) =>
            i === index ? newValue : item
          )
        );
      }}
      style={{
        display: "block",
        width: "100%",
        minHeight: "65px",
        padding: "12px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        fontSize: "20px",
        background: "white"
      }}
    />
  </div>
))}

<button
  type="button"
  onClick={() => setMathSteps((previous) => [...previous, ""])}
>
  + Add Another Step
</button>


  <label>Or write a text answer</label>

  <textarea
  value={answerText}
  onChange={(e) => setAnswerText(e.target.value)}
  placeholder="Explain or write your answer..."
  rows={4}
  maxLength={5000}
  /> 

    <label>Explanation (Optional)</label>
    <textarea
      value={explanation}
      onChange={(e) => setExplanation(e.target.value)}
      placeholder="Explain how you solved the problem..."
      rows={3}
      maxLength={5000}
    />

    <button type="submit" disabled={submitting}>
      {submitting ? "Submitting..." : "Submit Answer"}
    </button>
    </form>
     ) : (
      
    <p>Please sign in to submit an answer.</p>
     )}
      {message && <p>{message}</p>}
     </div>
  );
}
  

export default CommunityQuestionDetail;
