import { useState } from "react";

function TaxCalculator({ selectedCountry }) {
  const taxName = selectedCountry?.taxName || "GST";
  const currency = selectedCountry?.currency || "₹";

  const [amount, setAmount] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (amount === "" || taxRate === "") {
      setError(
        `Please enter both the amount and ${taxName} percentage.`
      );
      return;
    }

    const originalAmount = Number(amount);
    const rate = Number(taxRate);

    // Check valid numbers
    if (
      !Number.isFinite(originalAmount) ||
      !Number.isFinite(rate)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Amount validation
    if (originalAmount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    // Tax rate validation
    if (rate < 0) {
      setError(`${taxName} percentage cannot be negative.`);
      return;
    }

    // Calculate tax
    const taxAmount = (originalAmount * rate) / 100;
    const finalAmount = originalAmount + taxAmount;

    setResult({
      originalAmount,
      rate,
      taxAmount: formatNumber(taxAmount),
      finalAmount: formatNumber(finalAmount),
    });
  };

  const clearCalculator = () => {
    setAmount("");
    setTaxRate("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>{taxName} Calculator</h2>

      <p className="calculator-description">
        Calculate the {taxName} amount and total price after
        applying a tax percentage.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="tax-amount">
          Amount Before {taxName}
        </label>

        <input
          id="tax-amount"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 1000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="tax-rate">
          {taxName} Percentage
        </label>

        <input
          id="tax-rate"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 18"
          value={taxRate}
          onChange={(e) => setTaxRate(e.target.value)}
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
            {currency}
            {result.finalAmount}
          </div>

          <p>
            <strong>{taxName} Amount:</strong>{" "}
            {currency}
            {result.taxAmount}
          </p>

          <p>
            <strong>Total Amount:</strong>{" "}
            {currency}
            {result.finalAmount}
          </p>

          <h4>Formula</h4>

          <p>
            {taxName} Amount = (Amount × Tax %) ÷ 100
          </p>

          <p>
            Total Amount = Amount + {taxName} Amount
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Amount = {currency}
              {result.originalAmount}
            </li>

            <li>
              {taxName} = {result.rate}%
            </li>

            <li>
              {taxName} Amount = (
              {result.originalAmount} × {result.rate}
              ) ÷ 100
            </li>

            <li>
              {taxName} Amount = {currency}
              {result.taxAmount}
            </li>

            <li>
              Total Amount = {currency}
              {result.originalAmount} + {currency}
              {result.taxAmount}
            </li>

            <li>
              Total Amount = {currency}
              {result.finalAmount}
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default TaxCalculator;

