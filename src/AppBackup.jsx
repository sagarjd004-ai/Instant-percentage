// import { useEffect, useState } from "react";
// import "./App.css";

// const questions = [
//   {
//     id: 1,
//     topic: "Percentage Basics",
//     difficulty: "Beginner",
//     question: "What is 25% of 200?",
//     answer: 50,
//     formula: "Percentage of a number = (Percentage / 100) × Number",
//     hint: "First convert 25% into 25/100.",
//     steps: [
//       "Write 25% as 25/100.",
//       "Multiply: (25/100) × 200.",
//       "25 × 2 = 50.",
//       "Therefore, 25% of 200 = 50."
//     ]
//   },
//   {
//     id: 2,
//     topic: "Fraction to Percentage",
//     difficulty: "Beginner",
//     question: "Convert 3/4 into a percentage.",
//     answer: 75,
//     formula: "Percentage = Fraction × 100",
//     hint: "Multiply the fraction by 100.",
//     steps: [
//       "Given fraction = 3/4.",
//       "Percentage = (3/4) × 100.",
//       "3 × 25 = 75.",
//       "Therefore, 3/4 = 75%."
//     ]
//   },
//   {
//     id: 3,
//     topic: "Decimal to Percentage",
//     difficulty: "Beginner",
//     question: "Convert 0.45 into a percentage.",
//     answer: 45,
//     formula: "Percentage = Decimal × 100",
//     hint: "Multiply the decimal by 100.",
//     steps: [
//       "Given decimal = 0.45.",
//       "Percentage = 0.45 × 100.",
//       "0.45 × 100 = 45.",
//       "Therefore, 0.45 = 45%."
//     ]
//   },
//   {
//     id: 4,
//     topic: "Percentage Increase",
//     difficulty: "Easy",
//     question: "A student's marks increased from 60 to 75. Find the percentage increase.",
//     answer: 25,
//     formula: "Percentage Increase = ((New Value - Original Value) / Original Value) × 100",
//     hint: "First find how many marks increased.",
//     steps: [
//       "Original marks = 60.",
//       "New marks = 75.",
//       "Increase = 75 - 60 = 15.",
//       "Percentage Increase = (15/60) × 100.",
//       "Percentage Increase = 25%."
//     ]
//   },
//   {
//     id: 5,
//     topic: "Percentage Decrease",
//     difficulty: "Easy",
//     question: "The price of a product decreased from ₹1000 to ₹800. Find the percentage decrease.",
//     answer: 20,
//     formula: "Percentage Decrease = ((Original Value - New Value) / Original Value) × 100",
//     hint: "Find the decrease first.",
//     steps: [
//       "Original price = ₹1000.",
//       "New price = ₹800.",
//       "Decrease = 1000 - 800 = ₹200.",
//       "Percentage Decrease = (200/1000) × 100.",
//       "Percentage Decrease = 20%."
//     ]
//   },
//   {
//     id: 6,
//     topic: "Find the Original Number",
//     difficulty: "Easy",
//     question: "25% of a number is 50. Find the number.",
//     answer: 200,
//     formula: "Number = Given Value × 100 / Percentage",
//     hint: "If 25% is 50, calculate what 100% is.",
//     steps: [
//       "25% of the number = 50.",
//       "Number = (50 × 100) / 25.",
//       "Number = 5000 / 25.",
//       "Number = 200."
//     ]
//   },
//   {
//     id: 7,
//     topic: "Successive Percentage",
//     difficulty: "Medium",
//     question: "A price increases by 10% and then by 20%. Find the final percentage increase.",
//     answer: 32,
//     formula: "Net Increase = a + b + (a × b / 100)",
//     hint: "Use the successive percentage formula.",
//     steps: [
//       "First increase = 10%.",
//       "Second increase = 20%.",
//       "Net increase = 10 + 20 + (10 × 20)/100.",
//       "Net increase = 30 + 2.",
//       "Net increase = 32%."
//     ]
//   },
//   {
//     id: 8,
//     topic: "Percentage More and Less",
//     difficulty: "Medium",
//     question: "A is 25% more than B. By what percentage is B less than A?",
//     answer: 20,
//     formula: "Percentage Less = Difference / Larger Value × 100",
//     hint: "Assume B = 100.",
//     steps: [
//       "Assume B = 100.",
//       "A is 25% more, so A = 125.",
//       "Difference = 125 - 100 = 25.",
//       "Percentage B is less than A = (25/125) × 100.",
//       "Answer = 20%."
//     ]
//   },
//   {
//     id: 9,
//     topic: "Marks Percentage",
//     difficulty: "Easy",
//     question: "A student scored 360 marks out of 500. Find the percentage.",
//     answer: 72,
//     formula: "Percentage = (Obtained Marks / Total Marks) × 100",
//     hint: "Divide obtained marks by total marks and multiply by 100.",
//     steps: [
//       "Obtained marks = 360.",
//       "Total marks = 500.",
//       "Percentage = (360/500) × 100.",
//       "Percentage = 0.72 × 100.",
//       "Answer = 72%."
//     ]
//   },
//   {
//     id: 10,
//     topic: "Pass and Fail",
//     difficulty: "Medium",
//     question: "Passing marks are 40% of 500. Find the passing marks.",
//     answer: 200,
//     formula: "Passing Marks = (Passing Percentage / 100) × Total Marks",
//     hint: "Find 40% of 500.",
//     steps: [
//       "Passing percentage = 40%.",
//       "Total marks = 500.",
//       "Passing marks = (40/100) × 500.",
//       "Passing marks = 200."
//     ]
//   },
//   {
//     id: 11,
//     topic: "Discount",
//     difficulty: "Easy",
//     question: "A product costs ₹2000 and has a 15% discount. Find the discount amount.",
//     answer: 300,
//     formula: "Discount = (Discount Percentage / 100) × Original Price",
//     hint: "Find 15% of ₹2000.",
//     steps: [
//       "Original price = ₹2000.",
//       "Discount = 15%.",
//       "Discount amount = (15/100) × 2000.",
//       "Discount amount = ₹300."
//     ]
//   },
//   {
//     id: 12,
//     topic: "Income and Savings",
//     difficulty: "Medium",
//     question: "A person spends 70% of their income and saves ₹9000. Find their total income.",
//     answer: 30000,
//     formula: "Income = Savings × 100 / Savings Percentage",
//     hint: "If 70% is spent, calculate the percentage saved.",
//     steps: [
//       "Spent = 70%.",
//       "Saved = 100% - 70% = 30%.",
//       "30% of income = ₹9000.",
//       "Income = (9000 × 100) / 30.",
//       "Income = ₹30,000."
//     ]
//   },
//   {
//     id: 13,
//     topic: "Price and Consumption",
//     difficulty: "Hard",
//     question: "The price of a product increases by 25%. By what percentage should consumption decrease to keep expenditure the same?",
//     answer: 20,
//     formula: "Required Decrease = Increase / (100 + Increase) × 100",
//     hint: "Use 25 / 125 × 100.",
//     steps: [
//       "Price increase = 25%.",
//       "Required decrease = 25/(100 + 25) × 100.",
//       "Required decrease = 25/125 × 100.",
//       "Required decrease = 20%."
//     ]
//   }
// ];

// function App() {
//   const [currentQuestion, setCurrentQuestion] = useState(questions[0]);
//   const [selectedTopic, setSelectedTopic] = useState("All");
//   const [selectedDifficulty, setSelectedDifficulty] = useState("All");

//   const [userAnswer, setUserAnswer] = useState("");
//   const [result, setResult] = useState(null);
//   const [showSolution, setShowSolution] = useState(false);
//   const [showHint, setShowHint] = useState(false);

//   const [score, setScore] = useState(0);
//   const [attempts, setAttempts] = useState(0);

//   const [solutionName, setSolutionName] = useState("");
//   const [communitySolution, setCommunitySolution] = useState("");
//   const [communitySolutions, setCommunitySolutions] = useState([]);

//   const topics = ["All", ...new Set(questions.map((q) => q.topic))];
//   const difficulties = [
//     "All",
//     ...new Set(questions.map((q) => q.difficulty))
//   ];

//   useEffect(() => {
//     const savedSolutions = localStorage.getItem("communitySolutions");

//     if (savedSolutions) {
//       setCommunitySolutions(JSON.parse(savedSolutions));
//     }
//   }, []);

//   useEffect(() => {
//     localStorage.setItem(
//       "communitySolutions",
//       JSON.stringify(communitySolutions)
//     );
//   }, [communitySolutions]);

//   const getFilteredQuestions = () => {
//     return questions.filter((question) => {
//       const topicMatch =
//         selectedTopic === "All" || question.topic === selectedTopic;

//       const difficultyMatch =
//         selectedDifficulty === "All" ||
//         question.difficulty === selectedDifficulty;

//       return topicMatch && difficultyMatch;
//     });
//   };

//   const getRandomQuestion = () => {
//     const filteredQuestions = getFilteredQuestions();

//     if (filteredQuestions.length === 0) {
//       return;
//     }

//     let randomQuestion =
//       filteredQuestions[
//         Math.floor(Math.random() * filteredQuestions.length)
//       ];

//     if (filteredQuestions.length > 1) {
//       while (randomQuestion.id === currentQuestion.id) {
//         randomQuestion =
//           filteredQuestions[
//             Math.floor(Math.random() * filteredQuestions.length)
//           ];
//       }
//     }

//     setCurrentQuestion(randomQuestion);
//     resetQuestion();
//   };

//   const resetQuestion = () => {
//     setUserAnswer("");
//     setResult(null);
//     setShowSolution(false);
//     setShowHint(false);
//     setSolutionName("");
//     setCommunitySolution("");
//   };

//   const checkAnswer = () => {
//     if (userAnswer.trim() === "") {
//       setResult("Please enter an answer.");
//       return;
//     }

//     const enteredAnswer = parseFloat(userAnswer);

//     setAttempts((previous) => previous + 1);

//     if (Math.abs(enteredAnswer - currentQuestion.answer) < 0.0001) {
//       setResult("correct");
//       setScore((previous) => previous + 1);
//       setShowSolution(true);
//     } else {
//       setResult("wrong");
//       setShowSolution(true);
//     }
//   };

//   const submitCommunitySolution = (event) => {
//     event.preventDefault();

//     if (
//       solutionName.trim() === "" ||
//       communitySolution.trim() === ""
//     ) {
//       alert("Please enter your name and solution.");
//       return;
//     }

//     const newSolution = {
//       id: Date.now(),
//       questionId: currentQuestion.id,
//       name: solutionName,
//       solution: communitySolution,
//       date: new Date().toLocaleDateString()
//     };

//     setCommunitySolutions((previous) => [
//       newSolution,
//       ...previous
//     ]);

//     setSolutionName("");
//     setCommunitySolution("");
//   };

//   const currentQuestionSolutions = communitySolutions.filter(
//     (solution) => solution.questionId === currentQuestion.id
//   );

//   const accuracy =
//     attempts === 0
//       ? 0
//       : ((score / attempts) * 100).toFixed(0);

//   return (
//     <div className="app">
//       <header className="header">
//         <div>
//           <h1>Percentage Practice</h1>
//           <p>
//             Learn Percentage • Practice Daily • Solve Step by Step
//           </p>
//         </div>

//         <div className="score-box">
//           <div>
//             <span>Score</span>
//             <strong>{score}</strong>
//           </div>

//           <div>
//             <span>Attempts</span>
//             <strong>{attempts}</strong>
//           </div>

//           <div>
//             <span>Accuracy</span>
//             <strong>{accuracy}%</strong>
//           </div>
//         </div>
//       </header>

//       <main className="container">
//         <section className="filters">
//           <div className="filter-group">
//             <label>Choose Topic</label>

//             <select
//               value={selectedTopic}
//               onChange={(event) => {
//                 setSelectedTopic(event.target.value);
//               }}
//             >
//               {topics.map((topic) => (
//                 <option key={topic} value={topic}>
//                   {topic}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="filter-group">
//             <label>Difficulty</label>

//             <select
//               value={selectedDifficulty}
//               onChange={(event) => {
//                 setSelectedDifficulty(event.target.value);
//               }}
//             >
//               {difficulties.map((difficulty) => (
//                 <option key={difficulty} value={difficulty}>
//                   {difficulty}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <button
//             className="new-question-btn"
//             onClick={getRandomQuestion}
//           >
//             Get Question
//           </button>
//         </section>

//         <section className="question-card">
//           <div className="question-top">
//             <span className="badge">
//               {currentQuestion.topic}
//             </span>

//             <span className="difficulty">
//               {currentQuestion.difficulty}
//             </span>
//           </div>

//           <h2>Daily Percentage Question</h2>

//           <p className="question">
//             {currentQuestion.question}
//           </p>

//           <div className="answer-area">
//             <input
//               type="number"
//               value={userAnswer}
//               onChange={(event) =>
//                 setUserAnswer(event.target.value)
//               }
//               placeholder="Enter your answer"
//               onKeyDown={(event) => {
//                 if (event.key === "Enter") {
//                   checkAnswer();
//                 }
//               }}
//             />

//             <button onClick={checkAnswer}>
//               Check Answer
//             </button>
//           </div>

//           {result === "correct" && (
//             <div className="result correct">
//               🎉 Correct! Excellent work.
//             </div>
//           )}

//           {result === "wrong" && (
//             <div className="result wrong">
//               ❌ Incorrect. Don't worry—check the solution below.
//             </div>
//           )}

//           {result === "Please enter an answer." && (
//             <div className="result warning">
//               Please enter an answer first.
//             </div>
//           )}

//           <div className="action-buttons">
//             <button
//               className="secondary-btn"
//               onClick={() => setShowHint(!showHint)}
//             >
//               {showHint ? "Hide Hint" : "Show Hint"}
//             </button>

//             <button
//               className="secondary-btn"
//               onClick={() =>
//                 setShowSolution(!showSolution)
//               }
//             >
//               {showSolution
//                 ? "Hide Solution"
//                 : "Show Solution"}
//             </button>
//           </div>

//           {showHint && (
//             <div className="hint-box">
//               <strong>Hint:</strong> {currentQuestion.hint}
//             </div>
//           )}

//           {showSolution && (
//             <div className="solution-box">
//               <h3>Step-by-Step Solution</h3>

//               <div className="formula">
//                 <strong>Formula:</strong>
//                 <p>{currentQuestion.formula}</p>
//               </div>

//               <ol>
//                 {currentQuestion.steps.map((step, index) => (
//                   <li key={index}>{step}</li>
//                 ))}
//               </ol>

//               <div className="final-answer">
//                 Final Answer: {currentQuestion.answer}
//               </div>
//             </div>
//           )}

//           <button
//             className="next-question-btn"
//             onClick={getRandomQuestion}
//           >
//             Next Question →
//           </button>
//         </section>

//         <section className="community-section">
//           <div className="section-heading">
//             <h2>Community Solutions</h2>

//             <p>
//               Solve the question your own way and share
//               your step-by-step method with other students.
//             </p>
//           </div>

//           <form
//             className="solution-form"
//             onSubmit={submitCommunitySolution}
//           >
//             <input
//               type="text"
//               placeholder="Your name"
//               value={solutionName}
//               onChange={(event) =>
//                 setSolutionName(event.target.value)
//               }
//             />

//             <textarea
//               placeholder="Write your step-by-step solution here..."
//               value={communitySolution}
//               onChange={(event) =>
//                 setCommunitySolution(event.target.value)
//               }
//               rows="6"
//             />

//             <button type="submit">
//               Post My Solution
//             </button>
//           </form>

//           <div className="solutions-list">
//             <h3>
//               Student Solutions (
//               {currentQuestionSolutions.length})
//             </h3>

//             {currentQuestionSolutions.length === 0 ? (
//               <div className="empty-solutions">
//                 No student solution has been posted yet.
//                 Be the first to share your method!
//               </div>
//             ) : (
//               currentQuestionSolutions.map((solution) => (
//                 <article
//                   className="student-solution"
//                   key={solution.id}
//                 >
//                   <div className="student-solution-header">
//                     <strong>{solution.name}</strong>
//                     <span>{solution.date}</span>
//                   </div>

//                   <p>{solution.solution}</p>
//                 </article>
//               ))
//             )}
//           </div>
//         </section>
//       </main>

//       <footer>
//         <p>
//           Percentage Practice Platform — Learn, Practice,
//           Solve and Share.
//         </p>
//       </footer>
//     </div>
//   );
// }

// export default App;