import { useState } from "react";

function IncomeSavings() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const formatNumber = (value) => {
    return Number(value.toFixed(2));
  };

  const calculate = () => {
    setError("");
    setResult(null);

    // Check empty fields
    if (income === "" || expenses === "") {
      setError(
        "Please enter both your income and expenses."
      );
      return;
    }

    const incomeValue = Number(income);
    const expensesValue = Number(expenses);

    // Check valid numbers
    if (
      !Number.isFinite(incomeValue) ||
      !Number.isFinite(expensesValue)
    ) {
      setError("Please enter valid numbers.");
      return;
    }

    // Income validation
    if (incomeValue <= 0) {
      setError("Income must be greater than zero.");
      return;
    }

    // Expenses validation
    if (expensesValue < 0) {
      setError("Expenses cannot be negative.");
      return;
    }

    const savings = incomeValue - expensesValue;

    const savingsPercentage =
      (savings / incomeValue) * 100;

    const expensePercentage =
      (expensesValue / incomeValue) * 100;

    setResult({
      income: incomeValue,
      expenses: expensesValue,
      savings: formatNumber(savings),
      savingsPercentage: formatNumber(savingsPercentage),
      expensePercentage: formatNumber(expensePercentage),
    });
  };

  const clearCalculator = () => {
    setIncome("");
    setExpenses("");
    setResult(null);
    setError("");
  };

  return (
    <div className="calculator-box">
      <h2>Income & Savings Calculator</h2>

      <p className="calculator-description">
        Calculate your savings, savings percentage, and
        expense percentage based on your income and expenses.
      </p>

      <div className="calculator-input-group">
        <label htmlFor="income">
          Income
        </label>

        <input
          id="income"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 50000"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
        />
      </div>

      <div className="calculator-input-group">
        <label htmlFor="expenses">
          Expenses
        </label>

        <input
          id="expenses"
          type="number"
          min="0"
          step="any"
          placeholder="e.g. 35000"
          value={expenses}
          onChange={(e) => setExpenses(e.target.value)}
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
            {result.savings}
          </div>

          <p>
            <strong>Income:</strong>{" "}
            {result.income}
          </p>

          <p>
            <strong>Expenses:</strong>{" "}
            {result.expenses}
          </p>

          <p>
            <strong>Savings:</strong>{" "}
            {result.savings}
          </p>

          <p>
            <strong>Savings Percentage:</strong>{" "}
            {result.savingsPercentage}%
          </p>

          <p>
            <strong>Expense Percentage:</strong>{" "}
            {result.expensePercentage}%
          </p>

          {result.savings < 0 && (
            <p>
              <strong>Note:</strong> Your expenses are greater
              than your income, resulting in a negative
              savings amount.
            </p>
          )}

          <h4>Formula</h4>

          <p>
            Savings = Income − Expenses
          </p>

          <p>
            Savings Percentage = (Savings ÷ Income) × 100
          </p>

          <p>
            Expense Percentage = (Expenses ÷ Income) × 100
          </p>

          <h4>Step-by-Step Solution</h4>

          <ol>
            <li>
              Income = {result.income}
            </li>

            <li>
              Expenses = {result.expenses}
            </li>

            <li>
              Savings = Income − Expenses
            </li>

            <li>
              Savings = {result.income} −{" "}
              {result.expenses} ={" "}
              {result.savings}
            </li>

            <li>
              Savings Percentage = (
              {result.savings} ÷{" "}
              {result.income}
              ) × 100
            </li>

            <li>
              Savings Percentage ={" "}
              {result.savingsPercentage}%
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default IncomeSavings;

