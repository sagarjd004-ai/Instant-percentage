import { useState } from "react";

function GuidedCalculator({ selectedType, selectedCountry }) {
  const [percentage, setPercentage] = useState("");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const currency = selectedCountry?.currency || "₹";

  const calculatePercentage = () => {
    setError("");
    setResult(null);

    const percentageValue = Number(percentage);
    const numberValue = Number(number);

    if (percentage === "" || number === "") {
      setError("Please enter all required values.");
      return;
    }

    if (
      !Number.isFinite(percentageValue) ||
      !Number.isFinite(numberValue)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    if (percentageValue < 0) {
      setError("Percentage cannot be negative.");
      return;
    }

    const answer = (percentageValue / 100) * numberValue;

    setResult({
      answer,
      percentage: percentageValue,
      number: numberValue,
    });
  };

  const clearCalculator = () => {
    setPercentage("");
    setNumber("");
    setResult(null);
    setError("");
  };

  if (!selectedType) {
    return null;
  }

  if (selectedType !== "percentage") {
    return (
      <section className="guided-calculator">
        <h2>Guided Calculator</h2>
        <p>
          The guided calculator for this question type will be added next.
        </p>
      </section>
    );
  }

  return (
    <section className="guided-calculator">
      <div className="calculator-header">
        <h2>Percentage Calculator</h2>
        <p>
          Calculate a percentage of a number with a step-by-step solution.
        </p>
      </div>

      <div className="calculator-fields">

        <div className="calculator-field">
          <label htmlFor="percentage-value">
            Percentage
          </label>

          <input
            id="percentage-value"
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 25"
            value={percentage}
            onChange={(event) => setPercentage(event.target.value)}
          />
        </div>

        <div className="calculator-field">
          <label htmlFor="number-value">
            Number
          </label>

          <input
            id="number-value"
            type="number"
            step="any"
            placeholder="e.g. 200"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
          />
        </div>

      </div>

      <div className="calculator-actions">

        <button
          type="button"
          className="calculate-button"
          onClick={calculatePercentage}
        >
          Calculate
        </button>

        <button
          type="button"
          className="clear-calculator-button"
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
        <div className="calculator-result">

          <h3>Answer</h3>

          <div className="answer-value">
            {result.answer}
          </div>

          <div className="solution-steps">

            <p>
              <strong>Step 1:</strong> Convert the percentage
              into a fraction.
            </p>

            <p>
              {result.percentage}% =
              {` ${result.percentage} ÷ 100`}
            </p>

            <p>
              <strong>Step 2:</strong> Multiply the percentage
              by the number.
            </p>

            <p>
              ({result.percentage} ÷ 100) × {result.number}
            </p>

            <p>
              <strong>Step 3:</strong> Calculate the answer.
            </p>

            <p>
              = {result.answer}
            </p>

          </div>

        </div>
      )}
    </section>
  );
}

export default GuidedCalculator;