
import { useState } from "react";
import { Link } from "react-router-dom";

import PercentageOfNumber from "./calculators/PercentageOfNumber";
import PercentageIncrease from "./calculators/PercentageIncrease";
import PercentageDecrease from "./calculators/PercentageDecrease";
import DiscountCalculator from "./calculators/DiscountCalculator";
import TaxCalculator from "./calculators/TaxCalculator";
import ProfitLoss from "./calculators/ProfitLoss";
import MarksPercentage from "./calculators/MarksPercentage";
import DecimalToPercentage from "./calculators/DecimalToPercentage";
import FractionToPercentage from "./calculators/FractionToPercentage";
import FindOriginalNumber from "./calculators/FindOriginalNumber";
import SuccessivePercentage from "./calculators/SuccessivePercentage";
import IncomeSavings from "./calculators/IncomeSavings";
import PercentageDifference from "./calculators/PercentageDifference";

import QuestionSelector from "./components/QuestionSelector";
import InternationalSettings from "./components/InternationalSettings";

export default function MoreCalculators() {
  const [selectedCountry, setSelectedCountry] = useState({
    code: "IN",
    name: "India",
    currency: "₹",
    currencyCode: "INR",
    taxName: "GST"
  });

  const [selectedQuestionType, setSelectedQuestionType] = useState("");

  const renderCalculator = () => {
    switch (selectedQuestionType) {
      case "decimal-to-percentage":
        return <DecimalToPercentage />;

      case "fraction-to-Percentage":
        return <FractionToPercentage />;

      case "percentage":
        return <PercentageOfNumber />;

      case "increase":
        return <PercentageIncrease />;

      case "decrease":
        return <PercentageDecrease />;

      case "discount":
        return <DiscountCalculator selectedCountry={selectedCountry} />;

      case "tax":
        return <TaxCalculator selectedCountry={selectedCountry} />;

      case "profit-loss":
        return <ProfitLoss selectedCountry={selectedCountry} />;

      case "marks":
        return <MarksPercentage selectedCountry={selectedCountry} />;

      case "original-number":
        return <FindOriginalNumber />;

      case "successive":
        return <SuccessivePercentage />;

      case "income-savings":
        return <IncomeSavings />;

      case "percentage-difference":
        return <PercentageDifference />;

      default:
        return (
          <div className="calculator-placeholder">
            <p>Select a calculator above to start solving.</p>
          </div>
        );
    }
  };

  return (
    <div className="more-calculators-page">

      <header className="site-header">
        <div className="header-content">
          <h1>More Calculators</h1>
          <p>
            Explore our percentage calculators and solve
            different mathematical problems step by step.
          </p>

          <Link to="/" className="account-login-button">
            Back to Homepage
          </Link>
        </div>
      </header>

      <main className="main-content">

        <section className="top-settings">
          <InternationalSettings
            onCountryChange={setSelectedCountry}
          />
        </section>

        <section className="selector-section">
          <QuestionSelector
            onSelect={setSelectedQuestionType}
          />
        </section>

        <section className="calculator-area">
          {renderCalculator()}
        </section>

      </main>
    </div>
  );
}
