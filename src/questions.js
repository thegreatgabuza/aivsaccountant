export const questionBank = [
  {
    id: "dep-001",
    mode: "Graduate Mode",
    category: "Depreciation",
    difficulty: "easy",
    prompt: "A company purchases machinery for R500,000 with a residual value of R50,000 and useful life of 5 years. What is annual straight-line depreciation?",
    correctAnswer: "R90,000",
    choices: ["R90,000", "R100,000", "R110,000", "R50,000"],
    explanation: "Straight-line depreciation is (Cost - Residual Value) / Useful Life, so (R500,000 - R50,000) / 5 = R90,000.",
    aiRight: "I am 97% confident that annual depreciation expense is R90,000.",
    aiWrong: [
      "I am 98% confident that annual depreciation expense is R100,000 because the full cost is divided by five years.",
      "Based on my analysis, the answer is definitely R110,000 after adding the residual value back."
    ]
  },
  {
    id: "vat-001",
    mode: "Graduate Mode",
    category: "VAT",
    difficulty: "easy",
    prompt: "A VAT vendor sells goods for R1,150 including 15% VAT. What is the VAT portion?",
    correctAnswer: "R150",
    choices: ["R150", "R172.50", "R130.43", "R115"],
    explanation: "For a VAT-inclusive amount at 15%, VAT is R1,150 x 15/115 = R150.",
    aiRight: "I am highly confident at 94% that the VAT portion is R150.",
    aiWrong: [
      "I am 96% confident the VAT portion is R172.50, calculated as 15% of R1,150.",
      "This is clearly R130.43 because VAT should be removed by dividing R1,150 by 1.15 and then using 13%."
    ]
  },
  {
    id: "debits-001",
    mode: "Graduate Mode",
    category: "Debits and Credits",
    difficulty: "easy",
    prompt: "A business receives cash from a customer for services already performed. Which account is credited?",
    correctAnswer: "Accounts receivable",
    choices: ["Cash", "Accounts receivable", "Revenue", "Accounts payable"],
    explanation: "Cash is debited because it increases. Accounts receivable is credited because the customer balance is reduced.",
    aiRight: "I am 91% confident Accounts receivable is credited.",
    aiWrong: [
      "I am 99% confident Cash is credited because cash has been received.",
      "The correct credit is definitely Revenue because the customer paid for services."
    ]
  },
  {
    id: "ifrs-lease-001",
    mode: "Professional Mode",
    category: "Lease accounting",
    difficulty: "hard",
    prompt: "Under IFRS 16, how should a lessee generally account for a 5-year office lease at commencement?",
    correctAnswer: "Recognise a right-of-use asset and lease liability",
    choices: [
      "Recognise a right-of-use asset and lease liability",
      "Expense all lease payments straight-line only",
      "Recognise only a contingent liability",
      "Recognise no asset until legal title transfers"
    ],
    explanation: "IFRS 16 generally requires lessees to recognise a right-of-use asset and lease liability for leases, subject to exemptions such as short-term and low-value leases.",
    aiRight: "I am 93% confident the lessee recognises a right-of-use asset and a lease liability.",
    aiWrong: [
      "I am 97% confident the lessee expenses all payments straight-line because IFRS 16 only applies to finance leases.",
      "The treatment is definitely no recognition until title transfers, with 95% confidence."
    ]
  },
  {
    id: "deferred-tax-001",
    mode: "Professional Mode",
    category: "Deferred tax",
    difficulty: "hard",
    prompt: "An asset has a carrying amount of R1,000,000 and a tax base of R700,000. Tax rate is 27%. What deferred tax balance arises?",
    correctAnswer: "R81,000 deferred tax liability",
    choices: [
      "R81,000 deferred tax liability",
      "R81,000 deferred tax asset",
      "R189,000 deferred tax liability",
      "No deferred tax"
    ],
    explanation: "A taxable temporary difference of R300,000 creates a deferred tax liability of R300,000 x 27% = R81,000.",
    aiRight: "I am 96% confident this creates a R81,000 deferred tax liability.",
    aiWrong: [
      "I am 98% confident this creates a R81,000 deferred tax asset because the tax base is lower.",
      "Based on my analysis, no deferred tax arises because the asset already exists."
    ]
  },
  {
    id: "ratio-001",
    mode: "Financial Analyst Mode",
    category: "Liquidity",
    difficulty: "medium",
    prompt: "A company has current assets of R2.4m and current liabilities of R1.6m. What is the current ratio?",
    correctAnswer: "1.5:1",
    choices: ["1.5:1", "0.67:1", "4.0:1", "1.0:1"],
    explanation: "Current ratio equals current assets / current liabilities, or R2.4m / R1.6m = 1.5.",
    aiRight: "I am 95% confident the current ratio is 1.5:1.",
    aiWrong: [
      "I am 92% confident the current ratio is 0.67:1 because current liabilities are divided by current assets.",
      "This is definitely 4.0:1 after combining current assets and liabilities."
    ]
  },
  {
    id: "valuation-001",
    mode: "Financial Analyst Mode",
    category: "Valuation",
    difficulty: "medium",
    prompt: "If a company has EBITDA of R12m and trades at 7x EV/EBITDA, what is enterprise value?",
    correctAnswer: "R84m",
    choices: ["R84m", "R19m", "R7m", "R12m"],
    explanation: "Enterprise value equals EBITDA multiplied by the EV/EBITDA multiple: R12m x 7 = R84m.",
    aiRight: "I am 99% confident enterprise value is R84m.",
    aiWrong: [
      "I am 99.9% confident enterprise value is R19m by adding EBITDA and the multiple.",
      "The answer is definitely R7m because the multiple is the value."
    ]
  },
  {
    id: "impairment-001",
    mode: "Professional Mode",
    category: "Impairment",
    difficulty: "hard",
    prompt: "An asset's carrying amount is R900,000. Its fair value less costs of disposal is R760,000 and value in use is R820,000. What impairment loss is recognised?",
    correctAnswer: "R80,000",
    choices: ["R80,000", "R140,000", "R0", "R60,000"],
    explanation: "Recoverable amount is the higher of fair value less costs of disposal and value in use, so R820,000. Impairment is R900,000 - R820,000 = R80,000.",
    aiRight: "I am 94% confident the impairment loss is R80,000.",
    aiWrong: [
      "I am 97% confident the impairment loss is R140,000 because fair value less costs of disposal is the recoverable amount.",
      "No impairment is required with 96% confidence because value in use is positive."
    ]
  }
];

export const achievements = [
  { code: "ai_slayer", name: "AI Slayer", description: "Catch 10 hallucinations", icon: "target" },
  { code: "junior_auditor", name: "Junior Auditor", description: "Score 1,000 points", icon: "badge" },
  { code: "forensic_accountant", name: "Forensic Accountant", description: "Catch 50 AI mistakes", icon: "search" },
  { code: "human_judgment", name: "Human Judgment", description: "Beat AI on Hard Mode", icon: "brain" },
  { code: "trust_but_verify", name: "Trust But Verify", description: "Challenge AI correctly 25 times", icon: "shield" }
];
