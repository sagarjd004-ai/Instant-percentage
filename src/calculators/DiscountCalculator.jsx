import { useState } from "react";

function DiscountCalculator({ selectedCountry }) {
  const currency = selectedCountry?.currency || "₹";

  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (price === "" || discount === "") {
      setError("Please enter both the original price and discount percentage.");
      return;
    }

    const originalPrice = Number(price);
    const discountPercentage = Number(discount);

    // Check valid numbers
    if (
      !Number.isFinite(originalPrice) ||
      !Number.isFinite(discountPercentage)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Price validation
    if (originalPrice <= 0) {
      setError("Original price must be greater than zero.");
      return;
    }

    // Discount validation
    if (discountPercentage < 0 || discountPercentage > 100) {
      setError("Discount percentage must be between 0% and 100%.");
      return;
    }

    // Calculation
    const discountAmount =
      (originalPrice * discountPercentage) / 100;

    const finalPrice = originalPrice - discountAmount;

    setResult({
      originalPrice,
      discountPercentage,
      discountAmount: formatNumber(discountAmount),
      finalPrice: formatNumber(finalPrice),
    });
  };

  const clearCalculator = () => {
    setPrice("");
    setDiscount("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Discount Calculator</h2>

      <p className="calculator-description">
        Calculate the discount amount and final price after applying
        a percentage discount.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="discount-price">
          Original Price
        </label>

        <input
          id="discount-price"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 1000"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="discount-percentage">
          Discount Percentage
        </label>

        <input
          id="discount-percentage"
          type="number"
          min="0"
          max="100"
          step="any"
          placeholder="e.g. 20"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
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
            {result.finalPrice}
          </div>

          <p>
            <strong>Discount Amount:</strong>{" "}
            {currency}
            {result.discountAmount}
          </p>

          <p>
            <strong>Final Price:</strong>{" "}
            {currency}
            {result.finalPrice}
          </p>

          <h4>Formula</h4>

          <p>
            Discount Amount = (Original Price × Discount %) ÷ 100
          </p>

          <p>
            Final Price = Original Price − Discount Amount
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Original Price = {currency}
              {result.originalPrice}
            </li>

            <li>
              Discount = {result.discountPercentage}%
            </li>

            <li>
              Discount Amount = (
              {result.originalPrice} ×{" "}
              {result.discountPercentage}
              ) ÷ 100
            </li>

            <li>
              Discount Amount = {currency}
              {result.discountAmount}
            </li>

            <li>
              Final Price = {currency}
              {result.originalPrice} − {currency}
              {result.discountAmount}
            </li>

            <li>
              Final Price = {currency}
              {result.finalPrice}
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default DiscountCalculator;

