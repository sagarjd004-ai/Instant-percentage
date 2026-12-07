
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function QuestionDetail() {
  const [sessionId] = useState(() => {
    let id = localStorage.getItem("percentage_solver_session_id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("percentage_solver_session_id", id);
    }

    return id;
  });

  const { id } = useParams();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [officialSolution, setOfficialSolution] = useState(null);
  const [studentSolutions, setStudentSolutions] = useState([]);
  const [loadingSolutions, setLoadingSolutions] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [solutionText, setSolutionText] = useState("");
  const [solutionAnswer, setSolutionAnswer] = useState("");
  const [solutionFormula, setSolutionFormula] = useState("");
  const [solutionSubmitting, setSolutionSubmitting] = useState(false);
  const [editingSolutionId, setEditingSolutionId] = useState(null);

  useEffect(() => {
  async function checkCurrentUser() {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    setCurrentUser(user);
  }

  checkCurrentUser();

  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setCurrentUser(session?.user ?? null);
  });

  return () => {
    subscription.unsubscribe();
  };
}, []);

  async function loadSolutions() {
    setLoadingSolutions(true);
    setMessage("");

    const [officialResult, studentResult] = await Promise.all([
      supabase.rpc("get_official_solution", {
        p_question_id: id,
        p_session_id: sessionId
      }),

      supabase
        .from("solutions")
        .select("id, user_id, solution_text, explanation, created_at")
        .eq("question_id", id)
        .order("created_at", { ascending: true })
    ]);

    if (officialResult.error) {
      setOfficialSolution(null);
    } else if (officialResult.data && officialResult.data.length > 0) {
      setOfficialSolution(officialResult.data[0]);
    } else {
      setOfficialSolution(null);
    }

    if (studentResult.error) {
      setStudentSolutions([]);
      setMessage(
        "Unable to load student solutions: " +
        studentResult.error.message
      );
    } else {
      setStudentSolutions(studentResult.data || []);
    }

    if (officialResult.error && studentResult.error) {
      setMessage("Unable to load solutions. Please try again.");
    }

    setLoadingSolutions(false);
  }

   
async function handleSubmitStudentSolution(event) {
  event.preventDefault();

  if (!currentUser) {
    setMessage("Please sign in to submit your solution.");
    return;
  }

  if (!solutionAnswer.trim() || !solutionText.trim()) {
    setMessage("Please enter your answer and step-by-step solution.");
    return;
  }

  setSolutionSubmitting(true);
  setMessage("");

  const explanation = [
    "Answer: " + solutionAnswer.trim(),
    solutionFormula.trim()
      ? "Formula: " + solutionFormula.trim()
      : null
  ]
    .filter(Boolean)
    .join("\n");

  const { error } = await supabase
    .from("solutions")
    .insert({
      question_id: id,
      user_id: currentUser.id,
      solution_text: solutionText.trim(),
      explanation: explanation
    });

  if (error) {
    setMessage("Unable to submit solution: " + error.message);
  } else {
    setMessage("Your solution has been submitted successfully!");
    setSolutionAnswer("");
    setSolutionFormula("");
    setSolutionText("");

    await loadSolutions();
  }

  setSolutionSubmitting(false);
}

function startEditingSolution(solution) {
  const lines = (solution.explanation || "").split("\n");

  const answerLine = lines.find(line =>
    line.startsWith("Answer:")
  );

  const formulaLine = lines.find(line =>
    line.startsWith("Formula:")
  );

  setSolutionAnswer(
    answerLine ? answerLine.slice(7).trim() : ""
  );

  setSolutionFormula(
    formulaLine ? formulaLine.slice(8).trim() : ""
  );

  setSolutionText(solution.solution_text || "");
  setEditingSolutionId(solution.id);
}

async function saveEditedStudentSolution() {
  if (!solutionAnswer.trim() || !solutionText.trim()) {
    setMessage("Please enter your answer and step-by-step solution.");
    return;
  }

  setSolutionSubmitting(true);
  setMessage("");

  const explanation = [
    "Answer: " + solutionAnswer.trim(),
    solutionFormula.trim()
      ? "Formula: " + solutionFormula.trim()
      : null
  ]
    .filter(Boolean)
    .join("\n");

  const { error } = await supabase
    .from("solutions")
    .update({
      solution_text: solutionText.trim(),
      explanation: explanation
    })
    .eq("id", editingSolutionId)
    .eq("user_id", currentUser.id)
    .eq("question_id", id);

  if (error) {
    setMessage("Unable to update solution: " + error.message);
  } else {
    setMessage("Your solution has been updated successfully!");
    setEditingSolutionId(null);
    setSolutionAnswer("");
    setSolutionFormula("");
    setSolutionText("");
    await loadSolutions();
  }

  setSolutionSubmitting(false);
}

function cancelEditingSolution() {
  setEditingSolutionId(null);
  setSolutionAnswer("");
  setSolutionFormula("");
  setSolutionText("");
  setMessage("");
}

async function deleteStudentSolution(solutionId) {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete your solution?"
  );

  if (!confirmed) return;

  setMessage("");

  const { error } = await supabase
    .from("solutions")
    .delete()
    .eq("id", solutionId)
    .eq("user_id", currentUser.id)
    .eq("question_id", id);

  if (error) {
    setMessage("Unable to delete solution: " + error.message);
    return;
  }

  if (editingSolutionId === solutionId) {
    cancelEditingSolution();
  }

  setMessage("Your solution has been deleted successfully!");

  await loadSolutions();
}

 async function handleSubmitAnswer() {
  if (!studentAnswer.trim()) {
    setMessage("Please enter your answer first.");
    return;
  }

  setSubmitting(true);
  setMessage("");

  const { data, error } = await supabase.rpc("record_question_attempt", {
    p_question_id: id,
    p_session_id: sessionId,
    p_submitted_answer: studentAnswer.trim()
  });

  if (error) {
    setMessage("Unable to submit your answer: " + error.message);
    setSubmitting(false);
    return;
  }

  if (data === true) {
    setMessage("Correct! Your answer is right.");
  } else {
    setMessage("Incorrect! Please try again.");
  }

  setSubmitting(false);
}

  useEffect(() => {
    async function fetchQuestion() {
      const { data, error } = await supabase
        .from("questions")
        .select("id, title, question_text, topic, difficulty")
        .eq("id", id)
        .eq("is_published", true)
        .single();

      if (error) {
        setError("Question not found or unavailable.");
      } else {
        setQuestion(data);
      }

      setLoading(false);
    }

    fetchQuestion();
  }, [id]);

  if (loading) return <p>Loading question...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="question-detail">
      <Link to="/">Back to Homepage</Link>

      <h1>{question.title}</h1>

      <p>{question.question_text}</p>

      {question.topic && (
  <p className="detail-topic">
    Topic: {question.topic}
  </p>
)}

{question.difficulty && (
  <p className="detail-difficulty">
    Difficulty: {question.difficulty}
  </p>
)}
      <div className="answer-attempt-section">
        <h2>Try This Question</h2>

        <p>Enter your answer below:</p>

        <input
          type="text"
          placeholder="Enter your answer"
          value={studentAnswer}
          onChange={(e) => setStudentAnswer(e.target.value)}
        />

        <button
          type="button"
          onClick={handleSubmitAnswer}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit Answer"}
        </button>

        <button
          type="button"
          onClick={loadSolutions}
          disabled={loadingSolutions}
        >
          {loadingSolutions ? "Loading Solutions..." : "View Solution"}
        </button>

        {message && <p>{message}</p>}

        {loadingSolutions && <p>Loading solutions...</p>}

        {officialSolution && (
          <div className="official-solution">
            <h2>Official Solution</h2>

            {officialSolution.answer && (
              <p>
                <strong>Answer:</strong> {officialSolution.answer}
              </p>
            )}

            {officialSolution.formula && (
              <p>
                <strong>Formula:</strong> {officialSolution.formula}
              </p>
            )}

            {officialSolution.hint && (
              <p>
                <strong>Hint:</strong> {officialSolution.hint}
              </p>
            )}

            {officialSolution.steps && (
              <div>
                <h3>Step-by-Step Explanation</h3>
                <ol>
                  {officialSolution.steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {studentSolutions.length > 0 && (
          <div className="student-solutions">
            <h2>Student Solutions</h2>

            
{studentSolutions.map((solution, index) => (
  <div className="student-solution" key={solution.id}>
    <h3>Student Solution {index + 1}</h3>

    {editingSolutionId === solution.id ? (
      <div className="edit-student-solution">

        <label>Your Answer</label>
        <input
          type="text"
          value={solutionAnswer}
          onChange={(e) => setSolutionAnswer(e.target.value)}
        />

        <label>Formula (Optional)</label>
        <textarea
          value={solutionFormula}
          onChange={(e) => setSolutionFormula(e.target.value)}
        />

        <label>Step-by-Step Solution</label>
        <textarea
          value={solutionText}
          onChange={(e) => setSolutionText(e.target.value)}
        />

        <button
          type="button"
          onClick={saveEditedStudentSolution}
          disabled={solutionSubmitting}
        >
          {solutionSubmitting ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={cancelEditingSolution}
        >
          Cancel
        </button>

      </div>
    ) : (
      <>
        {solution.explanation && (
          <p style={{ whiteSpace: "pre-line" }}>
            {solution.explanation}
          </p>
        )}

        {solution.solution_text && (
          <div>
            <strong>Step-by-Step Working:</strong>
            <p style={{ whiteSpace: "pre-line" }}>
              {solution.solution_text}
            </p>
          </div>
        )}

        {currentUser && solution.user_id === currentUser.id && (
          <div className="student-solution-actions">

            <button
              type="button"
              onClick={() => startEditingSolution(solution)}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => deleteStudentSolution(solution.id)}
            >
              Delete
            </button>

          </div>
        )}
      </>
    )}
  </div>
))}

          </div>
        )}

        {!loadingSolutions &&
          officialSolution === null &&
          studentSolutions.length === 0 && (
            <p>No solutions have been submitted for this question yet.</p>
          )}

        
<div className="submit-student-solution">
  <h2>Submit Your Solution</h2>

  {currentUser ? (
    <form onSubmit={handleSubmitStudentSolution}>
      <label>Your Answer</label>
      <input
        type="text"
        value={solutionAnswer}
        onChange={(e) => setSolutionAnswer(e.target.value)}
        placeholder="Enter your answer"
        required
      />

      <label>Formula (Optional)</label>
      <textarea
        value={solutionFormula}
        onChange={(e) => setSolutionFormula(e.target.value)}
        placeholder="Enter the formula you used"
      />

      <label>Step-by-Step Solution</label>
      <textarea
        value={solutionText}
        onChange={(e) => setSolutionText(e.target.value)}
        placeholder="Explain your method step by step"
        required
      />

      <button type="submit" disabled={solutionSubmitting}>
        {solutionSubmitting ? "Submitting..." : "Submit Your Solution"}
      </button>
    </form>
  ) : (
    <p>
      Please <Link to="/">sign in</Link> to submit your own solution.
    </p>
  )}
</div>



      </div>
    </div>
  );
}

export default QuestionDetail;
