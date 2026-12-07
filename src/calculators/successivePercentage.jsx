import { useState } from "react";

function SuccessivePercentage() {
  const [originalValue, setOriginalValue] = useState("");
  const [firstPercentage, setFirstPercentage] = useState("");
  const [firstType, setFirstType] = useState("increase");
  const [secondPercentage, setSecondPercentage] = useState("");
  const [secondType, setSecondType] = useState("increase");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (
      originalValue === "" ||
      firstPercentage === "" ||
      secondPercentage === ""
    ) {
      setError(
        "Please enter the original value and both percentage changes."
      );
      return;
    }

    const original = Number(originalValue);
    const firstRate = Number(firstPercentage);
    const secondRate = Number(secondPercentage);

    // Check valid numbers
    if (
      !Number.isFinite(original) ||
      !Number.isFinite(firstRate) ||
      !Number.isFinite(secondRate)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Validate original value
    if (original <= 0) {
      setError("Original value must be greater than zero.");
      return;
    }

    // Validate percentages
    if (firstRate < 0 || secondRate < 0) {
      setError("Percentage changes cannot be negative.");
      return;
    }

    // First percentage calculation
    const firstMultiplier =
      firstType === "increase"
        ? 1 + firstRate / 100
        : 1 - firstRate / 100;

    const valueAfterFirst =
      original * firstMultiplier;

    // Second percentage calculation
    const secondMultiplier =
      secondType === "increase"
        ? 1 + secondRate / 100
        : 1 - secondRate / 100;

    const finalValue =
      valueAfterFirst * secondMultiplier;

    // Overall change
    const overallChange =
      finalValue - original;

    const overallPercentage =
      (overallChange / original) * 100;

    setResult({
      original,
      firstRate,
      secondRate,
      firstType,
      secondType,
      valueAfterFirst: formatNumber(valueAfterFirst),
      finalValue: formatNumber(finalValue),
      overallChange: formatNumber(overallChange),
      overallPercentage: formatNumber(overallPercentage),
    });
  };

  const clearCalculator = () => {
    setOriginalValue("");
    setFirstPercentage("");
    setFirstType("increase");
    setSecondPercentage("");
    setSecondType("increase");
    setResult(null);
    setError("");
  };

  const getChangeText = (type, percentage) => {
    return type === "increase"
      ? `Increase by ${percentage}%`
      : `Decrease by ${percentage}%`;
  };

  return (
    <div className="calculator-box">
      <h2>Successive Percentage Calculator</h2>

      <p className="calculator-description">
        Calculate the final value after applying two percentage
        changes one after another.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="successive-original">
          Original Value
        </label>

        <input
          id="successive-original"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 1000"
          value={originalValue}
          onChange={(e) =>
            setOriginalValue(e.target.value)
          }
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="first-percentage">
          First Percentage Change
        </label>

        <input
          id="first-percentage"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 20"
          value={firstPercentage}
          onChange={(e) =>
            setFirstPercentage(e.target.value)
          }
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="first-change-type">
          First Change
        </label>

        <select
          id="first-change-type"
          value={firstType}
          onChange={(e) =>
            setFirstType(e.target.value)
          }
        >
          <option value="increase">
            Increase
          </option>

          <option value="decrease">
            Decrease
          </option>
        </select>
      </div>

      <div className="calculator-input-group">
        <label htmlFor="second-percentage">
          Second Percentage Change
        </label>

        <input
          id="second-percentage"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 10"
          value={secondPercentage}
          onChange={(e) =>
            setSecondPercentage(e.target.value)
          }
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="second-change-type">
          Second Change
        </label>

        <select
          id="second-change-type"
          value={secondType}
          onChange={(e) =>
            setSecondType(e.target.value)
          }
        >
          <option value="increase">
            Increase
          </option>

          <option value="decrease">
            Decrease
          </option>
        </select>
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
            {result.finalValue}
          </div>

          <p>
            <strong>Final Value:</strong>{" "}
            {result.finalValue}
          </p>

          <p>
            <strong>Overall Change:</strong>{" "}
            {result.overallChange}
          </p>

          <p>
            <strong>Overall Percentage Change:</strong>{" "}
            {result.overallPercentage}%
          </p>

          <h4>Formula</h4>

          <p>
            Final Value = Original Value × First Multiplier ×
            Second Multiplier
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Original Value = {result.original}
            </li>

            <li>
              First Change ={" "}
              {getChangeText(
                result.firstType,
                result.firstRate
              )}
            </li>

            <li>
              Value after first change ={" "}
              {result.valueAfterFirst}
            </li>

            <li>
              Second Change ={" "}
              {getChangeText(
                result.secondType,
                result.secondRate
              )}
            </li>

            <li>
              Final Value ={" "}
              {result.valueAfterFirst} ×{" "}
              {result.secondType === "increase"
                ? `(${1 + result.secondRate / 100})`
                : `(${1 - result.secondRate / 100})`}
            </li>

            <li>
              Final Value ={" "}
              <strong>{result.finalValue}</strong>
            </li>

            <li>
              Overall Percentage Change ={" "}
              <strong>
                {result.overallPercentage}%
              </strong>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default SuccessivePercentage;

