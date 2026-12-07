import { useState } from "react";

function ProfitLoss({ selectedCountry }) {
  const currency = selectedCountry?.currency || "₹";

  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (costPrice === "" || sellingPrice === "") {
      setError(
        "Please enter both the cost price and selling price."
      );
      return;
    }

    const cp = Number(costPrice);
    const sp = Number(sellingPrice);

    // Check valid numbers
    if (!Number.isFinite(cp) || !Number.isFinite(sp)) {
      setError("Please enter valid numbers.");
      return;
    }

    // Cost price validation
    if (cp <= 0) {
      setError("Cost price must be greater than zero.");
      return;
    }

    // Selling price validation
    if (sp < 0) {
      setError("Selling price cannot be negative.");
      return;
    }

    // Profit
    if (sp > cp) {
      const profit = sp - cp;
      const percentage = (profit / cp) * 100;

      setResult({
        type: "Profit",
        amount: formatNumber(profit),
        percentage: formatNumber(percentage),
        costPrice: cp,
        sellingPrice: sp,
        steps: [
          `Cost Price = ${currency}${cp}`,
          `Selling Price = ${currency}${sp}`,
          `Profit = Selling Price − Cost Price`,
          `Profit = ${currency}${sp} − ${currency}${cp} = ${currency}${formatNumber(profit)}`,
          `Profit Percentage = (Profit ÷ Cost Price) × 100`,
          `Profit Percentage = (${formatNumber(profit)} ÷ ${cp}) × 100`,
          `Profit Percentage = ${formatNumber(percentage)}%`,
        ],
      });

      return;
    }

    // Loss
    if (sp < cp) {
      const loss = cp - sp;
      const percentage = (loss / cp) * 100;

      setResult({
        type: "Loss",
        amount: formatNumber(loss),
        percentage: formatNumber(percentage),
        costPrice: cp,
        sellingPrice: sp,
        steps: [
          `Cost Price = ${currency}${cp}`,
          `Selling Price = ${currency}${sp}`,
          `Loss = Cost Price − Selling Price`,
          `Loss = ${currency}${cp} − ${currency}${sp} = ${currency}${formatNumber(loss)}`,
          `Loss Percentage = (Loss ÷ Cost Price) × 100`,
          `Loss Percentage = (${formatNumber(loss)} ÷ ${cp}) × 100`,
          `Loss Percentage = ${formatNumber(percentage)}%`,
        ],
      });

      return;
    }

    // No profit / no loss
    setResult({
      type: "No Profit / No Loss",
      amount: 0,
      percentage: 0,
      costPrice: cp,
      sellingPrice: sp,
      steps: [
        `Cost Price = ${currency}${cp}`,
        `Selling Price = ${currency}${sp}`,
        "Cost Price and Selling Price are equal.",
        "Therefore, there is no profit and no loss.",
      ],
    });
  };

  const clearCalculator = () => {
    setCostPrice("");
    setSellingPrice("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Profit & Loss Calculator</h2>

      <p className="calculator-description">
        Calculate profit, loss, and the corresponding percentage
        when you know the cost price and selling price.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="cost-price">
          Cost Price
        </label>

        <input
          id="cost-price"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 500"
          value={costPrice}
          onChange={(e) => setCostPrice(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="selling-price">
          Selling Price
        </label>

        <input
          id="selling-price"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 600"
          value={sellingPrice}
          onChange={(e) => setSellingPrice(e.target.value)}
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
          <h3>{result.type}</h3>

          <div className="answer-display">
            {result.type === "No Profit / No Loss"
              ? `${currency}0`
              : `${currency}${result.amount}`}
          </div>

          <p>
            <strong>Amount:</strong>{" "}
            {currency}
            {result.amount}
          </p>

          <p>
            <strong>Percentage:</strong>{" "}
            {result.percentage}%
          </p>

          <h4>Formula</h4>

          {result.type === "Profit" && (
            <>
              <p>
                Profit = Selling Price − Cost Price
              </p>

              <p>
                Profit % = (Profit ÷ Cost Price) × 100
              </p>
            </>
          )}

          {result.type === "Loss" && (
            <>
              <p>
                Loss = Cost Price − Selling Price
              </p>

              <p>
                Loss % = (Loss ÷ Cost Price) × 100
              </p>
            </>
          )}

          {result.type === "No Profit / No Loss" && (
            <p>
              Cost Price = Selling Price, therefore there is no
              profit or loss.
            </p>
          )}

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

export default ProfitLoss;

