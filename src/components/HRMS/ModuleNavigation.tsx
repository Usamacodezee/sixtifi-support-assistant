"use client";

import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { ReactNode } from "react";
import type { HrmsModuleId } from "@/types/article";

const NAV_ITEMS: Array<{
  id: HrmsModuleId;
  label: string;
  icon: ReactNode;
}> = [
  { id: "help-center", label: "Help Center", icon: <HelpOutlineIcon fontSize="small" /> },
  { id: "attendance", label: "Attendance", icon: <EventAvailableOutlinedIcon fontSize="small" /> },
  { id: "leave", label: "Leave Management", icon: <FlightTakeoffOutlinedIcon fontSize="small" /> },
  { id: "payroll", label: "Payroll", icon: <AccountBalanceWalletOutlinedIcon fontSize="small" /> },
  { id: "profile", label: "Employee Profile", icon: <BadgeOutlinedIcon fontSize="small" /> },
  { id: "expenses", label: "Expenses", icon: <ReceiptLongOutlinedIcon fontSize="small" /> },
];

export type ModuleNavigationProps = {
  activeModule: HrmsModuleId;
  onSelectModule: (module: HrmsModuleId) => void;
};

export const ModuleNavigation = ({
  activeModule,
  onSelectModule,
}: ModuleNavigationProps) => {
  const theme = useTheme();
  const { borderSubtle } = theme.palette.app;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.25,
        borderRadius: 2,
        borderColor: borderSubtle,
        height: "100%",
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        fontWeight={700}
        sx={{ px: 1.5, py: 0.75, display: "block", textTransform: "uppercase" }}
      >
        Workspace Context
      </Typography>

      <List dense disablePadding>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.id}
            selected={activeModule === item.id}
            onClick={() => onSelectModule(item.id)}
            sx={{ borderRadius: 1.5, mb: 0.25 }}
          >
            <ListItemIcon sx={{ minWidth: 34 }}>{item.icon}</ListItemIcon>
            <ListItemText
              primary={item.label}
              slotProps={{ primary: { fontSize: 13.5, fontWeight: 500 } }}
            />
          </ListItemButton>
        ))}
      </List>
    </Paper>
  );
};
