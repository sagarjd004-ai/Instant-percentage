import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
import "./App.css";
import { Routes, Route, Link } from "react-router-dom";
import QuestionDetail from "./QuestionDetail";
import MySubmissions from "./MySubmissions";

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
import SuccessivePercentage from "./calculators/SuccessivePercentage-temp";
import IncomeSavings from "./calculators/IncomeSavings";
import PercentageDifference from "./calculators/PercentageDifference";
import QuestionSolver from "./calculators/QuestionSolver";
import QuestionSelector from "./components/QuestionSelector";
import PracticeQuestions from "./PracticeQuestions";
import AdminDashboard from "./AdminDashboard";
import AdminDashboardLink from "./AdminDashboardLink";
import QuestionSearch from "./QuestionSearch";
import StudentQuestionForm from "./StudentQuestionForm";
import CommunityQuestions from "./CommunityQuestions";
import CommunityQuestionDetail from "./CommunityQuestionDetail";
import CommunityPage from "./CommunityPage";
import CommunityReportsAdmin from "./CommunityReportsAdmin";
import InternationalSettings from "./components/InternationalSettings";
import GuidedCalculator from "./components/GuidedCalculator";
import Auth from "./auth.jsx";
import TermsAndConditions from "./TermsAndConditions";
import PrivacyPolicy from "./PrivacyPolicy";
import CommunityGuidelines from "./CommunityGuidelines";
import ContactGrievance from "./ContactGrievance";
import CookieAdvertisingPolicy from "./CookieAdvertisingPolicy";

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("signup");
  const [currentUser, setCurrentUser] = useState(null);
  

  useEffect(() => {
  // Check the current login session
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error("Session check error:", error.message);
      return;
    }

    setCurrentUser(data.session?.user ?? null);
  });

  // Listen for login and logout changes
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setCurrentUser(session?.user ?? null);
  });

  return () => {
    subscription.unsubscribe();
  };
}, []);

  const [selectedCountry, setSelectedCountry] = useState({
    code: "IN",
    name: "India",
    currency: "₹",
    currencyCode: "INR",
    taxName: "GST"
  });

  const [selectedQuestionType, setSelectedQuestionType] =
    useState("");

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
        return <DiscountCalculator
        selectedCountry={selectedCountry}
        />;

      case "tax":
        return (
          <TaxCalculator
            selectedCountry={selectedCountry}
          />
        );

      case "profit-loss":
        return <ProfitLoss 
        selectedCountry={selectedCountry}
        />;

      case "marks":
        return <MarksPercentage 
        selectedCountry={selectedCountry}
        />;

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
            <p>
              Select a calculator above to start solving.
            </p>
          </div>
        );
    }
  };

  return (
     <Routes>

    <Route
      path="/terms-and-conditions"
      element={<TermsAndConditions />}
    />
    
    <Route
     path="/privacy-policy"
     element={<PrivacyPolicy />}
    />

    <Route
     path="/community-guidelines"
     element={<CommunityGuidelines />}
     />

     <Route
     path="/contact-grievance"
     element={<ContactGrievance />}
     />

     <Route
      path="/cookie-advertising"
      element={<CookieAdvertisingPolicy />}
     />
    <Route path="/admin" element={<AdminDashboard />} />
    <Route path="/admin" element={<AdminDashboard />} />
    
    <Route
  path="/admin/community-reports"
  element={<CommunityReportsAdmin />}
/>

    <Route
  path="/my-submissions"
  element={<MySubmissions />}
/>

<Route
  path="/community-question/:id"
  element={<CommunityQuestionDetail />}
/>

<Route
  path="/community"
  element={<CommunityPage />}
/>
    
    <Route
  path="/question/:id"
  element={<QuestionDetail />}
  />

   
        <Route
      path="/"
      element={
        <div>
 
      <header className="site-header">
      <div className="header-content">
      <img
      src="/instant-percentage-logo.png"
      alt="Instant Percentage"
      className="site-logo"
     />

     <div className="header-tagline">
      <h2>Instant Percentage</h2>
     </div>
          <p>
            Calculate percentages, discounts, tax, marks
            and more with simple step-by-step solutions.
          </p>
          
          <AdminDashboardLink />
         
        <div className="account-actions">
  {currentUser ? (
    <>
      <span className="account-welcome">
        Welcome, {currentUser.user_metadata?.display_name || currentUser.email}
      </span>
        
       <button
       className="account-signup-button"
       type="button"
       onClick={() => setShowAuth(true)}
>
       My Account
       </button>
       
             <Link
        to="/my-submissions"
        className="account-login-button"
      >
        My Submissions
      </Link>
      
      <button
        className="account-login-button"
        type="button"
        onClick={async () => {
          const { error } = await supabase.auth.signOut();

          if (error) {
            console.error("Sign out error:", error.message);
          } else {
            setShowAuth(false);
          }
        }}
      >
        Sign Out
      </button>
    </>
  ) : (
    <>
      <button
        className="account-login-button"
        type="button"
        onClick={() => {
          setAuthMode("login");
          setShowAuth(true);
        }}
      >
        Sign In
      </button>

      <button
        className="account-signup-button"
        type="button"
        onClick={() => {
          setAuthMode("signup");
          setShowAuth(true);
        }}
      >
        Sign Up
      </button>
    </>
  )}
</div>
        </div>
      </header>

            {showAuth && (
        <section className="auth-section">
          <button
            type="button"
            onClick={() => setShowAuth(false)}
          >
            Back to calculators
          </button>

          <Auth initialMode={authMode} />
        </section>
      )}

     

      <main className="main-content">
        {/* Country Section */}
        <section className="top-settings">
          <InternationalSettings
            onCountryChange={setSelectedCountry}
          />
        </section>

        {/* Question Type */}
        <section className="selector-section">
          <QuestionSelector
            onSelect={setSelectedQuestionType}
          />
        </section>
        
        {/* Selected Calculator */}
        <section className="calculator-area">
          {renderCalculator()}
        </section>
         
         {/* Ask Your Own Question */}
      <section className="question-solver-area">
      <div className="section-title">
      <h2>Ask Your Own Question</h2>
      <p>
      Type a simple percentage question and get
      the answer with steps.
      </p>
     </div>

  <QuestionSolver
    selectedCountry={selectedCountry}
    selectedQuestionType={selectedQuestionType}
  />
</section>
         
      {/* Question Search at Top */}
      <QuestionSearch />

      {/* Student Question Submission */}
     <section className="student-submission-section">
     <StudentQuestionForm />
     </section>

     {/* Ask the Community */}
     <CommunityQuestions />

         {/* Practice Questions - Search at Top */}
      {/* <section className="practice-section">
        <PracticeQuestions />
      </section> */}

        
      </main>
<footer className="site-footer">
  <p>
    © {new Date().getFullYear()} Percentage Solver
  </p>

  <div className="footer-links">
    <Link to="/terms-and-conditions">
      Terms &amp; Conditions
    </Link>

     <Link to="/privacy-policy">
    Privacy Policy
     </Link>

     <Link to="/community-guidelines">
     Community Guidelines
     </Link>

     <Link to="/contact-grievance">
      Contact &amp; Grievance
    </Link>

    <Link to="/cookie-advertising">
     Cookie &amp; Advertising
    </Link>
  </div>
</footer>

   </div>
  }
/>
  </Routes>
  );
}


export default App;