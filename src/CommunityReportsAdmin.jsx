
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function CommunityReportsAdmin() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("community_reports")
      .select(`
        id,
        question_id,
        reporter_id,
        reason,
        details,
        status,
        created_at,
        community_questions (
          title,
          question_text,
          topic
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Reports loading error:", error.message);
      setError("Unable to load reports.");
    } else {
      setReports(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function updateReportStatus(reportId, newStatus) {
    const { error } = await supabase
      .from("community_reports")
      .update({ status: newStatus })
      .eq("id", reportId);

    if (error) {
      console.error("Report update error:", error.message);
      alert("Unable to update this report.");
      return;
    }

    loadReports();
  }

  return (
    <div className="community-reports-admin">
      <Link to="/admin">← Back to Admin Dashboard</Link>

      <h1>Community Reports</h1>
      <p>Review reports submitted by students.</p>

      {loading && <p>Loading reports...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && reports.length === 0 && (
        <p>No reports have been submitted yet.</p>
      )}

      {!loading && reports.map((report) => (
        <div className="community-report-card" key={report.id}>
          <h3>
            {report.community_questions?.title || "Question unavailable"}
          </h3>

          <p>
            <strong>Question:</strong>{" "}
            {report.community_questions?.question_text || "Unavailable"}
          </p>

          <p>
            <strong>Topic:</strong>{" "}
            {report.community_questions?.topic || "Not specified"}
          </p>

          <p><strong>Reason:</strong> {report.reason}</p>

          <p>
            <strong>Additional details:</strong>{" "}
            {report.details || "None provided"}
          </p>

          <p><strong>Status:</strong> {report.status}</p>

          <Link to={`/community-question/${report.question_id}`}>
            View Original Question
          </Link>

          {report.status === "pending" && (
            <div className="community-report-actions">
              <button
                type="button"
                onClick={() => updateReportStatus(report.id, "reviewed")}
              >
                Mark Reviewed
              </button>

              <button
                type="button"
                onClick={() => updateReportStatus(report.id, "dismissed")}
              >
                Dismiss Report
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default CommunityReportsAdmin;
