import { useState } from "react";

function PercentageDecrease() {
  const [original, setOriginal] = useState("");
  const [newValue, setNewValue] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    // Clear previous result and error
    setError("");
    setResult(null);

    // Validate empty fields
    if (original === "" || newValue === "") {
      setError(
        "Please enter both the original value and the new value."
      );
      return;
    }

    const oldValue = Number(original);
    const updatedValue = Number(newValue);

    // Validate numbers
    if (
      !Number.isFinite(oldValue) ||
      !Number.isFinite(updatedValue)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Original value cannot be zero
    if (oldValue === 0) {
      setError(
        "The original value cannot be zero when calculating percentage decrease."
      );
      return;
    }

    // New value must actually be lower
    if (updatedValue >= oldValue) {
      setError(
        "The new value must be less than the original value."
      );
      return;
    }

    const decrease = oldValue - updatedValue;
    const percentageDecrease = (decrease / oldValue) * 100;

    setResult({
      original: oldValue,
      newValue: updatedValue,
      decrease,
      percentageDecrease,
    });
  };

  const clearCalculator = () => {
    setOriginal("");
    setNewValue("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">

      <h2>Percentage Decrease</h2>

      <p className="calculator-description">
        Calculate how much a value has decreased and find the
        percentage decrease between the original and new values.
      </p>

      {/* Original Value */}

      <div className="calculator-input-group">

        <label htmlFor="decrease-original-value">
          Original Value
        </label>

        <input
          id="decrease-original-value"
          type="number"
          step="any"
          placeholder="e.g. 500"
          value={original}
          onChange={(e) => setOriginal(e.target.value)}
        />

      </div>

      {/* New Value */}

      <div className="calculator-input-group">

        <label htmlFor="decrease-new-value">
          New Value
        </label>

        <input
          id="decrease-new-value"
          type="number"
          step="any"
          placeholder="e.g. 400"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
        />

      </div>

      {/* Buttons */}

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

      {/* Error */}

      {error && (
        <div className="calculator-error">
          {error}
        </div>
      )}

      {/* Result */}

      {result && (
        <div className="calculation-result">

          <h3>Result</h3>

          <div className="answer-display">
            {result.percentageDecrease.toFixed(2)}%
          </div>

          <p>
            <strong>Percentage Decrease:</strong>{" "}
            {result.percentageDecrease.toFixed(2)}%
          </p>

          <p>
            <strong>Actual Decrease:</strong>{" "}
            {result.decrease}
          </p>

          <p>
            <strong>Original Value:</strong>{" "}
            {result.original}
          </p>

          <p>
            <strong>New Value:</strong>{" "}
            {result.newValue}
          </p>

          <h4>Formula</h4>

          <p>
            Percentage Decrease ={" "}
            (Decrease ÷ Original Value) × 100
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>

            <li>
              Original Value = {result.original}
            </li>

            <li>
              New Value = {result.newValue}
            </li>

            <li>
              Decrease = Original Value − New Value
            </li>

            <li>
              Decrease = {result.original} −{" "}
              {result.newValue} = {result.decrease}
            </li>

            <li>
              Percentage Decrease = (
              {result.decrease} ÷ {result.original}
              ) × 100
            </li>

            <li>
              Percentage Decrease ={" "}
              {result.percentageDecrease.toFixed(2)}%
            </li>

          </ol>

        </div>
      )}

    </div>
  );
}

export default PercentageDecrease;