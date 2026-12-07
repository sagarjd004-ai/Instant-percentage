
import { useState } from "react";
import { supabase } from "./lib/supabase.js";

function CommunityReportForm({ questionId }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!reason) {
      setMessage("Please select a reason.");
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Please sign in to report this question.");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase
      .from("community_reports")
      .insert({
        question_id: questionId,
        reporter_id: user.id,
        reason,
        details: details.trim() || null
      });

    if (error) {
      if (error.code === "23505") {
        setMessage("You have already reported this question.");
      } else {
        setMessage("Unable to submit your report. Please try again.");
        console.error("Report error:", error.message);
      }
    } else {
      setMessage("Thank you. Your report has been submitted.");
      setReason("");
      setDetails("");
    }

    setSubmitting(false);
  };

  return (
    <form
      className="community-report-form"
      onSubmit={handleSubmit}
    >
      <h3>Report this Question</h3>

      <label>Reason for reporting</label>

      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
      >
        <option value="">Select a reason</option>
        <option value="Spam">Spam</option>
        <option value="Inappropriate content">
          Inappropriate content
        </option>
        <option value="Personal information">
          Personal information
        </option>
        <option value="Unrelated question">
          Unrelated question
        </option>
        <option value="Other">Other</option>
      </select>

      <label>Additional details (Optional)</label>

      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Explain your concern..."
        rows={3}
        maxLength={1000}
      />

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Report"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}

export default CommunityReportForm;
