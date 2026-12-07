import { useState } from "react";

const defaultCountry = {
  code: "IN",
  name: "India",
  currency: "₹",
  currencyCode: "INR",
  taxName: "GST",
};

function QuestionSolver({
  selectedCountry = defaultCountry,
}) {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const currency = selectedCountry?.currency || "₹";
  const taxName = selectedCountry?.taxName || "GST";

  // =========================================================
  // GENERAL HELPERS
  // =========================================================

  const extractNumbers = (text) => {
    const matches =
      text.match(/-?\d+(?:,\d{3})*(?:\.\d+)?/g) || [];

    return matches.map((value) =>
      Number(value.replace(/,/g, ""))
    );
  };

  const formatNumber = (number) => {
    if (!Number.isFinite(number)) {
      return "0";
    }

    return number.toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });
  };

  const formatMoney = (number) => {
    return `${currency}${formatNumber(number)}`;
  };

  const cleanText = (text) => {
    return text
      .toLowerCase()
      .replace(/[?$£€₹]/g, "")
      .replace(/,/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const containsAny = (text, words) => {
    return words.some((word) =>
      text.includes(word)
    );
  };

 const getPercentage = (text) => {
  const match = text.match(
    /(-?\d+(?:\.\d+)?)\s*(?:%|percent|percentage)/
  );

  return match ? Number(match[1]) : null;
};

  const validateNumbers = (numbers) => {
    if (!numbers.length) {
      return {
        valid: false,
        message:
          "Please enter at least one number.",
      };
    }

    if (
      numbers.some(
        (number) => !Number.isFinite(number)
      )
    ) {
      return {
        valid: false,
        message:
          "One or more numbers are invalid.",
      };
    }

    return {
      valid: true,
      message: "",
    };
  };

  const setSuccess = (
    title,
    answer,
    steps,
    extra = {}
  ) => {
    setResult({
      title,
      answer,
      steps,
      ...extra,
    });

    setError("");
  };

  // =========================================================
  // 1. INCOME & SAVINGS
  // =========================================================
const solveIncomeSavings = (
  text,
  numbers
) => {
  const hasIncome = containsAny(text, [
    "income",
    "salary",
    "take home",
    "take-home",
    "earn",
    "earnings",
    "monthly pay",
    "monthly salary",
    "net pay",
    "net income",
    "paycheck",
  ]);

  const hasSavings = containsAny(text, [
    "saving",
    "savings",
    "save",
    "investment",
    "investments",
    "invest",
  ]);

  const hasBudgetRule =
    text.includes("50/30/20") ||
    text.includes("50 30 20") ||
    text.includes("50-30-20") ||
    text.includes("50 / 30 / 20") ||
    (
      text.includes("50 percent") &&
      text.includes("30 percent") &&
      text.includes("20 percent")
    );

  if (
    !hasIncome &&
    !hasSavings &&
    !hasBudgetRule
  ) {
    return false;
  }

  if (numbers.length === 0) {
    return false;
  }

  // -------------------------------------------------------
  // 50 / 30 / 20 RULE
  // -------------------------------------------------------

  if (hasBudgetRule) {
    const income =
      numbers.find((number) => number >= 100) ||
      numbers[0];

    let percentage = 20;

    if (
      containsAny(text, [
        "needs",
        "necessities",
        "necessary expenses",
        "essential expenses",
      ])
    ) {
      percentage = 50;
    } else if (
      containsAny(text, [
        "wants",
        "non essential",
        "non-essential",
        "discretionary",
      ])
    ) {
      percentage = 30;
    } else if (hasSavings) {
      percentage = 20;
    }

    const amount =
      (income * percentage) / 100;

    let category =
      "savings and investments";

    if (percentage === 50) {
      category = "needs";
    } else if (percentage === 30) {
      category = "wants";
    }

    setSuccess(
      "50/30/20 Budget Rule",
      formatMoney(amount),
      [
        `Monthly net income = ${formatMoney(income)}`,
        `The 50/30/20 rule allocates ${percentage}% to ${category}.`,
        `${formatMoney(income)} × ${percentage} ÷ 100 = ${formatMoney(amount)}`,
        `Therefore, the amount allocated to ${category} is ${formatMoney(amount)}.`,
      ],
      {
        percentage,
        category,
      }
    );

    return true;
  }

  // -------------------------------------------------------
  // SAVE THE REST / REMAINING SAVINGS
  // -------------------------------------------------------

  const asksRemainingSavings =
    containsAny(text, [
      "save the rest",
      "saves the rest",
      "saving the rest",
      "remaining amount",
      "remaining savings",
      "remaining saving",
      "rest of the income",
      "rest of my income",
      "how much remains",
      "how much is left",
      "leftover savings",
    ]);

  if (asksRemainingSavings) {
    const spendingPercentage =
      getPercentage(text);

    const income = numbers.find(
      (number) =>
        number !== spendingPercentage &&
        number > 0
    );

    if (
      income !== undefined &&
      spendingPercentage !== null &&
      spendingPercentage >= 0 &&
      spendingPercentage <= 100
    ) {
      const savingPercentage =
        100 - spendingPercentage;

      const savings =
        (income * savingPercentage) / 100;

      setSuccess(
        "Income & Savings",
        formatMoney(savings),
        [
          `Monthly income = ${formatMoney(income)}`,
          `Amount spent = ${spendingPercentage}%`,
          `Savings percentage = 100% − ${spendingPercentage}% = ${savingPercentage}%`,
          `${formatMoney(income)} × ${savingPercentage} ÷ 100 = ${formatMoney(savings)}`,
          `Therefore, the remaining savings amount is ${formatMoney(savings)}.`,
        ],
        {
          income,
          spendingPercentage,
          savingPercentage,
          savings,
        }
      );

      return true;
    }

    return false;
  }

  // -------------------------------------------------------
  // EXPLICIT SAVINGS PERCENTAGE
  // -------------------------------------------------------

  if (hasSavings) {
    const percentage =
      getPercentage(text);

    if (
      percentage !== null &&
      percentage >= 0 &&
      percentage <= 100
    ) {
      const income = numbers.find(
        (number) =>
          number !== percentage &&
          number > 100
      );

      if (income !== undefined) {
        const savings =
          (income * percentage) / 100;

        setSuccess(
          "Income & Savings",
          formatMoney(savings),
          [
            `Monthly income = ${formatMoney(income)}`,
            `Savings/investment percentage = ${percentage}%`,
            `${formatMoney(income)} × ${percentage} ÷ 100 = ${formatMoney(savings)}`,
            `Therefore, the savings/investment amount is ${formatMoney(savings)}.`,
          ],
          {
            income,
            percentage,
            savings,
          }
        );

        return true;
      }
    }
  }

  return false;
};


  // =========================================================
  // 2. DISCOUNT
  // =========================================================

 
const solveDiscount = (
  text,
  numbers
) => {
  const hasDiscount = containsAny(text, [
    "discount",
    "discounted",
    "off",
    "on sale",
    "sale price",
    "sale for",
    "marked down",
    "price reduction",
    "reduced price",
  ]);

  if (
    !hasDiscount ||
    numbers.length < 2
  ) {
    return false;
  }

  let percentage = getPercentage(text);

  if (percentage === null) {
    percentage =
      numbers.find(
        (number) =>
          number >= 0 &&
          number <= 100
      ) ?? null;
  }

  if (percentage === null) {
    return false;
  }

  const priceCandidates = numbers.filter(
    (number) =>
      number !== percentage &&
      number > percentage
  );

  if (priceCandidates.length === 0) {
    return false;
  }

  const originalPrice = priceCandidates[0];

  const discountAmount =
    (originalPrice * percentage) / 100;

  const finalPrice =
    originalPrice - discountAmount;

  const asksDiscountAmount =
    containsAny(text, [
      "discount amount",
      "how much is the discount",
      "amount of discount",
      "how much discount",
    ]);

  const asksBoth =
    (
      text.includes("both") &&
      asksDiscountAmount &&
      containsAny(text, [
        "final price",
        "sale price",
        "final amount",
      ])
    ) ||
    containsAny(text, [
      "discount amount and final",
      "discount and final",
      "discount amount plus final",
      "discount amount as well as final",
    ]);

  if (asksBoth) {
    setSuccess(
      "Discount Amount and Final Price",
      `${formatMoney(discountAmount)} discount; ${formatMoney(finalPrice)} final price`,
      [
        `Original price = ${formatMoney(originalPrice)}`,
        `Discount = ${percentage}%`,
        `Discount amount = ${formatMoney(originalPrice)} × ${percentage} ÷ 100`,
        `Discount amount = ${formatMoney(discountAmount)}`,
        `Final price = ${formatMoney(originalPrice)} − ${formatMoney(discountAmount)}`,
        `Final price = ${formatMoney(finalPrice)}`,
      ],
      {
        percentage,
        originalPrice,
        discountAmount,
        finalPrice,
      }
    );

    return true;
  }

  if (asksDiscountAmount) {
    setSuccess(
      "Discount",
      formatMoney(discountAmount),
      [
        `Original price = ${formatMoney(originalPrice)}`,
        `Discount = ${percentage}%`,
        `${formatMoney(originalPrice)} × ${percentage} ÷ 100 = ${formatMoney(discountAmount)}`,
        `Therefore, the discount amount is ${formatMoney(discountAmount)}.`,
      ],
      {
        percentage,
        originalPrice,
        discountAmount,
        finalPrice,
      }
    );
  } else {
    setSuccess(
      "Discount",
      formatMoney(finalPrice),
      [
        `Original price = ${formatMoney(originalPrice)}`,
        `Discount = ${percentage}%`,
        `Discount amount = ${formatMoney(originalPrice)} × ${percentage} ÷ 100 = ${formatMoney(discountAmount)}`,
        `Final price = ${formatMoney(originalPrice)} − ${formatMoney(discountAmount)}`,
        `Therefore, the final sale price is ${formatMoney(finalPrice)}.`,
      ],
      {
        percentage,
        originalPrice,
        discountAmount,
        finalPrice,
      }
    );
  }

  return true;
};

  // =========================================================
  // 3. TAX
  // =========================================================
const solveTax = (
  text,
  numbers
) => {
  const hasTax = containsAny(text, [
    "tax",
    "gst",
    "vat",
    "sales tax",
    "tax rate",
    "sales-tax",
  ]);

  if (
    !hasTax ||
    numbers.length < 2
  ) {
    return false;
  }

  const percentage =
    numbers.find(
      (number) =>
        number >= 0 &&
        number <= 100
    );

  if (percentage === undefined) {
    return false;
  }

  const amountCandidates =
    numbers.filter(
      (number) =>
        number !== percentage &&
        number > percentage
    );

  if (amountCandidates.length === 0) {
    return false;
  }

  const amount =
    amountCandidates[0];

  const taxAmount =
    (amount * percentage) / 100;

  const finalAmount =
    amount + taxAmount;

  const asksBoth =
    containsAny(text, [
      "tax amount and final",
      "tax and final",
      "tax amount plus final",
      "tax amount as well as final",
    ]);

  const asksFinalAmount =
    containsAny(text, [
      "total",
      "including",
      "final amount",
      "final price",
      "total price",
      "price including",
      "amount including",
    ]);

  if (asksBoth) {
    setSuccess(
      `${taxName} Amount and Final Amount`,
      `${formatMoney(taxAmount)} tax; ${formatMoney(finalAmount)} final amount`,
      [
        `Original amount = ${formatMoney(amount)}`,
        `${taxName} rate = ${percentage}%`,
        `${taxName} amount = ${formatMoney(amount)} × ${percentage} ÷ 100`,
        `${taxName} amount = ${formatMoney(taxAmount)}`,
        `Final amount = ${formatMoney(amount)} + ${formatMoney(taxAmount)}`,
        `Final amount = ${formatMoney(finalAmount)}`,
      ],
      {
        percentage,
        taxAmount,
        finalAmount,
      }
    );

    return true;
  }

  if (asksFinalAmount) {
    setSuccess(
      `${taxName} / Tax`,
      formatMoney(finalAmount),
      [
        `Original amount = ${formatMoney(amount)}`,
        `${taxName} rate = ${percentage}%`,
        `Tax amount = ${formatMoney(amount)} × ${percentage} ÷ 100 = ${formatMoney(taxAmount)}`,
        `Final amount = ${formatMoney(amount)} + ${formatMoney(taxAmount)}`,
        `Therefore, the final amount including ${taxName} is ${formatMoney(finalAmount)}.`,
      ],
      {
        percentage,
        taxAmount,
        finalAmount,
      }
    );
  } else {
    setSuccess(
      `${taxName} / Tax`,
      formatMoney(taxAmount),
      [
        `Original amount = ${formatMoney(amount)}`,
        `${taxName} rate = ${percentage}%`,
        `${formatMoney(amount)} × ${percentage} ÷ 100 = ${formatMoney(taxAmount)}`,
        `Therefore, the tax amount is ${formatMoney(taxAmount)}.`,
      ],
      {
        percentage,
        taxAmount,
        finalAmount,
      }
    );
  }

  return true;
};

  // =========================================================
  // 4. PROFIT & LOSS
  // =========================================================

  const solveProfitLoss = (
    text,
    numbers
  ) => {
    const hasProfitLoss =
      containsAny(text, [
        "profit",
        "loss",
        "sold",
        "selling price",
        "cost price",
        "bought for",
        "purchased for",
        "purchase price",
      ]);

    if (
      !hasProfitLoss ||
      numbers.length < 2
    ) {
      return false;
    }

    const asksPercentage =
      containsAny(text, [
        "profit percentage",
        "profit percent",
        "profit %",
        "loss percentage",
        "loss percent",
        "loss %",
        "what percent profit",
        "what percent loss",
      ]);

    const asksAmount =
      containsAny(text, [
        "profit amount",
        "loss amount",
        "amount of profit",
        "amount of loss",
      ]);

    const cpMatch = text.match(
      /(?:cost price|bought for|purchased for|purchase price)[^\d]*(\d+(?:\.\d+)?)/i
    );

    const spMatch = text.match(
      /(?:selling price|sold for|sale price)[^\d]*(\d+(?:\.\d+)?)/i
    );

    let costPrice;
    let sellingPrice;

    if (cpMatch) {
      costPrice =
        Number(cpMatch[1]);
    }

    if (spMatch) {
      sellingPrice =
        Number(spMatch[1]);
    }

    if (
      costPrice === undefined ||
      sellingPrice === undefined
    ) {
      costPrice = numbers[0];
      sellingPrice = numbers[1];
    }

    if (
      costPrice <= 0 ||
      sellingPrice < 0
    ) {
      return false;
    }

    if (sellingPrice > costPrice) {
      const profit =
        sellingPrice - costPrice;

      const percentage =
        (profit / costPrice) * 100;

      if (
        asksAmount &&
        asksPercentage
      ) {
        setSuccess(
          "Profit Amount and Percentage",
          `${formatMoney(
            profit
          )} profit; ${formatNumber(
            percentage
          )}% profit`,
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Profit = ${formatMoney(
              sellingPrice
            )} − ${formatMoney(
              costPrice
            )} = ${formatMoney(profit)}`,
            `Profit percentage = ${formatMoney(
              profit
            )} ÷ ${formatMoney(
              costPrice
            )} × 100`,
            `Profit percentage = ${formatNumber(
              percentage
            )}%`,
          ],
          {
            type: "Profit",
            amount: profit,
            percentage,
          }
        );
      } else if (asksPercentage) {
        setSuccess(
          "Profit",
          `${formatNumber(
            percentage
          )}%`,
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Profit = ${formatMoney(
              sellingPrice
            )} − ${formatMoney(
              costPrice
            )} = ${formatMoney(profit)}`,
            `Profit percentage = ${formatMoney(
              profit
            )} ÷ ${formatMoney(
              costPrice
            )} × 100`,
            `Therefore, the profit percentage is ${formatNumber(
              percentage
            )}%.`,
          ],
          {
            type: "Profit",
            amount: profit,
            percentage,
          }
        );
      } else {
        setSuccess(
          "Profit",
          formatMoney(profit),
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Profit = ${formatMoney(
              sellingPrice
            )} − ${formatMoney(
              costPrice
            )}`,
            `Therefore, the profit is ${formatMoney(
              profit
            )}.`,
          ],
          {
            type: "Profit",
            amount: profit,
            percentage,
          }
        );
      }

      return true;
    }

    if (costPrice > sellingPrice) {
      const loss =
        costPrice - sellingPrice;

      const percentage =
        (loss / costPrice) * 100;

      if (
        asksAmount &&
        asksPercentage
      ) {
        setSuccess(
          "Loss Amount and Percentage",
          `${formatMoney(
            loss
          )} loss; ${formatNumber(
            percentage
          )}% loss`,
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Loss = ${formatMoney(
              costPrice
            )} − ${formatMoney(
              sellingPrice
            )} = ${formatMoney(loss)}`,
            `Loss percentage = ${formatMoney(
              loss
            )} ÷ ${formatMoney(
              costPrice
            )} × 100`,
            `Loss percentage = ${formatNumber(
              percentage
            )}%`,
          ],
          {
            type: "Loss",
            amount: loss,
            percentage,
          }
        );
      } else if (asksPercentage) {
        setSuccess(
          "Loss",
          `${formatNumber(
            percentage
          )}%`,
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Loss = ${formatMoney(
              costPrice
            )} − ${formatMoney(
              sellingPrice
            )} = ${formatMoney(loss)}`,
            `Loss percentage = ${formatMoney(
              loss
            )} ÷ ${formatMoney(
              costPrice
            )} × 100`,
            `Therefore, the loss percentage is ${formatNumber(
              percentage
            )}%.`,
          ],
          {
            type: "Loss",
            amount: loss,
            percentage,
          }
        );
      } else {
        setSuccess(
          "Loss",
          formatMoney(loss),
          [
            `Cost price = ${formatMoney(
              costPrice
            )}`,
            `Selling price = ${formatMoney(
              sellingPrice
            )}`,
            `Loss = ${formatMoney(
              costPrice
            )} − ${formatMoney(
              sellingPrice
            )}`,
            `Therefore, the loss is ${formatMoney(
              loss
            )}.`,
          ],
          {
            type: "Loss",
            amount: loss,
            percentage,
          }
        );
      }

      return true;
    }

    setSuccess(
      "Profit & Loss",
      formatMoney(0),
      [
        `Cost price = ${formatMoney(
          costPrice
        )}`,
        `Selling price = ${formatMoney(
          sellingPrice
        )}`,
        `Cost price and selling price are equal.`,
        `Therefore, there is no profit and no loss.`,
      ],
      {
        type: "No Profit No Loss",
        amount: 0,
        percentage: 0,
      }
    );

    return true;
  };

  // =========================================================
  // 5. MARKS PERCENTAGE
  // =========================================================
  
const solveMarks = (
  text,
  numbers
) => {
  const hasMarks = containsAny(text, [
    "marks",
    "score",
    "scored",
    "out of",
    "points",
    "got",
  ]);

  const asksPercentage =
    containsAny(text, [
      "percentage",
      "percent",
      "%",
      "what percentage",
      "percentage did",
    ]);

  if (
    !hasMarks ||
    !asksPercentage ||
    numbers.length < 2
  ) {
    return false;
  }

  // Different maximum marks for multiple subjects
  const subjectPattern =
    /(\d+(?:\.\d+)?)\s+out of\s+(\d+(?:\.\d+)?)/gi;

  const subjectPairs = [];
  let match;

  while (
    (match = subjectPattern.exec(text)) !== null
  ) {
    subjectPairs.push({
      obtained: Number(match[1]),
      total: Number(match[2]),
    });
  }

  if (subjectPairs.length > 1) {
    if (
      subjectPairs.some(
        (subject) =>
          subject.total <= 0 ||
          subject.obtained < 0 ||
          subject.obtained > subject.total
      )
    ) {
      return false;
    }

    const obtained =
      subjectPairs.reduce(
        (sum, subject) =>
          sum + subject.obtained,
        0
      );

    const total =
      subjectPairs.reduce(
        (sum, subject) =>
          sum + subject.total,
        0
      );

    const percentage =
      (obtained / total) * 100;

    setSuccess(
      "Overall Marks Percentage",
      `${formatNumber(percentage)}%`,
      [
        `Total obtained marks = ${subjectPairs.map(subject => formatNumber(subject.obtained)).join(" + ")}`,
        `Total obtained marks = ${formatNumber(obtained)}`,
        `Total maximum marks = ${subjectPairs.map(subject => formatNumber(subject.total)).join(" + ")}`,
        `Total maximum marks = ${formatNumber(total)}`,
        `Percentage = ${formatNumber(obtained)} ÷ ${formatNumber(total)} × 100`,
        `Therefore, the overall percentage is ${formatNumber(percentage)}%.`,
      ],
      {
        obtained,
        total,
        percentage,
      }
    );

    return true;
  }

  // Multiple subjects with the same maximum marks
  if (
    text.includes("each out of") &&
    numbers.length > 2
  ) {
    const totalPerSubject =
      numbers[numbers.length - 1];

    const subjectMarks =
      numbers.slice(0, -1);

    if (
      totalPerSubject <= 0 ||
      subjectMarks.some(
        (mark) =>
          mark < 0 ||
          mark > totalPerSubject
      )
    ) {
      return false;
    }

    const obtained =
      subjectMarks.reduce(
        (sum, mark) => sum + mark,
        0
      );

    const total =
      totalPerSubject * subjectMarks.length;

    const percentage =
      (obtained / total) * 100;

    setSuccess(
      "Overall Marks Percentage",
      `${formatNumber(percentage)}%`,
      [
        `Marks obtained = ${subjectMarks.map(formatNumber).join(" + ")}`,
        `Total obtained marks = ${formatNumber(obtained)}`,
        `Number of subjects = ${subjectMarks.length}`,
        `Maximum marks per subject = ${formatNumber(totalPerSubject)}`,
        `Total maximum marks = ${formatNumber(total)}`,
        `Percentage = ${formatNumber(obtained)} ÷ ${formatNumber(total)} × 100`,
        `Therefore, the overall percentage is ${formatNumber(percentage)}%.`,
      ],
      {
        obtained,
        total,
        percentage,
      }
    );

    return true;
  }

  // Single-subject calculation
  const obtained = numbers[0];
  const total = numbers[1];

  if (
    total <= 0 ||
    obtained > total ||
    obtained < 0
  ) {
    return false;
  }

  const percentage =
    (obtained / total) * 100;

  setSuccess(
    "Marks Percentage",
    `${formatNumber(percentage)}%`,
    [
      `Marks obtained = ${formatNumber(obtained)}`,
      `Total marks = ${formatNumber(total)}`,
      `Percentage = ${formatNumber(obtained)} ÷ ${formatNumber(total)} × 100`,
      `Therefore, the percentage is ${formatNumber(percentage)}%.`,
    ],
    {
      obtained,
      total,
      percentage,
    }
  );

  return true;
};


  // =========================================================
  // 6. ORIGINAL NUMBER
  // =========================================================

 
const solveOriginalNumber = (text, numbers) => {
  const hasOriginal =
    containsAny(text, [
      "original number",
      "original value",
      "what number",
      "of what number",
      "original amount",
      "what was the original",
      "represents",
      "of a number is",
      "of a number equals",
      "of a number was",
    ]);

  const percentage = getPercentage(text);

  if (
    !hasOriginal ||
    percentage === null ||
    numbers.length < 2
  ) {
    return false;
  }

  const value = numbers.find(
    (number) => number !== percentage && number > 0
  );

  if (
    value === undefined ||
    percentage <= 0
  ) {
    return false;
  }

  const original = (value * 100) / percentage;

  setSuccess(
    "Find Original Number",
    formatNumber(original),
    [
      `Known value = ${formatNumber(value)}`,
      `Percentage = ${percentage}%`,
      `Original number = Known value × 100 ÷ Percentage`,
      `Calculation = ${formatNumber(value)} × 100 ÷ ${percentage}`,
      `Therefore, the original number is ${formatNumber(original)}.`,
    ],
    {
      percentage,
      value,
      original,
    }
  );

  return true;
};

  // =========================================================
  // 7. SUCCESSIVE PERCENTAGE
  // =========================================================

  const solveSuccessive = (
    text,
    numbers
  ) => {
    const hasSuccessive =
      containsAny(text, [
        "successive",
        "then increases",
        "then decreases",
        "followed by",
        "after that",
        "subsequently",
        "first increases",
        "first decreases",
      ]);

    if (
      !hasSuccessive ||
      numbers.length < 2
    ) {
      return false;
    }

    const percentages =
      numbers.filter(
        (number) =>
          number >= 0 &&
          number <= 100
      );

    if (percentages.length < 2) {
      return false;
    }

    const first = percentages[0];
    const second = percentages[1];

    const hasIncrease =
      containsAny(text, [
        "increase",
        "increases",
        "increased",
        "rise",
        "rises",
        "raised",
      ]);

    const hasDecrease =
      containsAny(text, [
        "decrease",
        "decreases",
        "decreased",
        "fall",
        "falls",
        "reduced",
        "reduction",
      ]);

    let multiplier = 1;
    let description = "";

    if (
      hasIncrease &&
      hasDecrease
    ) {
      multiplier =
        (1 + first / 100) *
        (1 - second / 100);

      description =
        `increase by ${first}% and then decrease by ${second}%`;
    } else if (hasIncrease) {
      multiplier =
        (1 + first / 100) *
        (1 + second / 100);

      description =
        `increase by ${first}% and then increase by ${second}%`;
    } else if (hasDecrease) {
      multiplier =
        (1 - first / 100) *
        (1 - second / 100);

      description =
        `decrease by ${first}% and then decrease by ${second}%`;
    } else {
      return false;
    }

    const overallChange =
      (multiplier - 1) * 100;

    const sign =
      overallChange >= 0
        ? "increase"
        : "decrease";

    setSuccess(
      "Successive Percentage",
      `${formatNumber(
        Math.abs(overallChange)
      )}% ${sign}`,
      [
        `First change = ${first}%`,
        `Second change = ${second}%`,
        `The changes occur successively: ${description}.`,
        `Combined multiplier = ${formatNumber(
          multiplier
        )}`,
        `Overall percentage change = ${formatNumber(
          Math.abs(overallChange)
        )}% ${sign}`,
      ],
      {
        first,
        second,
        overallChange,
      }
    );

    return true;
  };

  // =========================================================
  // 8. FRACTION TO PERCENTAGE
  // =========================================================

  const solveFraction = (text) => {
    const fractionMatch =
      text.match(
        /(\d+)\s*(?:\/|out of)\s*(\d+)/
      );

    const hasFractionWords =
      containsAny(text, [
        "fraction",
        "convert",
        "percentage",
        "percent",
      ]);

    if (
      !fractionMatch ||
      !hasFractionWords
    ) {
      return false;
    }

    const numerator =
      Number(fractionMatch[1]);

    const denominator =
      Number(fractionMatch[2]);

    if (denominator === 0) {
      return false;
    }

    const percentage =
      (numerator / denominator) * 100;

    setSuccess(
      "Fraction to Percentage",
      `${formatNumber(
        percentage
      )}%`,
      [
        `Fraction = ${numerator}/${denominator}`,
        `Percentage = ${numerator} ÷ ${denominator} × 100`,
        `Therefore, ${numerator}/${denominator} = ${formatNumber(
          percentage
        )}%.`,
      ],
      {
        numerator,
        denominator,
        percentage,
      }
    );

    return true;
  };

  // =========================================================
  // 9. DECIMAL TO PERCENTAGE
  // =========================================================

 
const solveDecimal = (
  text,
  numbers
) => {
  const hasDecimal =
    containsAny(text, [
      "decimal",
      "convert",
      "percentage",
      "percent",
    ]);

  if (
    !hasDecimal ||
    numbers.length !== 1
  ) {
    return false;
  }

  const value = numbers[0];

  // Check for a decimal number, not sentence punctuation
  const hasDecimalNumber =
    /\d+\.\d+/.test(text);

  if (
    !hasDecimalNumber ||
    value < 0
  ) {
    return false;
  }

  const percentage =
    value * 100;

  setSuccess(
    "Decimal to Percentage",
    `${formatNumber(percentage)}%`,
    [
      `Decimal = ${formatNumber(value)}`,
      `Percentage = ${formatNumber(value)} × 100`,
      `Therefore, ${formatNumber(value)} = ${formatNumber(percentage)}%.`,
    ],
    {
      value,
      percentage,
    }
  );

  return true;
};

// =========================================================
// 10. PERCENTAGE DIFFERENCE
// =========================================================

const solvePercentageDifference = (
  text,
  numbers
) => {
  const hasDifference =
    containsAny(text, [
      "percentage difference",
      "percent difference",
      "percentage difference between",
      "percent difference between",
    ]);

  if (
    !hasDifference ||
    numbers.length < 2
  ) {
    return false;
  }

  const firstValue = numbers[0];
  const secondValue = numbers[1];

  if (
    firstValue < 0 ||
    secondValue < 0
  ) {
    return false;
  }

  const average =
    (firstValue + secondValue) / 2;

  if (average === 0) {
    setSuccess(
      "Percentage Difference",
      "0%",
      [
        "Both values are zero.",
        "Therefore, the percentage difference is 0%.",
      ]
    );

    return true;
  }

  const difference =
    Math.abs(firstValue - secondValue);

  const percentageDifference =
    (difference / average) * 100;

  setSuccess(
    "Percentage Difference",
    `${formatNumber(percentageDifference)}%`,
    [
      `First value = ${formatNumber(firstValue)}`,
      `Second value = ${formatNumber(secondValue)}`,
      `Difference = ${formatNumber(difference)}`,
      `Average = (${formatNumber(firstValue)} + ${formatNumber(secondValue)}) ÷ 2`,
      `Average = ${formatNumber(average)}`,
      `Percentage difference = (Difference ÷ Average) × 100`,
      `Percentage difference = (${formatNumber(difference)} ÷ ${formatNumber(average)}) × 100`,
      `Therefore, the percentage difference is ${formatNumber(percentageDifference)}%.`,
    ],
    {
      firstValue,
      secondValue,
      difference,
      percentageDifference,
    }
  );

  return true;
};
  // =========================================================
  // 11. PERCENTAGE CHANGE
  // =========================================================

   const solvePercentageChange = (
  text,
  numbers
) => {
  const hasChange =
    containsAny(text, [
      "percentage change",
      "percent change",
      "percentage increase",
      "percentage decrease",
      "percent increase",
      "percent decrease",
      "how much did it increase",
      "how much did it decrease",
      "find the percentage increase",
      "find the percentage decrease",
      "calculate the percentage increase",
      "calculate the percentage decrease",
    ]);

  if (
    !hasChange ||
    numbers.length < 2
  ) {
    return false;
  }

  const oldValue = numbers[0];
  const newValue = numbers[1];

  if (oldValue <= 0) {
    return false;
  }

  const change =
    newValue - oldValue;

  const percentage =
    Math.abs(change / oldValue) * 100;

  const type =
    change > 0
      ? "Percentage Increase"
      : change < 0
      ? "Percentage Decrease"
      : "Percentage Change";

  setSuccess(
    type,
    `${formatNumber(percentage)}%`,
    [
      `Original value = ${formatNumber(oldValue)}`,
      `New value = ${formatNumber(newValue)}`,
      `Change = ${formatNumber(newValue)} − ${formatNumber(oldValue)} = ${formatNumber(change)}`,
      `Percentage change = |${formatNumber(change)}| ÷ ${formatNumber(oldValue)} × 100`,
      `Therefore, the percentage ${
        change >= 0 ? "increase" : "decrease"
      } is ${formatNumber(percentage)}%.`,
    ],
    {
      oldValue,
      newValue,
      change,
      percentage,
    }
  );

  return true;
};
  // =========================================================
  // 12. PERCENTAGE INCREASE
  // =========================================================
const solveIncrease = (
  text,
  numbers
) => {
  const hasIncrease =
    containsAny(text, [
      "increase",
      "increases",
      "increased",
      "rise",
      "rises",
      "raised",
      "goes up",
      "went up",
    ]);

  if (
    !hasIncrease ||
    numbers.length < 2
  ) {
    return false;
  }

  const percentage =
    getPercentage(text);

  // FIND PERCENTAGE INCREASE
  // Example: increases from 500 to 600
  if (
    percentage === null &&
    containsAny(text, [
      "percentage increase",
      "increase percentage",
      "by what percentage",
      "what percentage",
      "percentage has increased",
    ])
  ) {
    const originalValue = numbers[0];
    const newValue = numbers[1];

    if (
      originalValue <= 0 ||
      newValue <= originalValue
    ) {
      return false;
    }

    const increaseAmount =
      newValue - originalValue;

    const increasePercentage =
      (increaseAmount / originalValue) * 100;

    setSuccess(
      "Percentage Increase",
      `${formatNumber(
        increasePercentage
      )}%`,
      [
        `Original value = ${formatNumber(
          originalValue
        )}`,
        `New value = ${formatNumber(
          newValue
        )}`,
        `Increase amount = ${formatNumber(
          newValue
        )} - ${formatNumber(
          originalValue
        )}`,
        `Increase amount = ${formatNumber(
          increaseAmount
        )}`,
        `Percentage increase = (Increase amount ÷ Original value) × 100`,
        `Percentage increase = (${formatNumber(
          increaseAmount
        )} ÷ ${formatNumber(
          originalValue
        )}) × 100`,
        `Therefore, the percentage increase is ${formatNumber(
          increasePercentage
        )}%.`,
      ],
      {
        originalValue,
        newValue,
        increaseAmount,
        increasePercentage,
      }
    );

    return true;
  }

  // EXISTING PERCENTAGE-BASED INCREASE
  if (percentage !== null) {
    const base = numbers.find(
      (number) =>
        number !== percentage &&
        number > percentage
    );

    if (base !== undefined) {
      const increaseAmount =
        (base * percentage) / 100;

      const newValue =
        base + increaseAmount;

      const asksAmount =
        containsAny(text, [
          "increase amount",
          "how much increase",
          "amount increased",
        ]);

      const asksBoth =
        containsAny(text, [
          "increase amount and new",
          "increase and new value",
          "increase amount plus new",
        ]);

      if (asksBoth) {
        setSuccess(
          "Increase Amount and New Value",
          `${formatNumber(
            increaseAmount
          )} increase; ${formatNumber(
            newValue
          )} new value`,
          [
            `Original value = ${formatNumber(base)}`,
            `Increase = ${percentage}%`,
            `Increase amount = ${formatNumber(
              base
            )} × ${percentage} ÷ 100`,
            `Increase amount = ${formatNumber(
              increaseAmount
            )}`,
            `New value = ${formatNumber(
              base
            )} + ${formatNumber(
              increaseAmount
            )}`,
            `New value = ${formatNumber(newValue)}`,
          ],
          {
            base,
            percentage,
            increaseAmount,
            newValue,
          }
        );
      } else if (asksAmount) {
        setSuccess(
          "Percentage Increase",
          formatNumber(increaseAmount),
          [
            `Original value = ${formatNumber(base)}`,
            `Increase = ${percentage}%`,
            `Increase amount = ${formatNumber(
              base
            )} × ${percentage} ÷ 100`,
            `Therefore, the increase amount is ${formatNumber(
              increaseAmount
            )}.`,
          ],
          {
            base,
            percentage,
            increaseAmount,
            newValue,
          }
        );
      } else {
        setSuccess(
          "Percentage Increase",
          formatNumber(newValue),
          [
            `Original value = ${formatNumber(base)}`,
            `Increase = ${percentage}%`,
            `Increase amount = ${formatNumber(
              base
            )} × ${percentage} ÷ 100 = ${formatNumber(
              increaseAmount
            )}`,
            `New value = ${formatNumber(
              base
            )} + ${formatNumber(
              increaseAmount
            )}`,
            `Therefore, the new value is ${formatNumber(
              newValue
            )}.`,
          ],
          {
            base,
            percentage,
            increaseAmount,
            newValue,
          }
        );
      }

      return true;
    }
  }

  return false;
};
  // =========================================================
  // 13. PERCENTAGE DECREASE
  // =========================================================

  const solveDecrease = (
    text,
    numbers
  ) => {
    const hasDecrease =
      containsAny(text, [
        "decrease",
        "decreases",
        "decreased",
        "fall",
        "falls",
        "reduced",
        "reduction",
        "goes down",
        "went down",
      ]);

    if (
      !hasDecrease ||
      numbers.length < 2
    ) {
      return false;
    }

    const percentage =
      getPercentage(text);

    if (percentage !== null) {
      const base = numbers.find(
        (number) =>
          number !== percentage &&
          number > percentage
      );

      if (base !== undefined) {
        const decreaseAmount =
          (base * percentage) / 100;

        const newValue =
          base - decreaseAmount;

        const asksAmount =
          containsAny(text, [
            "decrease amount",
            "how much decrease",
            "amount decreased",
          ]);

        const asksBoth =
          containsAny(text, [
            "decrease amount and new",
            "decrease and new value",
            "decrease amount plus new",
          ]);

        if (asksBoth) {
          setSuccess(
            "Decrease Amount and New Value",
            `${formatNumber(
              decreaseAmount
            )} decrease; ${formatNumber(
              newValue
            )} new value`,
            [
              `Original value = ${formatNumber(
                base
              )}`,
              `Decrease = ${percentage}%`,
              `Decrease amount = ${formatNumber(
                base
              )} × ${percentage} ÷ 100`,
              `Decrease amount = ${formatNumber(
                decreaseAmount
              )}`,
              `New value = ${formatNumber(
                base
              )} − ${formatNumber(
                decreaseAmount
              )}`,
              `New value = ${formatNumber(
                newValue
              )}`,
            ],
            {
              base,
              percentage,
              decreaseAmount,
              newValue,
            }
          );
        } else if (asksAmount) {
          setSuccess(
            "Percentage Decrease",
            formatNumber(
              decreaseAmount
            ),
            [
              `Original value = ${formatNumber(
                base
              )}`,
              `Decrease = ${percentage}%`,
              `Decrease amount = ${formatNumber(
                base
              )} × ${percentage} ÷ 100`,
              `Therefore, the decrease amount is ${formatNumber(
                decreaseAmount
              )}.`,
            ],
            {
              base,
              percentage,
              decreaseAmount,
              newValue,
            }
          );
        } else {
          setSuccess(
            "Percentage Decrease",
            formatNumber(newValue),
            [
              `Original value = ${formatNumber(
                base
              )}`,
              `Decrease = ${percentage}%`,
              `Decrease amount = ${formatNumber(
                base
              )} × ${percentage} ÷ 100 = ${formatNumber(
                decreaseAmount
              )}`,
              `New value = ${formatNumber(
                base
              )} − ${formatNumber(
                decreaseAmount
              )}`,
              `Therefore, the new value is ${formatNumber(
                newValue
              )}.`,
            ],
            {
              base,
              percentage,
              decreaseAmount,
              newValue,
            }
          );
        }

        return true;
      }
    }

    return false;
  };

  // =========================================================
  // 14. SIMPLE PERCENTAGE
  // =========================================================

  
const solveSimplePercentage = (
  text,
  numbers
) => {
  const percentage =
    getPercentage(text);

  if (percentage === null) {
    return false;
  }

  if (numbers.length < 2) {
    return false;
  }

  const asksSimplePercentage =
    containsAny(text, [
      "of",
      "calculate",
      "find",
      "what is",
      "what's",
      "how much",
    ]);

  if (!asksSimplePercentage) {
    return false;
  }

  const value = numbers.find(
    (number) =>
      number !== percentage &&
      number >= 0
  );

  if (value === undefined) {
    return false;
  }

  const answer =
    (percentage * value) / 100;

  setSuccess(
    "Percentage Calculation",
    formatNumber(answer),
    [
      `Percentage = ${percentage}%`,
      `Number = ${formatNumber(value)}`,
      `Formula = Percentage × Number ÷ 100`,
      `Calculation = ${percentage} × ${formatNumber(
        value
      )} ÷ 100`,
      `Answer = ${formatNumber(answer)}`,
    ],
    {
      percentage,
      value,
      answer,
    }
  );

  return true;
};

  // =========================================================
  // MAIN SOLVER
  // =========================================================

  const solveQuestion = () => {
    setError("");
    setResult(null);

    // -----------------------------------------------
    // EMPTY INPUT
    // -----------------------------------------------

    if (!question.trim()) {
      setError(
        "Please enter a percentage question to solve."
      );
      return;
    }

    // -----------------------------------------------
    // CLEAN QUESTION
    // -----------------------------------------------

    const text = cleanText(question);

    // REJECT UNSUPPORTED MATHS TOPICS

const unsupportedPatterns = [
  /\b(algebra|equation|equations|geometry|triangle|triangles|trigonometry)\b/i,
  /\bsolve\s+for\s+[a-z]\b/i,
  /\b(square root|cube root|quadratic|polynomial)\b/i,
  /\b(probability|permutation|combination|statistics)\b/i,
  /\b(simple interest|compound interest|calculus|derivative|integral)\b/i,
  /\b(pythagoras|pythagorean|sine|cosine|tangent)\b/i,
  /\b(ratio|proportion)\b/i,
];

const isUnsupported = unsupportedPatterns.some((pattern) =>
  pattern.test(text)
);

if (isUnsupported) {
  setError(
    "Sorry, this question is outside the topics supported by Percentage Solver. Please enter a question about percentages, discounts, tax, marks, profit and loss, fractions, decimals, or percentage changes."
  );
  return;
}

    // -----------------------------------------------
    // EXTRACT NUMBERS
    // -----------------------------------------------

    const numbers =
      extractNumbers(text);

    // -----------------------------------------------
    // VALIDATE NUMBERS
    // -----------------------------------------------

    const validation =
      validateNumbers(numbers);

    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    // -----------------------------------------------
    // VALIDATE PERCENTAGE
    // -----------------------------------------------

    const percentage =
      getPercentage(text);

    if (
      percentage !== null &&
      (percentage < 0 ||
        percentage > 100000)
    ) {
      setError(
        "Please enter a valid percentage value."
      );
      return;
    }

    // =================================================
    // QUESTION TYPE DETECTION
    // =================================================

    // 1. Income & Savings
    if (
      solveIncomeSavings(
        text,
        numbers
      )
    ) {
      return;
    }

    // 2. Discount
    if (
      solveDiscount(
        text,
        numbers
      )
    ) {
      return;
    }

    // 3. Tax
    if (
      solveTax(
        text,
        numbers
      )
    ) {
      return;
    }

    // 4. Profit & Loss
    if (
      solveProfitLoss(
        text,
        numbers
      )
    ) {
      return;
    }

    // 5. Marks
    if (
      solveMarks(
        text,
        numbers
      )
    ) {
      return;
    }

    // 6. Original Number
    if (
      solveOriginalNumber(
        text,
        numbers
      )
    ) {
      return;
    }

    // 7. Successive Percentage
    if (
      solveSuccessive(
        text,
        numbers
      )
    ) {
      return;
    }

    // 8. Fraction
    if (
      solveFraction(text)
    ) {
      return;
    }

    // 9. Decimal
    if (
      solveDecimal(
        text,
        numbers
      )
    ) {
      return;
    }

    // 10. Percentage Difference
    if (
      solvePercentageDifference(
        text,
        numbers
      )
    ) {
      return;
    }

    // 11. Percentage Change
    
if (
  solvePercentageChange(
    text,
    numbers
  )
) {
  return;
}

    // 12. Percentage Increase
    if (
      solveIncrease(
        text,
        numbers
      )
    ) {
      return;
    }

    // 13. Percentage Decrease
    if (
      solveDecrease(
        text,
        numbers
      )
    ) {
      return;
    }

    // 14. Simple Percentage
    if (
      solveSimplePercentage(
        text,
        numbers
      )
    ) {
      return;
    }

    // -----------------------------------------------
    // NO MATCH
    // -----------------------------------------------

    setError(
  "I couldn't solve this question reliably. Please check that it belongs to a supported percentage topic and includes all the necessary numbers and information."
);
  };

  // =========================================================
  // CLEAR SOLVER
  // =========================================================

  const clearSolver = () => {
    setQuestion("");
    setResult(null);
    setError("");
  };

  // =========================================================
  // USER INTERFACE
  // =========================================================

  return (
    <div className="question-solver">

     <p className="solver-description">
     Enter a percentage question in your own words and get a step-by-step solution.
    </p>
      <textarea
        value={question}
        onChange={(event) =>
          setQuestion(event.target.value)
        }
        placeholder="Example: What is 25% of 200?"
        rows={5}
        aria-label="Percentage question"
      />

      <div className="solver-actions">

        <button
          type="button"
          className="solve-button"
          onClick={solveQuestion}
        >
          Solve Question
        </button>

        <button
          type="button"
          className="clear-button"
          onClick={clearSolver}
        >
          Clear
        </button>

      </div>

      {error && (
        <div
          className="solver-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="solver-result">

          <h3>
            {result.title}
          </h3>

          <div className="solver-answer">
            <strong>
              Answer:
            </strong>{" "}
            {result.answer}
          </div>

          <div className="solver-steps">

            <h4>
              Step-by-Step Solution
            </h4>

            {result.steps.map(
              (step, index) => (
                <div
                  className="solver-step"
                  key={index}
                >
                  <span>
                    {index + 1}.
                  </span>

                  <p>
                    {step}
                  </p>
                </div>
              )
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default QuestionSolver;

