import type { HrmsModuleId } from "@/types/article";
import type { AgentProfile } from "@/types/assistant";

const MODULE_AGENTS: Record<HrmsModuleId, AgentProfile> = {
  "help-center": {
    id: "agent-01",
    name: "Riya Verma",
    role: "HR Support Specialist",
    initials: "RV",
    specialty: "General HRMS & Policies",
  },
  attendance: {
    id: "agent-02",
    name: "Kabir Nair",
    role: "Attendance & Shifts Specialist",
    initials: "KN",
    specialty: "Punches, Shifts & Regularization",
  },
  leave: {
    id: "agent-02",
    name: "Kabir Nair",
    role: "Leave & Time-Off Specialist",
    initials: "KN",
    specialty: "Leave Balances & Approvals",
  },
  payroll: {
    id: "agent-03",
    name: "Neha Kulkarni",
    role: "Payroll & Tax Specialist",
    initials: "NK",
    specialty: "Payslips, TDS & Reimbursements",
  },
  profile: {
    id: "agent-01",
    name: "Riya Verma",
    role: "HR Operations Specialist",
    initials: "RV",
    specialty: "Employee Records & Bank Verification",
  },
  expenses: {
    id: "agent-03",
    name: "Neha Kulkarni",
    role: "Finance & Claims Specialist",
    initials: "NK",
    specialty: "Expense Audits & Payouts",
  },
};

export type TicketCategoryRouting = {
  id: string;
  name: string;
  module: HrmsModuleId;
  teamId: string;
  teamName: string;
  agents: AgentProfile[];
};

const DEFAULT_TICKET_CATEGORY: TicketCategoryRouting = {
  id: "cat-profile",
  name: "Employee Profile & HR",
  module: "profile",
  teamId: "team-hr",
  teamName: "HR Operations Team",
  agents: [
    {
      id: "agent-01",
      name: "Riya Verma",
      role: "HR Operations Specialist",
      initials: "RV",
      specialty: "Employee Records & Bank Verification",
    },
    {
      id: "agent-07",
      name: "Meera Joshi",
      role: "HR Coordinator",
      initials: "MJ",
      specialty: "Onboarding & Documents",
    },
  ],
};

export const DEMO_TICKET_CATEGORIES: TicketCategoryRouting[] = [
  {
    id: "cat-attendance",
    name: "Attendance & Shifts",
    module: "attendance",
    teamId: "team-attendance",
    teamName: "Attendance Support Team",
    agents: [
      {
        id: "agent-02",
        name: "Kabir Nair",
        role: "Attendance & Shifts Specialist",
        initials: "KN",
        specialty: "Punches, Shifts & Regularization",
      },
      {
        id: "agent-04",
        name: "Aarohi Shah",
        role: "Attendance Operations",
        initials: "AS",
        specialty: "Biometric & Shift Rosters",
      },
    ],
  },
  {
    id: "cat-leave",
    name: "Leave & Time-Off",
    module: "leave",
    teamId: "team-leave",
    teamName: "Leave Management Team",
    agents: [
      {
        id: "agent-02",
        name: "Kabir Nair",
        role: "Leave & Time-Off Specialist",
        initials: "KN",
        specialty: "Leave Balances & Approvals",
      },
      {
        id: "agent-05",
        name: "Dev Patel",
        role: "Time-Off Coordinator",
        initials: "DP",
        specialty: "Accruals & Comp-Off",
      },
    ],
  },
  {
    id: "cat-payroll",
    name: "Payroll & Tax",
    module: "payroll",
    teamId: "team-payroll",
    teamName: "Payroll & Compliance Team",
    agents: [
      {
        id: "agent-03",
        name: "Neha Kulkarni",
        role: "Payroll & Tax Specialist",
        initials: "NK",
        specialty: "Payslips, TDS & Reimbursements",
      },
      {
        id: "agent-06",
        name: "Rohan Mehta",
        role: "Payroll Analyst",
        initials: "RM",
        specialty: "Salary Components & Deductions",
      },
    ],
  },
  {
    id: "cat-profile",
    name: "Employee Profile & HR",
    module: "profile",
    teamId: "team-hr",
    teamName: "HR Operations Team",
    agents: [
      {
        id: "agent-01",
        name: "Riya Verma",
        role: "HR Operations Specialist",
        initials: "RV",
        specialty: "Employee Records & Bank Verification",
      },
      {
        id: "agent-07",
        name: "Meera Joshi",
        role: "HR Coordinator",
        initials: "MJ",
        specialty: "Onboarding & Documents",
      },
    ],
  },
  {
    id: "cat-expenses",
    name: "Expense Claims",
    module: "expenses",
    teamId: "team-finance",
    teamName: "Finance & Claims Team",
    agents: [
      {
        id: "agent-03",
        name: "Neha Kulkarni",
        role: "Finance & Claims Specialist",
        initials: "NK",
        specialty: "Expense Audits & Payouts",
      },
      {
        id: "agent-08",
        name: "Sagar Jain",
        role: "Reimbursement Reviewer",
        initials: "SJ",
        specialty: "Travel & Policy Claims",
      },
    ],
  },
];

export const getTicketCategoryById = (
  categoryId: string
): TicketCategoryRouting =>
  DEMO_TICKET_CATEGORIES.find((cat) => cat.id === categoryId) ??
  DEFAULT_TICKET_CATEGORY;

export const getDefaultTicketCategoryForModule = (
  module: HrmsModuleId
): TicketCategoryRouting =>
  DEMO_TICKET_CATEGORIES.find((cat) => cat.module === module) ??
  DEFAULT_TICKET_CATEGORY;

export const getAgentForModule = (module: HrmsModuleId): AgentProfile =>
  MODULE_AGENTS[module];

export type BuildAgentGreetingArgs = {
  agent: AgentProfile;
  lastUserQuery: string;
  moduleLabel: string;
};

export const buildAgentGreeting = ({
  agent,
  lastUserQuery,
  moduleLabel,
}: BuildAgentGreetingArgs): string => {
  if (lastUserQuery.trim()) {
    return `Hi! I'm ${agent.name} (${agent.role}). I've reviewed your context from ${moduleLabel} regarding "${lastUserQuery}". You don't need to raise a ticket—tell me any extra details (like the date or screenshot) and I'll check this with you right here.`;
  }

  return `Hi! I'm ${agent.name} (${agent.role}). I'm connected live to help you with ${moduleLabel} without needing to raise a ticket. What can I check for you today?`;
};

export type GenerateAgentReplyArgs = {
  message: string;
  agent: AgentProfile;
  module: HrmsModuleId;
};

export const generateAgentReply = ({
  message,
  agent,
  module,
}: GenerateAgentReplyArgs): string => {
  const lower = message.toLowerCase();

  if (
    lower.includes("thank") ||
    lower.includes("thanks") ||
    lower.includes("resolved") ||
    lower.includes("got it") ||
    lower.includes("works now")
  ) {
    return `You're welcome! Glad we could sort that out directly in chat. Let me know if anything else comes up, or you can switch back to Sixtifi Assistant anytime.`;
  }

  if (lower.includes("ticket") || lower.includes("raise request")) {
    return `Sure—if you'd like an official tracking ID for Finance/IT audit, you can click "Raise Support Request" below and your chat summary will be prefilled automatically.`;
  }

  if (module === "attendance" || lower.includes("absent") || lower.includes("punch")) {
    return `Thanks for sharing that. I'm checking your shift mapping and raw biometric sync logs on our side. Could you confirm the exact date and whether your reporting manager is Priya Sharma? I can trigger a manual sync or guide the override right here.`;
  }

  if (module === "leave" || lower.includes("leave") || lower.includes("balance")) {
    return `I've pulled up your Leave Ledger preview. Pending requests temporarily hold days from your available balance—let me know which leave type and date range you're trying to apply for, and I can verify the rule for you.`;
  }

  if (module === "payroll" || lower.includes("payslip") || lower.includes("salary")) {
    return `Got it—let me check the payroll release status and tax/LOP breakdown for your employee profile. Which pay month are you looking at?`;
  }

  if (lower.includes("attached") || lower.includes("screenshot")) {
    return `Thanks for attaching that! I can see the file details clearly. Give me a moment while I verify this against your account configuration—everything looks fixable without a formal ticket.`;
  }

  return `Thanks, I've noted that. As your ${agent.role}, I'm reviewing your ${module} details now. Could you share the specific date or error message you see on screen so I can resolve this for you directly?`;
};
