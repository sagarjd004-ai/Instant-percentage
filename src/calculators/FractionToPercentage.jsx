import { useState } from "react";

function FractionToPercentage() {
  const [numerator, setNumerator] = useState("");
  const [denominator, setDenominator] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    setError("");
    setResult(null);

    if (numerator === "" || denominator === "") {
      setError("Please enter both numerator and denominator.");
      return;
    }

    const top = Number(numerator);
    const bottom = Number(denominator);

    if (Number.isNaN(top) || Number.isNaN(bottom)) {
      setError("Please enter valid numbers.");
      return;
    }

    if (bottom === 0) {
      setError("The denominator cannot be zero.");
      return;
    }

    if (top < 0 || bottom < 0) {
      setError("Please enter positive values.");
      return;
    }

    const decimal = top / bottom;
    const percentage = decimal * 100;

    setResult({
      numerator: top,
      denominator: bottom,
      decimal,
      percentage,
    });
  };

  const formatNumber = (number) => {
    return Number(number.toFixed(4));
  };

  return (
    <div className="calculator-box">
      <h2>Fraction to Percentage</h2>

      <p>
        Convert a fraction into a percentage with
        step-by-step calculation.
      </p>

      <input
        type="number"
        placeholder="Numerator"
        value={numerator}
        onChange={(e) => setNumerator(e.target.value)}
      />

      <input
        type="number"
        placeholder="Denominator"
        value={denominator}
        onChange={(e) => setDenominator(e.target.value)}
      />

      <button onClick={calculate}>
        Calculate
      </button>

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {result !== null && (
        <div className="calculation-result">
          <h3>
            Percentage:{" "}
            {formatNumber(result.percentage)}%
          </h3>

          <h4>Steps</h4>

          <ol>
            <li>
              Fraction ={" "}
              {result.numerator} ÷{" "}
              {result.denominator}
            </li>

            <li>
              Convert the fraction into a decimal:
              <br />
              {result.numerator} ÷{" "}
              {result.denominator} ={" "}
              {formatNumber(result.decimal)}
            </li>

            <li>
              Convert the decimal into a percentage:
              <br />
              {formatNumber(result.decimal)} × 100
            </li>

            <li>
              Percentage ={" "}
              <strong>
                {formatNumber(result.percentage)}%
              </strong>
            </li>
          </ol>

          <p>
            <strong>Formula:</strong>
            <br />
            Percentage = (Numerator ÷ Denominator) × 100
          </p>
        </div>
      )}
    </div>
  );
}

export default FractionToPercentage;

