
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

function AdminQuestionForm({ onQuestionSaved }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    question_text: "",
    topic: "",
    difficulty: "Beginner",
    answer: "",
    formula: "",
    hint: "",
    steps: ""
  });

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setChecking(false);
      return;
    }

    const { data, error } = await supabase.rpc("is_admin");

    if (!error && data === true) {
      setIsAdmin(true);
    }

    setChecking(false);
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Please sign in first.");
      return;
    }

    const stepsArray = formData.steps
      .split("\n")
      .map(step => step.trim())
      .filter(step => step !== "");

      const { error } = await supabase.rpc(
     "admin_create_question",
      {
      p_title: formData.title,
      p_question_text: formData.question_text,
      p_topic: formData.topic || null,
      p_difficulty: formData.difficulty,
      p_answer: formData.answer || null,
      p_formula: formData.formula || null,
      p_hint: formData.hint || null,
      p_steps: stepsArray.length > 0 ? stepsArray : null
      }
      );

    if (error) {
      setMessage("Error: " + error.message);
      return;
    }

    setMessage("Question saved as an unpublished draft!");
    if (onQuestionSaved) {
    onQuestionSaved();
    }

    setFormData({
      title: "",
      question_text: "",
      topic: "",
      difficulty: "Beginner",
      answer: "",
      formula: "",
      hint: "",
      steps: ""
    });
  }

  if (checking) {
    return <p>Checking administrator access...</p>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="admin-question-form">
      <h2>Add Practice Question</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Question title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="question_text"
          placeholder="Enter the question"
          value={formData.question_text}
          onChange={handleChange}
          required
        />

        <input
          name="topic"
          placeholder="Topic (e.g. Percentage Increase)"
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
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
          <option>Competitive</option>
        </select>

        <input
          name="answer"
          placeholder="Correct answer"
          value={formData.answer}
          onChange={handleChange}
        />

        <input
          name="formula"
          placeholder="Formula"
          value={formData.formula}
          onChange={handleChange}
        />

        <textarea
          name="hint"
          placeholder="Hint for students"
          value={formData.hint}
          onChange={handleChange}
        />

        <textarea
          name="steps"
          placeholder={"Solution steps (enter each step on a new line)"}
          value={formData.steps}
          onChange={handleChange}
        />

        <button type="submit">
          Save as Draft
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default AdminQuestionForm;
