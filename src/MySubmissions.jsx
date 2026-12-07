
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function MySubmissions() {
  const [currentUser, setCurrentUser] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadMySubmissions() {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      setCurrentUser(user);

      const { data, error } = await supabase
        .from("solutions")
        .select(`
          id,
          question_id,
          solution_text,
          explanation,
          created_at,
          questions(title)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage("Unable to load your submissions: " + error.message);
      } else {
        setSolutions(data || []);
      }

      setLoading(false);
    }

    loadMySubmissions();
  }, []);

  if (loading) {
    return <p>Loading your submissions...</p>;
  }

  if (!currentUser) {
    return (
      <div className="my-submissions-page">
        <h1>My Submissions</h1>
        <p>Please sign in to view your submitted solutions.</p>
        <Link to="/">Back to Homepage</Link>
      </div>
    );
  }

  return (
    <div className="my-submissions-page">
      <Link to="/">Back to Homepage</Link>

      <h1>My Submissions</h1>

      <p>View and manage the solutions you have submitted.</p>

      {message && <p>{message}</p>}

      {solutions.length === 0 && !message && (
        <p>You haven't submitted any solutions yet.</p>
      )}

      {solutions.map((solution, index) => (
        <div className="my-submission-card" key={solution.id}>
          <h3>
            {solution.questions?.title || "Practice Question"}
          </h3>

          <p>Submission {solutions.length - index}</p>

          <p>
            {solution.explanation}
          </p>

          <Link to={`/question/${solution.question_id}`}>
            View Question and Manage Solution
          </Link>
        </div>
      ))}
    </div>
  );
}

export default MySubmissions;
