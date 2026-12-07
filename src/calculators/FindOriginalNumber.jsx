import { useState } from "react";

function FindOriginalNumber() {
  const [percentage, setPercentage] = useState("");
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (number) => {
    return Number(number.toFixed(2));
  };

  const calculateOriginalNumber = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (percentage === "" || value === "") {
      setError(
        "Please enter both the percentage and the known value."
      );
      return;
    }

    const percentageNumber = Number(percentage);
    const valueNumber = Number(value);

    // Check valid numbers
    if (
      !Number.isFinite(percentageNumber) ||
      !Number.isFinite(valueNumber)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Percentage validation
    if (percentageNumber <= 0) {
      setError("Percentage must be greater than zero.");
      return;
    }

    // Value validation
    if (valueNumber < 0) {
      setError("Known value cannot be negative.");
      return;
    }

    // Calculate original number
    const originalNumber =
      (valueNumber * 100) / percentageNumber;

    setResult({
      percentage: percentageNumber,
      value: valueNumber,
      originalNumber: formatNumber(originalNumber),
    });
  };

  const clearCalculator = () => {
    setPercentage("");
    setValue("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Find Original Number</h2>

      <p className="calculator-description">
        Find the original number when you know what percentage
        of that number equals a given value.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="original-percentage">
          Percentage
        </label>

        <input
          id="original-percentage"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 25"
          value={percentage}
          onChange={(e) => setPercentage(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="known-value">
          Known Value
        </label>

        <input
          id="known-value"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 50"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>

      <div className="calculator-buttons">
        <button
          type="button"
          className="calculate-button"
          onClick={calculateOriginalNumber}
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
          <h3>Answer</h3>

          <div className="answer-display">
            {result.originalNumber}
          </div>

          <p>
            <strong>Original Number:</strong>{" "}
            {result.originalNumber}
          </p>

          <h4>Formula</h4>

          <p>
            Original Number = (Known Value × 100) ÷ Percentage
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Percentage = {result.percentage}%
            </li>

            <li>
              Known Value = {result.value}
            </li>

            <li>
              Original Number = (Known Value × 100) ÷
              Percentage
            </li>

            <li>
              Original Number = ({result.value} × 100) ÷{" "}
              {result.percentage}
            </li>

            <li>
              Original Number ={" "}
              <strong>{result.originalNumber}</strong>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default FindOriginalNumber;

