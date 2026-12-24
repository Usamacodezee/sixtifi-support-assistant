"use client";

import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid2";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { HrmsModuleId } from "@/types/article";

const MODULE_VIEWS: Record<
  Exclude<HrmsModuleId, "help-center">,
  {
    title: string;
    subtitle: string;
    metrics: Array<{ label: string; value: string }>;
    rows: Array<{ col1: string; col2: string; col3: string; status: string }>;
    headers: [string, string, string, string];
  }
> = {
  attendance: {
    title: "My Attendance",
    subtitle: "Pay Cycle: Dec 2026 · Shift: General (09:30 AM – 06:30 PM)",
    metrics: [
      { label: "Present Days", value: "16" },
      { label: "Avg Work Hours", value: "8h 42m" },
      { label: "Missing Punches", value: "1" },
    ],
    headers: ["Date", "Punch In", "Punch Out", "Status"],
    rows: [
      { col1: "23 Dec 2026", col2: "09:34 AM", col3: "--", status: "Absent (Missing Punch)" },
      { col1: "22 Dec 2026", col2: "09:28 AM", col3: "06:40 PM", status: "Present" },
      { col1: "21 Dec 2026", col2: "09:31 AM", col3: "06:35 PM", status: "Present" },
    ],
  },
  leave: {
    title: "My Leaves",
    subtitle: "Leave Year 2026 · Reporting Manager: Priya Sharma",
    metrics: [
      { label: "Casual Leave", value: "4.5 days" },
      { label: "Sick Leave", value: "6.0 days" },
      { label: "Earned Leave", value: "11.0 days" },
    ],
    headers: ["Leave Type", "Dates", "Days", "Status"],
    rows: [
      { col1: "Casual Leave", col2: "29 Dec – 30 Dec", col3: "2.0", status: "Pending Approval" },
      { col1: "Sick Leave", col2: "04 Nov 2026", col3: "1.0", status: "Approved" },
    ],
  },
  payroll: {
    title: "My Salary & Payslips",
    subtitle: "Financial Year 2026–27 · Bank: HDFC ****4821",
    metrics: [
      { label: "Latest Net Pay", value: "₹78,450" },
      { label: "Tax Regime", value: "New Regime" },
      { label: "YTD TDS", value: "₹42,300" },
    ],
    headers: ["Pay Month", "Gross Pay", "Deductions", "Status"],
    rows: [
      { col1: "November 2026", col2: "₹92,000", col3: "₹13,550", status: "Payslip Released" },
      { col1: "October 2026", col2: "₹92,000", col3: "₹13,550", status: "Payslip Released" },
    ],
  },
  profile: {
    title: "Employee Profile",
    subtitle: "EMP-1042 · Senior Product Engineer · Engineering",
    metrics: [
      { label: "Work Email", value: "aarav.mehta@sixtifi.io" },
      { label: "Location", value: "Bengaluru" },
      { label: "Bank Status", value: "Verified" },
    ],
    headers: ["Section", "Field", "Current Value", "Verification"],
    rows: [
      { col1: "Personal", col2: "Phone", col3: "+91 98*** **412", status: "Verified" },
      { col1: "Bank", col2: "Account", col3: "HDFC ****4821", status: "Active" },
    ],
  },
  expenses: {
    title: "My Expense Claims",
    subtitle: "Q4 2026 · Policy Limit: ₹25,000 / month",
    metrics: [
      { label: "Pending Claims", value: "₹4,200" },
      { label: "Approved YTD", value: "₹18,900" },
      { label: "Next Payout", value: "30 Dec 2026" },
    ],
    headers: ["Claim Title", "Category", "Amount", "Status"],
    rows: [
      { col1: "Client Visit Cab & Meals", col2: "Travel", col3: "₹4,200", status: "Finance Audit" },
      { col1: "Home Broadband Dec", col2: "Internet", col3: "₹1,499", status: "Paid" },
    ],
  },
};

export type HRMSDashboardProps = {
  module: Exclude<HrmsModuleId, "help-center">;
  onAskAssistant: (prompt: string) => void;
};

export const HRMSDashboard = ({ module, onAskAssistant }: HRMSDashboardProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;
  const view = MODULE_VIEWS[module];

  return (
    <Box sx={{ py: 4, px: { xs: 2, md: 4 }, maxWidth: 1120, mx: "auto" }}>
      <Stack spacing={3}>
        <Paper
          variant="outlined"
          sx={{ p: 2.5, borderRadius: 2, borderColor: borderSubtle }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Chip label={`HRMS · ${view.title}`} size="small" color="primary" variant="outlined" />
              <Typography variant="h5" sx={{ mt: 1 }}>
                {view.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {view.subtitle}
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="secondary"
              startIcon={<SupportAgentIcon />}
              onClick={() => onAskAssistant("")}
            >
              Ask Sixtifi Assistant
            </Button>
          </Box>
        </Paper>

        <Grid container spacing={2}>
          {view.metrics.map((metric) => (
            <Grid key={metric.label} size={{ xs: 12, sm: 4 }}>
              <Paper
                variant="outlined"
                sx={{ p: 2, borderRadius: 2, borderColor: borderSubtle, bgcolor: surfaceSubtle }}
              >
                <Typography variant="caption" color="text.secondary">
                  {metric.label}
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.5 }}>
                  {metric.value}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Paper variant="outlined" sx={{ borderRadius: 2, borderColor: borderSubtle, overflow: "hidden" }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: surfaceSubtle }}>
                {view.headers.map((header) => (
                  <TableCell key={header} sx={{ fontWeight: 600 }}>
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {view.rows.map((row) => (
                <TableRow key={`${row.col1}-${row.col2}`}>
                  <TableCell>{row.col1}</TableCell>
                  <TableCell>{row.col2}</TableCell>
                  <TableCell>{row.col3}</TableCell>
                  <TableCell>
                    <Chip label={row.status} size="small" variant="outlined" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Stack>
    </Box>
  );
};
