

import { useState } from "react";

function QuestionSelector({ onSelect }) {
  const [selectedType, setSelectedType] = useState("");

  const questionTypes = [
    { id: "percentage", name: "Percentage" },
    { id: "increase", name: "Percentage Increase" },
    { id: "decrease", name: "Percentage Decrease" },
    { id: "discount", name: "Discount" },
    { id: "profit-loss", name: "Profit & Loss" },
    { id: "tax", name: "Tax" },
    { id: "marks", name: "Marks Percentage" },
    { id: "original-number", name: "Find Original Number" },
    { id: "successive", name: "Successive Percentage" },
    { id: "income-savings", name: "Income & Savings" },
    { id: "percentage-difference", name: "Percentage Difference" },
    { id: "decimal-to-percentage", name: "Decimal to Percentage" },
    { id: "fraction-to-Percentage", name: "Fraction to Percentage" }
  ];

  const handleSelect = (type) => {
    setSelectedType(type);
    if (onSelect) {
      onSelect(type);
    }
  };

  return (
    <div className="question-selector">
      <div className="question-selector-heading">
        <label htmlFor="calculator-select">More Calculators</label>
        <p>Choose a calculator to get started.</p>
      </div>

      <select
        id="calculator-select"
        value={selectedType}
        onChange={(e) => handleSelect(e.target.value)}
      >
        <option value="">Select a calculator</option>

        {questionTypes.map((type) => (
          <option key={type.id} value={type.id}>
            {type.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default QuestionSelector;
