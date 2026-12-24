import type { KnowledgeArticle } from "@/types/article";

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: "article-attendance-01",
    title: "How to View Attendance",
    description:
      "Check your daily punch logs, shift timings, work hours, and monthly attendance calendar in Sixtifi HRMS.",
    category: "Attendance",
    subcategory: "Daily Logs",
    module: "attendance",
    tags: ["attendance", "calendar", "punch", "shift", "work hours", "view"],
    status: "Published",
    updatedAt: "2026-12-10",
    readTimeMinutes: 3,
    featured: true,
    contentBlocks: [
      {
        heading: "Overview",
        body: "Your My Attendance dashboard provides a real-time view of your shift schedule, first-in and last-out timestamps, total effective hours, and weekly off or holiday markers.",
      },
      {
        heading: "Reading the Monthly Calendar",
        body: "Each calendar cell displays a color-coded status badge such as Present (P), Absent (A), Half Day (HD), On Leave (L), or Regularized (R). Clicking any date opens the detailed punch timeline.",
      },
    ],
    steps: [
      "Sign in to Sixtifi HRMS and open the Attendance module from the left navigation.",
      "Select My Attendance to load the current pay-cycle calendar.",
      "Use the month selector or date filter at the top right to view previous cycles.",
      "Click any date row to inspect raw biometric/web punch timestamps and shift rules.",
    ],
    importantNotes: [
      "Attendance logs from biometric terminals sync every 15 minutes during business hours.",
      "If your shift crosses midnight, punches are grouped under the shift start date.",
    ],
    relatedArticleIds: [
      "article-attendance-02",
      "article-attendance-03",
      "article-attendance-04",
    ],
  },
  {
    id: "article-attendance-02",
    title: "How to Regularize Attendance",
    description:
      "Submit an attendance regularization request when your punch is missing, delayed, or marked absent due to field work.",
    category: "Attendance",
    subcategory: "Regularization",
    module: "attendance",
    tags: [
      "regularize",
      "regularization",
      "absent",
      "attendance",
      "correction",
      "manager approval",
    ],
    status: "Published",
    updatedAt: "2026-12-14",
    readTimeMinutes: 4,
    featured: true,
    contentBlocks: [
      {
        heading: "When to Use Regularization",
        body: "Use Attendance Regularization whenever you worked on-site, remotely, or at a client location and your attendance shows Absent or Half Day due to a missed punch or delayed sync.",
      },
      {
        heading: "Approval Workflow",
        body: "Regularization requests are routed to your reporting manager. Once approved, your attendance status updates automatically before payroll cut-off.",
      },
    ],
    steps: [
      "Open Attendance > My Attendance and locate the date marked Absent or Incomplete.",
      "Click the Regularize button next to the affected date.",
      "Select the reason (e.g., Forgot to Punch, On-Duty / Client Visit, Work From Home).",
      "Enter your actual In-Time and Out-Time and add a brief note for your manager.",
      "Click Submit Regularization to route the request for approval.",
    ],
    importantNotes: [
      "Most company policies allow regularization within 7 days of the attendance date or before payroll lock.",
      "You cannot regularize a date that already has an approved full-day leave.",
    ],
    relatedArticleIds: [
      "article-attendance-03",
      "article-attendance-04",
      "article-attendance-01",
    ],
  },
  {
    id: "article-attendance-03",
    title: "How to Report a Missing Punch",
    description:
      "Resolve incomplete shift records caused by a missed clock-in or clock-out on web, mobile, or biometric devices.",
    category: "Attendance",
    subcategory: "Punch Corrections",
    module: "attendance",
    tags: ["missing punch", "punch", "clock in", "clock out", "forgot", "biometric"],
    status: "Published",
    updatedAt: "2026-12-12",
    readTimeMinutes: 3,
    recent: true,
    contentBlocks: [
      {
        heading: "Why Missing Punches Happen",
        body: "A missing punch occurs when only one entry (either In or Out) is recorded for a shift, or when a biometric device is temporarily offline.",
      },
      {
        heading: "Correcting the Record",
        body: "You can inspect raw punch logs first to verify if the punch was captured under a different terminal before raising a regularization request.",
      },
    ],
    steps: [
      "Navigate to Attendance > My Attendance and click the date showing an Incomplete Punch badge.",
      "Expand the Punch Logs drawer to check if your In or Out timestamp was recorded.",
      "If one punch is missing, click Report Missing Punch / Regularize.",
      "Provide the missing timestamp, select Missed Punch as the reason, and submit.",
    ],
    importantNotes: [
      "Multiple consecutive missing punches may require HR Operations verification.",
      "Wait at least 30 minutes after a biometric scan before reporting a missing punch.",
    ],
    relatedArticleIds: ["article-attendance-02", "article-attendance-04"],
  },
  {
    id: "article-attendance-04",
    title: "Understanding Attendance Status",
    description:
      "Learn what Present, Absent, Half Day, Grace Period, and Weekly Off statuses mean in Sixtifi HRMS.",
    category: "Attendance",
    subcategory: "Policies & Rules",
    module: "attendance",
    tags: ["status", "absent", "present", "half day", "grace period", "shift rules"],
    status: "Published",
    updatedAt: "2026-12-05",
    readTimeMinutes: 4,
    contentBlocks: [
      {
        heading: "Status Definitions",
        body: "Sixtifi calculates daily status at the end of your shift window by comparing recorded work hours against your assigned shift policy.",
      },
      {
        heading: "Common Reasons for Absent Status",
        body: "An employee who was present may still appear Absent if: (1) only one punch was recorded, (2) total hours fell below the Half Day threshold, or (3) the shift assignment changed without a sync.",
      },
    ],
    steps: [
      "Open Attendance > Shift & Policy Summary to verify your assigned shift timings.",
      "Check the minimum hours required for Full Day (typically 8 hours) and Half Day (typically 4 hours).",
      "Compare your recorded Effective Hours against the policy threshold on the affected date.",
    ],
    importantNotes: [
      "Pending leave requests do not convert Absent to On Leave until approved by your manager.",
      "Grace period rules apply only to late arrivals, not early departures.",
    ],
    relatedArticleIds: ["article-attendance-02", "article-attendance-03"],
  },
  {
    id: "article-leave-01",
    title: "How to Apply for Leave",
    description:
      "Submit a new leave request for full days, half days, or multi-day time off in Sixtifi HRMS.",
    category: "Leave Management",
    subcategory: "Leave Requests",
    module: "leave",
    tags: ["apply leave", "leave", "time off", "vacation", "pto", "half day"],
    status: "Published",
    updatedAt: "2026-12-15",
    readTimeMinutes: 3,
    featured: true,
    contentBlocks: [
      {
        heading: "Submitting a Leave Request",
        body: "You can apply for Casual Leave, Sick Leave, Earned Leave, or Comp-Off directly from the Leave Management module.",
      },
      {
        heading: "Half-Day & Attachment Support",
        body: "For single-day requests, toggle Half Day to select First Half or Second Half. Medical certificates can be attached for Sick Leave exceeding two consecutive days.",
      },
    ],
    steps: [
      "Go to Leave Management > My Leaves from the main HRMS sidebar.",
      "Click the Apply Leave button in the top-right corner.",
      "Select the Leave Type and verify your available balance displayed next to the field.",
      "Choose the From Date and To Date (or enable Half Day for partial-day leave).",
      "Enter a reason, optionally notify teammates, and click Submit Request.",
    ],
    importantNotes: [
      "Insufficient balance will block submission unless your policy permits Negative Leave Balance.",
      "Sandwich rules may count intervening weekends or holidays depending on your company policy.",
    ],
    relatedArticleIds: [
      "article-leave-02",
      "article-leave-03",
      "article-leave-04",
    ],
  },
  {
    id: "article-leave-02",
    title: "How to Check Leave Balance",
    description:
      "View accrued, used, pending, and available leave balances across all leave types.",
    category: "Leave Management",
    subcategory: "Balances & Accruals",
    module: "leave",
    tags: ["leave balance", "balance", "accrual", "remaining", "quota", "leave"],
    status: "Published",
    updatedAt: "2026-12-11",
    readTimeMinutes: 2,
    recent: true,
    contentBlocks: [
      {
        heading: "Understanding Your Leave Ledger",
        body: "Your Leave Balance card breaks down Opening Balance, Monthly Accruals, Approved Leaves, Pending Requests, and Available Balance for each leave category.",
      },
    ],
    steps: [
      "Open Leave Management > My Leaves.",
      "Review the Leave Balance summary cards at the top of the page.",
      "Click View Ledger on any leave type to inspect monthly credit and debit transactions.",
    ],
    importantNotes: [
      "Pending leave requests temporarily reserve days from your Available Balance until approved or rejected.",
      "Monthly accruals are credited on the 1st of each month unless configured otherwise.",
    ],
    relatedArticleIds: ["article-leave-01", "article-leave-04"],
  },
  {
    id: "article-leave-03",
    title: "How to Cancel a Leave Request",
    description:
      "Withdraw a pending leave request or request cancellation of an already approved leave.",
    category: "Leave Management",
    subcategory: "Leave Requests",
    module: "leave",
    tags: ["cancel leave", "withdraw", "revoke", "leave", "request"],
    status: "Published",
    updatedAt: "2026-12-09",
    readTimeMinutes: 3,
    contentBlocks: [
      {
        heading: "Pending vs. Approved Cancellations",
        body: "Pending requests can be withdrawn immediately without manager approval. Cancelling an already approved leave sends a cancellation notice to your manager.",
      },
    ],
    steps: [
      "Navigate to Leave Management > Leave History.",
      "Locate the leave request you wish to cancel.",
      "Click the Actions menu (three dots) and select Cancel Request.",
      "Provide a short cancellation reason and confirm.",
    ],
    importantNotes: [
      "Leaves for dates in a locked payroll cycle cannot be cancelled directly; contact HR Operations.",
      "Cancelled leave days are restored to your balance immediately upon confirmation.",
    ],
    relatedArticleIds: ["article-leave-01", "article-leave-02"],
  },
  {
    id: "article-leave-04",
    title: "Understanding Leave Approval",
    description:
      "Track pending leave approvals, escalation timelines, and multi-level manager sign-offs.",
    category: "Leave Management",
    subcategory: "Approvals",
    module: "leave",
    tags: ["leave approval", "pending", "manager", "approver", "status"],
    status: "Published",
    updatedAt: "2026-12-07",
    readTimeMinutes: 3,
    contentBlocks: [
      {
        heading: "Approval Routing",
        body: "Leave requests are routed to your primary reporting manager. Extended leaves may require secondary approval from HR or your department head.",
      },
    ],
    steps: [
      "Open Leave Management > Leave History to check the current approver name.",
      "Click the request row to view the approval timeline and pending stage.",
      "Use the Send Reminder button if the request has been pending for more than 48 hours.",
    ],
    importantNotes: [
      "If your reporting manager is on leave, requests auto-escalate to the skip-level manager if configured.",
    ],
    relatedArticleIds: ["article-leave-01", "article-leave-03"],
  },
  {
    id: "article-payroll-01",
    title: "How to Download Payslips",
    description:
      "Access and download monthly PDF payslips and annual tax statements from Sixtifi Payroll.",
    category: "Payroll",
    subcategory: "Payslips",
    module: "payroll",
    tags: ["payslip", "salary slip", "download", "pdf", "payroll", "paystub"],
    status: "Published",
    updatedAt: "2026-12-16",
    readTimeMinutes: 2,
    featured: true,
    contentBlocks: [
      {
        heading: "Accessing Monthly Payslips",
        body: "Payslips are published automatically once monthly payroll is finalized and released by Finance.",
      },
    ],
    steps: [
      "Go to Payroll > My Salary & Payslips in Sixtifi HRMS.",
      "Select the Financial Year and desired Pay Month.",
      "Click Download PDF next to the payslip entry.",
      "If prompted for a password, enter your PAN / Employee ID format specified on screen.",
    ],
    importantNotes: [
      "Current month payslips appear only after the salary disbursement date.",
      "Contact Payroll Support if a released month shows No Payslip Generated.",
    ],
    relatedArticleIds: ["article-payroll-02", "article-payroll-03"],
  },
  {
    id: "article-payroll-02",
    title: "Understanding Salary Components",
    description:
      "Detailed breakdown of Basic Pay, HRA, Special Allowance, Bonuses, and Gross vs. Net Salary.",
    category: "Payroll",
    subcategory: "Compensation",
    module: "payroll",
    tags: ["salary", "components", "ctc", "basic", "hra", "allowance", "gross", "net"],
    status: "Published",
    updatedAt: "2026-12-08",
    readTimeMinutes: 4,
    recent: true,
    contentBlocks: [
      {
        heading: "Earnings Structure",
        body: "Your monthly earnings consist of fixed components (Basic, HRA, Conveyance, Special Allowance) plus any variable incentives or reimbursements approved for the cycle.",
      },
      {
        heading: "Why Net Pay May Vary",
        body: "Differences in net salary between months are usually caused by Loss of Pay (LOP) days, tax slab adjustments, or one-time arrears/reimbursements.",
      },
    ],
    steps: [
      "Open Payroll > Salary Structure to view your annual CTC and monthly breakdown.",
      "Compare your current payslip Earnings and Deductions columns side by side with the previous month.",
      "Check the Attendance Summary section on the payslip for any LOP days.",
    ],
    importantNotes: [
      "Loss of Pay (LOP) is calculated using your unapproved absences or exhausted leave days.",
    ],
    relatedArticleIds: ["article-payroll-01", "article-payroll-03"],
  },
  {
    id: "article-payroll-03",
    title: "Understanding Payroll Deductions",
    description:
      "Learn how Income Tax (TDS), Provident Fund (PF), Professional Tax, and LOP deductions are calculated.",
    category: "Payroll",
    subcategory: "Tax & Deductions",
    module: "payroll",
    tags: ["deductions", "tax", "tds", "pf", "provident fund", "lop", "payroll"],
    status: "Published",
    updatedAt: "2026-12-06",
    readTimeMinutes: 4,
    contentBlocks: [
      {
        heading: "Statutory vs. Policy Deductions",
        body: "Statutory deductions include Provident Fund, Professional Tax, and Income Tax (TDS) based on your declared tax regime and investment proofs.",
      },
    ],
    steps: [
      "Open Payroll > Tax & Declarations to verify your active tax regime.",
      "Review your Tax Computation Sheet to see projected annual tax and monthly TDS.",
      "Verify that your approved investment proofs are reflected before the January cut-off.",
    ],
    importantNotes: [
      "Missing investment proofs in Q4 can increase monthly TDS deductions automatically.",
    ],
    relatedArticleIds: ["article-payroll-01", "article-payroll-02"],
  },
  {
    id: "article-profile-01",
    title: "How to Update Personal Information",
    description:
      "Edit your phone number, emergency contact, current address, and profile photo in Employee Profile.",
    category: "Employee Profile",
    subcategory: "Personal Details",
    module: "profile",
    tags: ["profile", "personal information", "address", "phone", "emergency contact"],
    status: "Published",
    updatedAt: "2026-12-04",
    readTimeMinutes: 2,
    contentBlocks: [
      {
        heading: "Self-Service Profile Updates",
        body: "Employees can directly update contact numbers, residential address, and emergency contacts. Legal name or date-of-birth changes require HR verification.",
      },
    ],
    steps: [
      "Click your avatar in the top-right corner and select My Profile.",
      "Open the Personal Details tab and click Edit.",
      "Update your phone number, address, or emergency contact details.",
      "Click Save Changes. If HR approval is required, a pending badge will appear.",
    ],
    importantNotes: [
      "Keep your emergency contact and mobile number updated for security alerts.",
    ],
    relatedArticleIds: ["article-profile-02"],
  },
  {
    id: "article-profile-02",
    title: "How to Update Bank Details",
    description:
      "Change your salary bank account number, IFSC code, and upload a cancelled cheque for verification.",
    category: "Employee Profile",
    subcategory: "Bank & Statutory",
    module: "profile",
    tags: ["bank", "bank details", "account", "ifsc", "salary account", "update"],
    status: "Published",
    updatedAt: "2026-12-13",
    readTimeMinutes: 3,
    recent: true,
    contentBlocks: [
      {
        heading: "Bank Verification Policy",
        body: "For payroll security, all bank account updates require Finance approval and a supporting cancelled cheque or bank passbook copy.",
      },
    ],
    steps: [
      "Navigate to My Profile > Bank & Statutory Details.",
      "Click Update Bank Account and enter your Account Number, Bank Name, and IFSC Code.",
      "Upload a clear PDF or image of a cancelled cheque.",
      "Submit for Finance verification.",
    ],
    importantNotes: [
      "Bank changes submitted after the 20th of the month take effect in the next payroll cycle.",
    ],
    relatedArticleIds: ["article-profile-01", "article-payroll-01"],
  },
  {
    id: "article-expenses-01",
    title: "How to Submit an Expense Claim",
    description:
      "Create and submit travel, meal, or client-entertainment reimbursement claims with receipt attachments.",
    category: "Expenses",
    subcategory: "Claims",
    module: "expenses",
    tags: ["expense", "claim", "submit", "receipt", "reimbursement", "travel"],
    status: "Published",
    updatedAt: "2026-12-11",
    readTimeMinutes: 3,
    featured: true,
    contentBlocks: [
      {
        heading: "Creating an Expense Report",
        body: "Group related receipts into a single expense claim or submit individual out-of-pocket expenses with GST/tax invoice details.",
      },
    ],
    steps: [
      "Open Expenses > My Claims and click New Expense Claim.",
      "Choose the Expense Category (Travel, Meals, Lodging, Internet, etc.).",
      "Enter the transaction date, merchant name, and total amount.",
      "Attach a clear photo or PDF of the receipt and click Submit for Approval.",
    ],
    importantNotes: [
      "Claims without valid itemized receipts may be returned by Finance.",
      "Submit monthly expense claims within 30 days of the spend date.",
    ],
    relatedArticleIds: ["article-expenses-02"],
  },
  {
    id: "article-expenses-02",
    title: "Understanding Reimbursement Status",
    description:
      "Track expense claim stages from Manager Review and Finance Audit to Payout Scheduled.",
    category: "Expenses",
    subcategory: "Payouts",
    module: "expenses",
    tags: ["reimbursement", "status", "payout", "expense", "approved", "finance"],
    status: "Published",
    updatedAt: "2026-12-03",
    readTimeMinutes: 3,
    contentBlocks: [
      {
        heading: "Reimbursement Lifecycle",
        body: "After submission, claims move through Manager Approval, Finance Audit, Approved for Payout, and Paid.",
      },
    ],
    steps: [
      "Go to Expenses > My Claims to view the status pill for each claim.",
      "Click a claim row to inspect reviewer comments or audit hold reasons.",
      "Approved claims are reimbursed either in the weekly payout run or with monthly salary.",
    ],
    importantNotes: [
      "If a claim shows Returned for Clarification, edit the claim and re-attach the requested document.",
    ],
    relatedArticleIds: ["article-expenses-01", "article-payroll-01"],
  },
];
