import { useState } from "react";

function MarksPercentage() {
  const [obtained, setObtained] = useState("");
  const [total, setTotal] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (obtained === "" || total === "") {
      setError(
        "Please enter both the marks obtained and total marks."
      );
      return;
    }

    const marksObtained = Number(obtained);
    const totalMarks = Number(total);

    // Check valid numbers
    if (
      !Number.isFinite(marksObtained) ||
      !Number.isFinite(totalMarks)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Total marks validation
    if (totalMarks <= 0) {
      setError("Total marks must be greater than zero.");
      return;
    }

    // Obtained marks validation
    if (marksObtained < 0) {
      setError("Marks obtained cannot be negative.");
      return;
    }

    if (marksObtained > totalMarks) {
      setError(
        "Marks obtained cannot be greater than total marks."
      );
      return;
    }

    // Calculate percentage
    const percentage =
      (marksObtained / totalMarks) * 100;

    setResult({
      marksObtained,
      totalMarks,
      percentage: formatNumber(percentage),
    });
  };

  const clearCalculator = () => {
    setObtained("");
    setTotal("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Marks Percentage Calculator</h2>

      <p className="calculator-description">
        Calculate your percentage from the marks obtained and
        the total possible marks.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="marks-obtained">
          Marks Obtained
        </label>

        <input
          id="marks-obtained"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 450"
          value={obtained}
          onChange={(e) => setObtained(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="total-marks">
          Total Marks
        </label>

        <input
          id="total-marks"
          type="number"
          min="1"
          step="any"
          placeholder="e.g. 500"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
        />
      </div>

      <div className="calculator-buttons">
        <button
          type="button"
          className="calculate-button"
          onClick={calculate}
        >
          Calculate
        </button>

        <button
          type="button"
          className="clear-button"
          onClick={clearCalculator}
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="calculator-error">
          {error}
        </div>
      )}

      {result && (
        <div className="calculation-result">
          <h3>Result</h3>

          <div className="answer-display">
            {result.percentage}%
          </div>

          <p>
            <strong>Marks Obtained:</strong>{" "}
            {result.marksObtained}
          </p>

          <p>
            <strong>Total Marks:</strong>{" "}
            {result.totalMarks}
          </p>

          <p>
            <strong>Percentage:</strong>{" "}
            {result.percentage}%
          </p>

          <h4>Formula</h4>

          <p>
            Percentage = (Marks Obtained ÷ Total Marks) × 100
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Marks Obtained = {result.marksObtained}
            </li>

            <li>
              Total Marks = {result.totalMarks}
            </li>

            <li>
              Percentage = (
              {result.marksObtained} ÷{" "}
              {result.totalMarks}
              ) × 100
            </li>

            <li>
              Percentage = {result.percentage}%
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default MarksPercentage;

