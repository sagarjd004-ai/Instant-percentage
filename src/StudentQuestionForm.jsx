
import { useState } from "react";
import { supabase } from "./lib/supabase.js";

function StudentQuestionForm() {
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    question_text: "",
    topic: "",
    difficulty: "Beginner",
    answer: "",
    formula: "",
    solution: ""
  });

  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please sign in before submitting a question.");
      return;
    }

    const { data: questionId, error } = await supabase.rpc(
      "student_submit_question",
      {
        p_title: formData.title,
        p_question_text: formData.question_text,
        p_topic: formData.topic || null,
        p_difficulty: formData.difficulty,
        p_answer: formData.answer,
        p_formula: formData.formula || null,
        p_solution: formData.solution
      }
    );

    if (error) {
      setMessage("Submission failed: " + error.message);
      return;
    }

    setMessage(
      "Your solution was submitted successfully! Question ID: " +
      questionId +
      ". It is now available for students."
    );

    setFormData({
      title: "",
      question_text: "",
      topic: "",
      difficulty: "Beginner",
      answer: "",
      formula: "",
      solution: ""
    });
  }

  return (
    <section className="student-question-form">

      <div className="student-form-horizontal">
        <div>
          <h2>Share Your Knowledge</h2>
          <p>
            Share your percentage question and solution
            with other students.
          </p>
        </div>

        <button
          type="button"
          className="student-form-toggle"
          onClick={() => setShowForm(previous => !previous)}
          aria-expanded={showForm}
        >
          {showForm ? "Close Form" : "Open Form"}
        </button>
      </div>

      {showForm && (
        <form
          className="student-question-fields"
          onSubmit={handleSubmit}
        >
          <label>Question Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Question</label>
          <textarea
            name="question_text"
            value={formData.question_text}
            onChange={handleChange}
            required
          />

          <label>Topic</label>
          <input
            name="topic"
            value={formData.topic}
            onChange={handleChange}
          />

          <label>Difficulty</label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>

          <h3>Your Solution</h3>

          <label>Answer</label>
          <input
            name="answer"
            value={formData.answer}
            onChange={handleChange}
            required
          />

          <label>Formula</label>
          <textarea
            name="formula"
            value={formData.formula}
            onChange={handleChange}
          />

          <label>Step-by-step Solution</label>
          <textarea
            name="solution"
            value={formData.solution}
            onChange={handleChange}
            required
          />

          <button type="submit">
            Submit Question
          </button>

          {message && <p>{message}</p>}
        </form>
      )}

    </section>
  );
}

export default StudentQuestionForm;
