
import { useState } from "react";
import { supabase } from "./lib/supabase.js";

function CommunityQuestionForm({ onQuestionSubmitted }) {
  const [title, setTitle] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!title.trim() || !questionText.trim()) {
      setMessage("Please enter a title and your question.");
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Please sign in before submitting a question.");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase
      .from("community_questions")
      .insert({
        user_id: user.id,
        title: title.trim(),
        question_text: questionText.trim(),
        topic: topic || null
      });

    if (error) {
      setMessage("Unable to submit your question: " + error.message);
    } else {
      setMessage("Your question has been submitted successfully!");
      setTitle("");
      setQuestionText("");
      setTopic("");

      if (onQuestionSubmitted) {
        onQuestionSubmitted();
      }
    }

    setSubmitting(false);
  };

  return (
    <form
      className="community-question-form"
      onSubmit={handleSubmit}
    >
      <h3>Ask a percentage Question</h3>

      <label>Question Title</label>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter a short question title"
        maxLength={120}
        required
      />

      <label>Describe Your Problem</label>
      <textarea
        value={questionText}
        onChange={(e) => setQuestionText(e.target.value)}
        placeholder="Write your complete maths question here..."
        rows={5}
        maxLength={3000}
        required
      />

      <label>Choose Topic (Optional)</label>
      <select
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      >
        <option value="">Select a topic</option>
        <option value="Percentage">Percentage</option>
        <option value="Increase">Percentage Increase</option>
        <option value="Decrease">Percentage Decrease</option>
        <option value="Discount">Discount</option>
        <option value="Tax">Tax</option>
        <option value="Profit and Loss">Profit and Loss</option>
        <option value="Marks">Marks Percentage</option>
        <option value="Other">Other</option>
      </select>

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Question"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}

export default CommunityQuestionForm;
