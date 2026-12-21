import { useState, useEffect, lazy, Suspense } from "react";
import { supabase } from "./lib/supabase.js";
import "./App.css";
import { Routes, Route, Link, useLocation } from "react-router-dom";
const QuestionDetail = lazy(() => import("./QuestionDetail"));
const MySubmissions = lazy(() => import("./MySubmissions"));


const PercentageOfNumber = lazy(() => import("./calculators/PercentageOfNumber"));
const PercentageIncrease = lazy(() => import("./calculators/PercentageIncrease"));
const PercentageDecrease = lazy(() => import("./calculators/PercentageDecrease"));
const DiscountCalculator = lazy(() => import("./calculators/DiscountCalculator"));
const TaxCalculator = lazy(() => import("./calculators/TaxCalculator"));
const ProfitLoss = lazy(() => import("./calculators/ProfitLoss"));
const MarksPercentage = lazy(() => import("./calculators/MarksPercentage"));
const DecimalToPercentage = lazy(() => import("./calculators/DecimalToPercentage"));
const FractionToPercentage = lazy(() => import("./calculators/FractionToPercentage"));
const FindOriginalNumber = lazy(() => import("./calculators/FindOriginalNumber"));
const SuccessivePercentage = lazy(() => import("./calculators/SuccessivePercentage-temp"));
const IncomeSavings = lazy(() => import("./calculators/IncomeSavings"));
const PercentageDifference = lazy(() => import("./calculators/PercentageDifference"));

// import QuestionSolver from "./calculators/QuestionSolver";
import QuestionSelector from "./components/QuestionSelector";
const AdminDashboard = lazy(() => import("./AdminDashboard"));
import AdminDashboardLink from "./AdminDashboardLink";
import CommunityQuestions from "./CommunityQuestions";
const CommunityQuestionDetail = lazy(() => import("./CommunityQuestionDetail"));
const CommunityPage = lazy(() => import("./CommunityPage"));
const CommunityReportsAdmin = lazy(() => import("./CommunityReportsAdmin"));

import InternationalSettings from "./components/InternationalSettings";
const Auth = lazy(() => import("./auth.jsx"));
const TermsAndConditions = lazy(() => import("./TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./PrivacyPolicy"));
const CommunityGuidelines = lazy(() => import("./CommunityGuidelines"));
const ContactGrievance = lazy(() => import("./ContactGrievance"));
const CookieAdvertisingPolicy = lazy(() => import("./CookieAdvertisingPolicy"));

function App() {
  const location = useLocation();
useEffect(() => {
  const privatePaths = [
    "/admin",
    "/my-submissions"
  ];

  const isPrivatePage = privatePaths.some(
    (path) =>
      location.pathname === path ||
      location.pathname.startsWith(path + "/")
  );

  let canonical = document.querySelector(
    'link[rel="canonical"]'
  );

  if (isPrivatePage) {
    if (canonical) {
      canonical.remove();
    }
    return;
  }

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }

  canonical.setAttribute(
    "href",
    `https://instantpercentage.com${location.pathname}`
  );
  
}, [location.pathname]);

  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("signup");
  const [currentUser, setCurrentUser] = useState(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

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
  <Suspense fallback={<p>Loading page...</p>}>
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
        <div className="header-brand">
  <img
    src="/instant-percentage-logo.png"
    alt="Instant Percentage"
    className="site-logo"
  />

  <div className="header-tagline">
    <h2>Instant Percentage</h2>
  </div>
</div>
          
          <AdminDashboardLink />
         
        <div className="account-actions">
  {currentUser ? (
    <>
      {!isPasswordRecovery && (
  <span className="account-welcome">
    Welcome, {currentUser.user_metadata?.display_name || currentUser.email}
  </span>
)}
        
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
      <section
  className="auth-section"
  style={{ display: showAuth ? "block" : "none" }}
>
  <button
    type="button"
    onClick={() => setShowAuth(false)}
  >
    Back to calculators
  </button>

 <Auth
  key={authMode}
  initialMode={authMode}
  onPasswordRecovery={() => {
    setIsPasswordRecovery(true);
    setShowAuth(true);
  }}
  onPasswordRecoveryComplete={() => {
    setIsPasswordRecovery(false);
  }}
/>
</section>
      

     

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
        <Suspense fallback={<p className="calculator-loading">Loading calculator...</p>}>
        {renderCalculator()}
        </Suspense>
        </section>


     
     {/* Ask the Community */}
     <CommunityQuestions />

         {/* Practice Questions - Search at Top */}
      {/* <section className="practice-section">
        <PracticeQuestions />
      </section> */}
     
     {/* Frequently Asked Questions */}
<section className="faq-section">
  <h2>Frequently Asked Questions</h2>

  <div className="faq-item">
    <h3>How do I calculate a percentage of a number?</h3>
    <p>
      Multiply the number by the percentage and divide the result by 100.
      For example, 20% of 500 is (500 × 20) ÷ 100 = 100.
    </p>
  </div>

  <div className="faq-item">
    <h3>How do I calculate percentage increase?</h3>
    <p>
      Subtract the original value from the new value, divide the difference
      by the original value, and multiply by 100.
    </p>
  </div>

  <div className="faq-item">
    <h3>How do I calculate percentage decrease?</h3>
    <p>
      Subtract the new value from the original value, divide the difference
      by the original value, and multiply by 100.
    </p>
  </div>

  <div className="faq-item">
    <h3>How do I calculate a discount?</h3>
    <p>
      Multiply the marked price by the discount percentage and divide by 100.
      Subtract the discount amount from the marked price to find the final price.
    </p>
  </div>

  <div className="faq-item">
    <h3>How do I calculate my marks percentage?</h3>
    <p>
      Divide the marks obtained by the total possible marks and multiply by 100.
    </p>
  </div>

  <div className="faq-item">
    <h3>How do I calculate GST?</h3>
    <p>
      Multiply the taxable amount by the GST rate and divide by 100
      to calculate the GST amount.
    </p>
  </div>
</section>
        
      </main>
<footer className="site-footer">
  <p>
    © {new Date().getFullYear()} instant Percentage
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
  </Suspense>
);
}


export default App;