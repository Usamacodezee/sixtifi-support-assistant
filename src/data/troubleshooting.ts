import type { TroubleshootingTree } from "@/types/assistant";

export const TROUBLESHOOTING_TREES: Record<string, TroubleshootingTree> = {
  "tree-attendance-absent": {
    id: "tree-attendance-absent",
    title: "Attendance Absent & Regularization Troubleshooter",
    intentIds: ["ATTENDANCE_ABSENT", "ATTENDANCE_REGULARIZATION"],
    startNodeId: "att-step-1",
    nodes: {
      "att-step-1": {
        id: "att-step-1",
        treeId: "tree-attendance-absent",
        question:
          "Is your attendance marked absent even though you were present?",
        helperText: "Let's narrow down why the shift status did not update.",
        options: [
          {
            id: "att-1-yes",
            label: "Yes",
            nextNodeId: "att-step-2",
          },
          {
            id: "att-1-no",
            label: "No, it's a different attendance issue",
            nextNodeId: "att-step-other",
          },
        ],
      },
      "att-step-2": {
        id: "att-step-2",
        treeId: "tree-attendance-absent",
        question: "Have you checked your punch-in and punch-out records?",
        helperText: "Open Attendance > My Attendance and click the affected date.",
        options: [
          {
            id: "att-2-correct",
            label: "Yes, records are correct.",
            nextNodeId: "att-step-3-policy",
          },
          {
            id: "att-2-missing",
            label: "No, one punch is missing.",
            nextNodeId: "att-step-3-regularize",
          },
          {
            id: "att-2-cant-view",
            label: "I cannot view my records.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Unable to view raw attendance punch logs in My Attendance.",
          },
        ],
      },
      "att-step-3-policy": {
        id: "att-step-3-policy",
        treeId: "tree-attendance-absent",
        question:
          "Do your total effective hours meet your shift's minimum Half Day / Full Day threshold, and is payroll unlocked for that date?",
        options: [
          {
            id: "att-3-yes-locked",
            label: "Hours are met, but Regularize is disabled / payroll locked.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Punches are complete and meet shift hours, but status remains Absent and Regularize is unavailable.",
          },
          {
            id: "att-3-submit-reg",
            label: "Regularize button is available — I can submit it now.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Employee confirmed Regularize action is available and will submit for manager approval.",
          },
        ],
      },
      "att-step-3-regularize": {
        id: "att-step-3-regularize",
        treeId: "tree-attendance-absent",
        question:
          "Are you able to click 'Regularize' on that date to add the missing punch?",
        options: [
          {
            id: "att-3-reg-yes",
            label: "Yes, I see the Regularize button.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Employee will submit a Missing Punch regularization request.",
          },
          {
            id: "att-3-reg-no",
            label: "No, it shows an error or the button is disabled.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Missing punch detected, but employee cannot submit regularization request.",
          },
        ],
      },
      "att-step-other": {
        id: "att-step-other",
        treeId: "tree-attendance-absent",
        question:
          "Is the issue related to a wrong shift assignment or a pending regularization approval?",
        options: [
          {
            id: "att-other-shift",
            label: "Wrong shift assignment",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Employee reports incorrect shift mapping on attendance calendar.",
          },
          {
            id: "att-other-pending",
            label: "Regularization has been pending for >48 hours",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Regularization request stuck in pending approval beyond 48 hours.",
          },
        ],
      },
    },
  },
  "tree-missing-punch": {
    id: "tree-missing-punch",
    title: "Missing Punch Troubleshooter",
    intentIds: ["ATTENDANCE_MISSING_PUNCH"],
    startNodeId: "punch-step-1",
    nodes: {
      "punch-step-1": {
        id: "punch-step-1",
        treeId: "tree-missing-punch",
        question: "How did you record your punch on that day?",
        options: [
          {
            id: "punch-bio",
            label: "Biometric terminal",
            nextNodeId: "punch-step-2-bio",
          },
          {
            id: "punch-web",
            label: "Web / Mobile check-in",
            nextNodeId: "punch-step-2-web",
          },
        ],
      },
      "punch-step-2-bio": {
        id: "punch-step-2-bio",
        treeId: "tree-missing-punch",
        question:
          "Has it been more than 30 minutes since your biometric scan, and did you try submitting a Missing Punch regularization?",
        options: [
          {
            id: "punch-bio-resolved",
            label: "I will wait / submit regularization now.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Employee will allow sync window or submit Missing Punch regularization.",
          },
          {
            id: "punch-bio-escalate",
            label: "It's been over 24 hours and regularization fails.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Biometric punch missing after 24h and regularization submission failed.",
          },
        ],
      },
      "punch-step-2-web": {
        id: "punch-step-2-web",
        treeId: "tree-missing-punch",
        question:
          "Did you receive a location/IP restriction error during Web or Mobile check-in?",
        options: [
          {
            id: "punch-web-yes",
            label: "Yes, location or IP blocked my punch.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Web/mobile punch blocked by geofence or IP whitelist policy.",
          },
          {
            id: "punch-web-no",
            label: "No, I just forgot to clock out.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Employee will submit Missing Punch regularization for forgotten clock-out.",
          },
        ],
      },
    },
  },
  "tree-leave-issue": {
    id: "tree-leave-issue",
    title: "Leave Request & Balance Troubleshooter",
    intentIds: [
      "APPLY_LEAVE",
      "LEAVE_BALANCE",
      "CANCEL_LEAVE",
      "LEAVE_APPROVAL",
    ],
    startNodeId: "leave-step-1",
    nodes: {
      "leave-step-1": {
        id: "leave-step-1",
        treeId: "tree-leave-issue",
        question: "Which issue are you encountering in Leave Management?",
        options: [
          {
            id: "leave-1-balance",
            label: "My leave balance looks lower than expected.",
            nextNodeId: "leave-step-2-balance",
          },
          {
            id: "leave-1-blocked",
            label: "The Submit button is disabled or throws an error.",
            nextNodeId: "leave-step-2-blocked",
          },
          {
            id: "leave-1-locked",
            label: "Cannot cancel an approved leave.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Approved leave falls in a locked payroll cycle or cancellation is blocked.",
          },
        ],
      },
      "leave-step-2-balance": {
        id: "leave-step-2-balance",
        treeId: "tree-leave-issue",
        question:
          "Did you check 'View Ledger' to see if pending leave requests are temporarily reserving days?",
        options: [
          {
            id: "leave-2-yes-ok",
            label: "Yes, that explains the difference.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Pending leave reservation explained the balance difference.",
          },
          {
            id: "leave-2-still-wrong",
            label: "No pending leaves — accrual still looks wrong.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Leave accrual ledger discrepancy after checking pending requests.",
          },
        ],
      },
      "leave-step-2-blocked": {
        id: "leave-step-2-blocked",
        treeId: "tree-leave-issue",
        question:
          "Does the selected date range overlap with an existing leave or holiday?",
        options: [
          {
            id: "leave-2-overlap-yes",
            label: "Yes, there was an overlapping entry.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Overlapping leave/holiday date conflict identified.",
          },
          {
            id: "leave-2-overlap-no",
            label: "No overlap, but submission still fails.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Leave submission blocked without date overlap or balance shortage.",
          },
        ],
      },
    },
  },
  "tree-payroll-issue": {
    id: "tree-payroll-issue",
    title: "Payroll & Payslip Troubleshooter",
    intentIds: ["DOWNLOAD_PAYSLIP", "SALARY_COMPONENTS", "PAYROLL_DEDUCTIONS"],
    startNodeId: "pay-step-1",
    nodes: {
      "pay-step-1": {
        id: "pay-step-1",
        treeId: "tree-payroll-issue",
        question: "What kind of payroll issue are you experiencing?",
        options: [
          {
            id: "pay-1-missing",
            label: "Payslip PDF is missing or won't download.",
            nextNodeId: "pay-step-2-pdf",
          },
          {
            id: "pay-1-diff",
            label: "Net salary is lower than expected.",
            nextNodeId: "pay-step-2-diff",
          },
        ],
      },
      "pay-step-2-pdf": {
        id: "pay-step-2-pdf",
        treeId: "tree-payroll-issue",
        question: "Has salary already been disbursed for this pay month?",
        options: [
          {
            id: "pay-pdf-not-yet",
            label: "Not yet — disbursement date hasn't passed.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Payslips publish after monthly salary disbursement date.",
          },
          {
            id: "pay-pdf-yes",
            label: "Yes, salary was credited but PDF is unavailable.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Salary disbursed but PDF payslip missing or failing to download.",
          },
        ],
      },
      "pay-step-2-diff": {
        id: "pay-step-2-diff",
        treeId: "tree-payroll-issue",
        question:
          "Did you notice any Loss of Pay (LOP) days or higher TDS tax deduction on the payslip?",
        options: [
          {
            id: "pay-diff-ok",
            label: "Yes, LOP/TDS explains the difference.",
            nextNodeId: null,
            outcome: "resolved",
            resolutionNote:
              "Salary variance explained by LOP or TDS adjustment.",
          },
          {
            id: "pay-diff-wrong",
            label: "LOP/TDS appears incorrect and needs review.",
            nextNodeId: null,
            outcome: "escalate",
            resolutionNote:
              "Employee disputes LOP or TDS calculation on released payslip.",
          },
        ],
      },
    },
  },
};
