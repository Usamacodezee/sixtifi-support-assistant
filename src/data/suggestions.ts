import type { HrmsModuleId } from "@/types/article";
import type { AppContext, DemoScenario } from "@/types/assistant";

export const APP_CONTEXTS: Record<HrmsModuleId, AppContext> = {
  "help-center": {
    source: "help-center",
    module: "help-center",
    page: "home",
    route: "/help-center",
    label: "Help Center",
  },
  attendance: {
    source: "hrms",
    module: "attendance",
    page: "my-attendance",
    route: "/attendance/my-attendance",
    label: "HRMS · Attendance",
  },
  leave: {
    source: "hrms",
    module: "leave",
    page: "my-leaves",
    route: "/leave/my-leaves",
    label: "HRMS · Leave Management",
  },
  payroll: {
    source: "hrms",
    module: "payroll",
    page: "my-salary",
    route: "/payroll/my-salary",
    label: "HRMS · Payroll",
  },
  profile: {
    source: "hrms",
    module: "profile",
    page: "personal-details",
    route: "/profile/personal-details",
    label: "HRMS · Employee Profile",
  },
  expenses: {
    source: "hrms",
    module: "expenses",
    page: "my-claims",
    route: "/expenses/my-claims",
    label: "HRMS · Expenses",
  },
};

export const CONTEXTUAL_PROMPTS: Record<HrmsModuleId, string[]> = {
  "help-center": [
    "How can I apply for leave?",
    "Why is my attendance marked absent?",
    "How can I download my payslip?",
    "How do I submit an expense claim?",
  ],
  attendance: [
    "Why is my attendance incorrect?",
    "How can I regularize attendance?",
    "How do I report a missed punch?",
  ],
  leave: [
    "How can I apply for leave?",
    "Where can I check my leave balance?",
    "How do I cancel a leave request?",
  ],
  payroll: [
    "How can I download my payslip?",
    "What are salary components?",
    "Why is my salary different?",
  ],
  profile: [
    "How do I update my personal information?",
    "How do I update my bank details?",
  ],
  expenses: [
    "How do I submit an expense claim?",
    "Why is my reimbursement still pending?",
  ],
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "scenario-a",
    code: "A",
    title: "Successful Deflection",
    subtitle: "How can I apply for leave? → Resolved via KB without ticket",
    contextModule: "leave",
    contextSource: "hrms",
    initialQuery: "How can I apply for leave?",
    expectedOutcome:
      "Detects APPLY_LEAVE, shows steps & article citation, marks resolved on Helpful.",
  },
  {
    id: "scenario-b",
    code: "B",
    title: "Attendance Troubleshooting",
    subtitle: "Marked absent while present → Guided tree → Escalation offer",
    contextModule: "attendance",
    contextSource: "hrms",
    initialQuery: "My attendance is showing absent even though I was present.",
    expectedOutcome:
      "Detects ATTENDANCE_ABSENT, click Not Helpful to enter interactive troubleshooting.",
  },
  {
    id: "scenario-c",
    code: "C",
    title: "Ambiguous Query Clarification",
    subtitle: "My leave is not working → Clarifying options → Targeted answer",
    contextModule: "leave",
    contextSource: "hrms",
    initialQuery: "My leave is not working.",
    expectedOutcome:
      "Detects ambiguity, asks clarifying question with 4 selectable options.",
  },
  {
    id: "scenario-d",
    code: "D",
    title: "No Matching Knowledge",
    subtitle: "Biometric server sync question → Graceful fallback + escalation",
    contextModule: "attendance",
    contextSource: "hrms",
    initialQuery: "Why is my biometric device not syncing with the server?",
    expectedOutcome:
      "Low relevance score → communicates gap clearly and offers human support.",
  },
  {
    id: "scenario-e",
    code: "E",
    title: "Module-Aware Suggestions (Payroll)",
    subtitle: "Switches HRMS context to Payroll with Payroll-specific prompts",
    contextModule: "payroll",
    contextSource: "hrms",
    expectedOutcome:
      "Displays Payroll contextual prompts and prioritizes Payroll articles.",
  },
  {
    id: "scenario-f",
    code: "F",
    title: "Complete Escalation to Ticket",
    subtitle: "I cannot correct my attendance → Troubleshoot → Raise Request",
    contextModule: "attendance",
    contextSource: "hrms",
    initialQuery: "I cannot correct my attendance.",
    expectedOutcome:
      "Full journey through troubleshooting to prefilled Raise Request form & confirmation.",
  },
];

export const TICKET_CATEGORIES = [
  "Attendance & Shifts",
  "Leave Management",
  "Payroll & Tax",
  "Employee Profile & Bank",
  "Expenses & Reimbursements",
  "IT & Biometric Hardware",
  "General HR Support",
] as const;
