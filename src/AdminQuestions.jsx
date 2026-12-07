
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

function AdminQuestions({ refreshTrigger }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
  checkAdmin();
}, [refreshTrigger]);

  async function checkAdmin() {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.rpc("is_admin");

    if (error || data !== true) {
      setLoading(false);
      return;
    }

    setIsAdmin(true);
    await fetchQuestions(user.id);
  }

  async function fetchQuestions(userId) {
    const { data, error } = await supabase.rpc(
     "get_admin_questions"
  );
      
    if (error) {
      setMessage("Error loading questions: " + error.message);
    } else {
      setQuestions(data || []);
    }

    setLoading(false);
  }

 async function togglePublish(questionId, currentStatus) {
  const { error } = await supabase.rpc(
    "admin_set_question_published",
    {
      p_question_id: questionId,
      p_is_published: !currentStatus
    }
  );

  if (error) {
    setMessage("Error updating publication status: " + error.message);
    return;
  }

  setMessage(
    currentStatus
      ? "Question unpublished successfully."
      : "Question published successfully."
  );

  await fetchQuestions();
}

async function startEditing(question) {
  const { data, error } = await supabase.rpc(
    "admin_get_question_for_edit",
    {
      p_question_id: question.id
    }
  );

  if (error) {
    setMessage("Unable to load question: " + error.message);
    return;
  }

  if (!data || data.length === 0) {
    setMessage("Question details not found.");
    return;
  }

  const details = data[0];

  setEditingQuestion({
    id: details.id,
    title: details.title || "",
    question_text: details.question_text || "",
    topic: details.topic || "",
    difficulty: details.difficulty || "",
    answer: details.answer || "",
    formula: details.formula || "",
    hint: details.hint || "",
    steps: Array.isArray(details.steps)
      ? details.steps.join("\n")
      : ""
  });
}

async function saveEditedQuestion() {
  if (!editingQuestion) return;
  

  const { error } = await supabase.rpc(
    "admin_update_question",
    {
      p_question_id: editingQuestion.id,
      p_title: editingQuestion.title.trim(),
      p_question_text: editingQuestion.question_text.trim(),
      p_topic: editingQuestion.topic || null,
      p_difficulty: editingQuestion.difficulty || null,
      p_answer: editingQuestion.answer.trim(),
      p_formula: editingQuestion.formula || null,
      p_hint: editingQuestion.hint || null,
      p_steps: editingQuestion.steps
        .split("\n")
        .map(step => step.trim())
        .filter(Boolean)
    }
  );

  if (error) {
    setMessage("Unable to update question: " + error.message);
    return;
  }

  setEditingQuestion(null);
  setMessage("Question updated successfully.");

  await fetchQuestions();
}

 async function deleteSolution(questionId) {
  const confirmed = window.confirm(
    "Delete this written solution? The question will remain."
  );

  if (!confirmed) return;

  const { error } = await supabase.rpc(
    "admin_clear_official_solution",
    {
      p_question_id: questionId
    }
  );

  if (error) {
    setMessage("Error deleting solution: " + error.message);
    return;
  }

  setMessage("Written solution deleted successfully.");

  await fetchQuestions();
}

async function deleteQuestion(questionId) {
  const confirmed = window.confirm(
    "Permanently delete this question? Its student solutions and attempt records will also be deleted. This cannot be undone."
  );

  if (!confirmed) return;

  const { error } = await supabase.rpc(
    "admin_delete_question",
    {
      p_question_id: questionId
    }
  );

  if (error) {
    setMessage("Error deleting question: " + error.message);
    return;
  }

  setMessage("Question deleted successfully.");

  await fetchQuestions();
}

   

  if (loading) {
    return <p>Loading admin questions...</p>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="admin-questions">
      <h2>Manage Practice Questions</h2>

      {message && <p>{message}</p>}

      {questions.length === 0 && (
        <p>No questions created yet.</p>
      )}

      {questions.map((question) => (
        <div className="question-card" key={question.id}>
          {editingQuestion?.id === question.id && (
        <div className="edit-question-overlay">         
        <div className="edit-question-form">
        <h3>Edit Practice Question</h3>
  
       <label>Question Title</label>
       <input
       value={editingQuestion.title}
       onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          title: e.target.value
        })
      }
    />

    <label>Question</label>
    <textarea
      value={editingQuestion.question_text}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          question_text: e.target.value
        })
      }
    />

    <label>Topic</label>
    <input
      value={editingQuestion.topic}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          topic: e.target.value
        })
      }
    />

    <label>Difficulty</label>
    <input
      value={editingQuestion.difficulty}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          difficulty: e.target.value
        })
      }
    />

    <label>Official Answer</label>
    <input
      value={editingQuestion.answer}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          answer: e.target.value
        })
      }
    />

    <label>Formula</label>
    <textarea
      value={editingQuestion.formula}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          formula: e.target.value
        })
      }
    />

    <label>Hint</label>
    <textarea
      value={editingQuestion.hint}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          hint: e.target.value
        })
      }
    />

    <label>Solution Steps (one step per line)</label>
    <textarea
      value={editingQuestion.steps}
      onChange={(e) =>
        setEditingQuestion({
          ...editingQuestion,
          steps: e.target.value
        })
      }
    />

    <button type="button" onClick={saveEditedQuestion}>
      Save Changes
    </button>

    <button
      type="button"
      onClick={() => setEditingQuestion(null)}
    >
      Cancel
    </button>
    </div>
    </div>
    )}
          <h3>{question.title}</h3>

          <p>{question.question_text}</p>

          <p>
            Status: {question.is_published ? "Published" : "Draft"}
          </p>
          
          <button
          type="button"
          onClick={() =>
          togglePublish(question.id, question.is_published)
          }
          >
            
          {question.is_published ? "Unpublish" : "Publish"}
          </button>

          <button
          type="button"
          onClick={() => startEditing(question)}
          >
          Edit Question
          </button>

          <h4>Official Solution</h4>

          <p>Answer: {question.answer || "Not added"}</p>
          <p>Formula: {question.formula || "Not added"}</p>
          <p>Hint: {question.hint || "Not added"}</p>

          {question.steps?.length > 0 && (
            <ol>
              {question.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          )}

          <button
            type="button"
            onClick={() => deleteSolution(question.id)}
          >
            Delete Solution
          </button>

          <button
            type="button"
            onClick={() => deleteQuestion(question.id)}
          >
            Delete Question
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminQuestions;
