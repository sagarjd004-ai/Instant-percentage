import { useState } from "react";

function PercentageOfNumber() {
  const [percentage, setPercentage] = useState("");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (percentage === "" || number === "") {
      setError("Please enter both the percentage and the number.");
      return;
    }

    const percentageValue = Number(percentage);
    const numberValue = Number(number);

    // Check invalid numbers
    if (
      !Number.isFinite(percentageValue) ||
      !Number.isFinite(numberValue)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Percentage should not be negative
    if (percentageValue < 0) {
      setError("Percentage cannot be negative.");
      return;
    }

    const answer = (percentageValue / 100) * numberValue;

    setResult({
      answer,
      percentage: percentageValue,
      number: numberValue,
      formula: "(Percentage ÷ 100) × Number",
      steps: [
        `Percentage = ${percentageValue}%`,
        `Number = ${numberValue}`,
        `${percentageValue}% = ${percentageValue} ÷ 100`,
        `(${percentageValue} ÷ 100) × ${numberValue}`,
        `Answer = ${answer}`,
      ],
    });
  };

  const clearCalculator = () => {
    setPercentage("");
    setNumber("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">

      <h2>Percentage of a Number</h2>

      <p className="calculator-description">
        Find a percentage of any number using the formula and
        step-by-step calculation.
      </p>

      <div className="calculator-input-group">

        <label htmlFor="percentage">
          Percentage
        </label>

        <input
          id="percentage"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 25"
          value={percentage}
          onChange={(e) => setPercentage(e.target.value)}
        />

      </div>

      <div className="calculator-input-group">

        <label htmlFor="number">
          Number
        </label>

        <input
          id="number"
          type="number"
          step="any"
          placeholder="e.g. 200"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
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

          <h3>Answer</h3>

          <div className="answer-display">
            {result.answer}
          </div>

          <p>
            <strong>Formula:</strong>{" "}
            {result.formula}
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            {result.steps.map((step, index) => (
              <li key={index}>
                {step}
              </li>
            ))}
          </ol>

        </div>
      )}

    </div>
  );
}

export default PercentageOfNumber;