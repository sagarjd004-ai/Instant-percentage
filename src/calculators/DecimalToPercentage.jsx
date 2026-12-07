import { useState } from "react";

function DecimalToPercentage() {
  const [decimal, setDecimal] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    setError("");
    setResult(null);

    if (decimal === "") {
      setError("Please enter a decimal value.");
      return;
    }

    const value = Number(decimal);

    if (Number.isNaN(value)) {
      setError("Please enter a valid decimal number.");
      return;
    }

    if (value < 0) {
      setError("Please enter a positive decimal value.");
      return;
    }

    const percentage = value * 100;

    setResult({
      decimal: value,
      percentage,
    });
  };

  const formatNumber = (number) => {
    return Number(number.toFixed(4));
  };

  return (
    <div className="calculator-box">
      <h2>Decimal to Percentage</h2>

      <p>
        Convert a decimal number into a percentage.
      </p>

      <input
        type="number"
        step="any"
        placeholder="Enter Decimal"
        value={decimal}
        onChange={(e) => setDecimal(e.target.value)}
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
              Decimal = {formatNumber(result.decimal)}
            </li>

            <li>
              Formula:
              <br />
              Percentage = Decimal × 100
            </li>

            <li>
              = {formatNumber(result.decimal)} × 100
            </li>

            <li>
              ={" "}
              <strong>
                {formatNumber(result.percentage)}%
              </strong>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default DecimalToPercentage;

