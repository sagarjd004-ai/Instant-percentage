import { useState } from "react";

function PercentageDifference() {
  const [valueA, setValueA] = useState("");
  const [valueB, setValueB] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (valueA === "" || valueB === "") {
      setError(
        "Please enter both values."
      );
      return;
    }

    const firstValue = Number(valueA);
    const secondValue = Number(valueB);

    // Check valid numbers
    if (
      !Number.isFinite(firstValue) ||
      !Number.isFinite(secondValue)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Prevent both values from being zero
    if (firstValue === 0 && secondValue === 0) {
      setError(
        "Percentage difference cannot be calculated when both values are zero."
      );
      return;
    }

    // Calculate absolute difference
    const difference = Math.abs(
      firstValue - secondValue
    );

    // Calculate average
    const average =
      (Math.abs(firstValue) + Math.abs(secondValue)) / 2;

    if (average === 0) {
      setError(
        "Percentage difference cannot be calculated for these values."
      );
      return;
    }

    // Calculate percentage difference
    const percentageDifference =
      (difference / average) * 100;

    setResult({
      firstValue,
      secondValue,
      difference: formatNumber(difference),
      average: formatNumber(average),
      percentageDifference: formatNumber(
        percentageDifference
      ),
    });
  };

  const clearCalculator = () => {
    setValueA("");
    setValueB("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Percentage Difference Calculator</h2>

      <p className="calculator-description">
        Find the percentage difference between two values
        using their absolute difference and average.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="percentage-difference-value-a">
          First Value
        </label>

        <input
          id="percentage-difference-value-a"
          type="number"
          step="any"
          placeholder="e.g. 100"
          value={valueA}
          onChange={(e) => setValueA(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="percentage-difference-value-b">
          Second Value
        </label>

        <input
          id="percentage-difference-value-b"
          type="number"
          step="any"
          placeholder="e.g. 120"
          value={valueB}
          onChange={(e) => setValueB(e.target.value)}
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
            {result.percentageDifference}%
          </div>

          <p>
            <strong>Percentage Difference:</strong>{" "}
            {result.percentageDifference}%
          </p>

          <p>
            <strong>Absolute Difference:</strong>{" "}
            {result.difference}
          </p>

          <p>
            <strong>Average:</strong>{" "}
            {result.average}
          </p>

          <h4>Formula</h4>

          <p>
            Percentage Difference =
            <br />
            |Value 1 − Value 2| ÷ Average × 100
          </p>

          <p>
            Average = (|Value 1| + |Value 2|) ÷ 2
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              First Value = {result.firstValue}
            </li>

            <li>
              Second Value = {result.secondValue}
            </li>

            <li>
              Difference = |{result.firstValue} −{" "}
              {result.secondValue}| ={" "}
              {result.difference}
            </li>

            <li>
              Average = (|{result.firstValue}| + |
              {result.secondValue}|) ÷ 2
            </li>

            <li>
              Average = {result.average}
            </li>

            <li>
              Percentage Difference = (
              {result.difference} ÷{" "}
              {result.average}
              ) × 100
            </li>

            <li>
              Percentage Difference ={" "}
              <strong>
                {result.percentageDifference}%
              </strong>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default PercentageDifference;

