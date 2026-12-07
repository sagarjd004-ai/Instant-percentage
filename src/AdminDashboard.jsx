import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
import AdminQuestionForm from "./AdminQuestionForm";
import AdminQuestions from "./AdminQuestions";
import { Link } from "react-router-dom";

function AdminDashboard() {
  const [refreshQuestions, setRefreshQuestions] = useState(0);

    const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function verifyAdmin() {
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

    verifyAdmin();
  }, []);

  if (checking) {
  return <p>Checking administrator access...</p>;
}

if (!isAdmin) {
  return (
    <div className="admin-access-denied">
      <h2>Access Denied</h2>
      <p>You do not have permission to access the Admin Dashboard.</p>
      <Link to="/">Back to Homepage</Link>
    </div>
  );
}

  function handleQuestionSaved() {
    setRefreshQuestions(previous => previous + 1);
  }

  return (
    <div className="admin-dashboard">
      <header>
        <h1>Admin Dashboard</h1>
        <p>Manage your practice questions and solutions.</p>

        <Link to="/">Back to Homepage</Link>
      </header>

      <section className="admin-section">
        <AdminQuestionForm
          onQuestionSaved={handleQuestionSaved}
        />
      </section>

      <section className="admin-management-section">
        <AdminQuestions
          refreshTrigger={refreshQuestions}
        />
      </section>
    </div>
  );
}

export default AdminDashboard;