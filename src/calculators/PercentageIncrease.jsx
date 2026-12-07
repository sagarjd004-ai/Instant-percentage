import { useState } from "react";

function PercentageIncrease() {
  const [original, setOriginal] = useState("");
  const [newValue, setNewValue] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    // Reset previous messages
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
        "The original value cannot be zero when calculating percentage increase."
      );
      return;
    }

    // Percentage increase should only be used when
    // the new value is greater than the original value
    if (updatedValue <= oldValue) {
      setError(
        "The new value must be greater than the original value."
      );
      return;
    }

    const increase = updatedValue - oldValue;
    const percentageIncrease = (increase / oldValue) * 100;

    setResult({
      original: oldValue,
      newValue: updatedValue,
      increase,
      percentageIncrease,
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

      <h2>Percentage Increase</h2>

      <p className="calculator-description">
        Calculate how much a value has increased and find the
        percentage increase between the original and new values.
      </p>

      {/* Original Value */}

      <div className="calculator-input-group">

        <label htmlFor="original-value">
          Original Value
        </label>

        <input
          id="original-value"
          type="number"
          step="any"
          placeholder="e.g. 200"
          value={original}
          onChange={(e) => setOriginal(e.target.value)}
        />

      </div>

      {/* New Value */}

      <div className="calculator-input-group">

        <label htmlFor="new-value">
          New Value
        </label>

        <input
          id="new-value"
          type="number"
          step="any"
          placeholder="e.g. 250"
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
            {result.percentageIncrease.toFixed(2)}%
          </div>

          <p>
            <strong>Percentage Increase:</strong>{" "}
            {result.percentageIncrease.toFixed(2)}%
          </p>

          <p>
            <strong>Actual Increase:</strong>{" "}
            {result.increase}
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
            Percentage Increase ={" "}
            (Increase ÷ Original Value) × 100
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
              Increase = New Value − Original Value
            </li>

            <li>
              Increase = {result.newValue} −{" "}
              {result.original} = {result.increase}
            </li>

            <li>
              Percentage Increase = (
              {result.increase} ÷ {result.original}
              ) × 100
            </li>

            <li>
              Percentage Increase ={" "}
              {result.percentageIncrease.toFixed(2)}%
            </li>

          </ol>

        </div>
      )}

    </div>
  );
}

export default PercentageIncrease;