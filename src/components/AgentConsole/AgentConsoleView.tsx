"use client";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SendIcon from "@mui/icons-material/Send";
import SupervisorAccountOutlinedIcon from "@mui/icons-material/SupervisorAccountOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid2";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useMemo, useState, type ReactNode } from "react";
import { DEMO_TICKET_CATEGORIES } from "@/services/agentChatEngine";
import type {
  AgentProfile,
  AppContext,
  ChatMessage,
  EscalationSummary,
  LiveChatStatus,
} from "@/types/assistant";
import type { SimulatedTicket } from "@/types/ticket";
import { AgentDashboardView } from "./AgentDashboardView";

type AgentConsoleViewProps = {
  liveChatStatus: LiveChatStatus;
  liveChatCategoryId: string;
  liveChatCategoryName: string;
  liveChatTeamName: string;
  liveChatTeamAgents: AgentProfile[];
  assignedAgent: AgentProfile | null;
  agentMessages: ChatMessage[];
  context: AppContext;
  lastUserQuery: string;
  lastReadArticleTitle: string | null;
  sessionReference: string;
  escalationSummary: EscalationSummary | null;
  linkedTicketId: string | null;
  tickets: SimulatedTicket[];
  onAcceptChat: (agentId?: string) => void;
  onHandoverChat: (newCategoryId: string) => void;
  onSendMessage: (text: string) => void;
  onResolveChat: () => void;
  onConvertToTicket: () => void;
  onSimulateIncomingChat: () => void;
};

const SOURCE_APP_DOMAIN = "https://hrms.sixtifi.com";

const STATUS_META: Record<
  LiveChatStatus,
  {
    label: string;
    color: "default" | "warning" | "info" | "success" | "primary" | "error";
  }
> = {
  idle: { label: "No Active Chat", color: "default" },
  waiting: { label: "Broadcast to Team", color: "warning" },
  active: { label: "Open · Accepted", color: "info" },
  resolved: { label: "Resolved (No Ticket)", color: "success" },
  converted: { label: "Converted to Ticket", color: "primary" },
  closed: { label: "Closed (Inactive)", color: "error" },
};

const isChatEnded = (status: LiveChatStatus): boolean =>
  status === "resolved" || status === "converted" || status === "closed";

type ConsoleSection = "dashboard" | "my-open-chats" | "all-chats";

type TrackedChatRecord = {
  id: string;
  employeeName: string;
  categoryName: string;
  teamName: string;
  agentName: string;
  status: LiveChatStatus;
  lastMessage: string;
  isLiveSession: boolean;
  moduleLabel: string;
  sourceUrl: string;
  handoffSummary: string;
  linkedTicketId?: string | null;
  messages: ChatMessage[];
};

const downloadChatTranscript = (chat: TrackedChatRecord) => {
  const headerLines = [
    "=========================================",
    "SIXTIFI SUPPORT — LIVE CHAT TRANSCRIPT",
    "=========================================",
    `Session Reference : ${chat.id}`,
    `Status            : ${STATUS_META[chat.status].label}`,
    `Employee          : ${chat.employeeName}`,
    `Category          : ${chat.categoryName}`,
    `Support Team      : ${chat.teamName}`,
    `Handling Agent    : ${chat.agentName}`,
    `Source App        : sixtify-frontend (${chat.moduleLabel})`,
    `Source URL        : ${chat.sourceUrl}`,
    `Handoff Summary   : ${chat.handoffSummary}`,
    ...(chat.linkedTicketId ? [`Linked Ticket     : ${chat.linkedTicketId}`] : []),
    "",
    "-----------------------------------------",
    "CONVERSATION",
    "-----------------------------------------",
  ];

  const bodyLines = chat.messages.map((msg) => {
    const senderLabel =
      msg.sender === "agent"
        ? chat.agentName
        : msg.sender === "employee"
          ? chat.employeeName
          : "SYSTEM";
    return `[${msg.timestamp}] ${senderLabel}: ${msg.text}`;
  });

  const content = [...headerLines, ...bodyLines, ""].join("\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${chat.id}-transcript.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const HISTORICAL_DEMO_CHATS: TrackedChatRecord[] = [
  {
    id: "SESS-20261224-0915",
    employeeName: "Priya Sharma",
    categoryName: "Leave & Time-Off",
    teamName: "Leave Management Team",
    agentName: "Dev Patel",
    status: "resolved",
    lastMessage: "Comp-off balance updated—resolved without ticket.",
    isLiveSession: false,
    moduleLabel: "Leave Management",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/leave/balance`,
    handoffSummary: "How to Check Leave Balance & Accruals",
    messages: [
      {
        id: "hist-1-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Leave Management Team (Leave & Time-Off).",
        timestamp: "09:15 AM",
      },
      {
        id: "hist-1-2",
        sender: "employee",
        type: "text",
        text: "My weekend comp-off credit from 20 Dec is not showing in my leave balance.",
        timestamp: "09:16 AM",
      },
      {
        id: "hist-1-3",
        sender: "agent",
        type: "text",
        text: "Hi Priya, I checked your approval log and manually refreshed the credit. Please check now.",
        timestamp: "09:19 AM",
      },
      {
        id: "hist-1-4",
        sender: "employee",
        type: "text",
        text: "Yes, I can see +1 Comp-Off now. Thank you!",
        timestamp: "09:20 AM",
      },
      {
        id: "hist-1-5",
        sender: "system",
        type: "system",
        text: "Comp-off balance updated—resolved without ticket.",
        timestamp: "09:21 AM",
      },
    ],
  },
  {
    id: "SESS-20261224-1030",
    employeeName: "Vikram Desai",
    categoryName: "Payroll & Tax",
    teamName: "Payroll & Compliance Team",
    agentName: "Neha Kulkarni",
    status: "active",
    lastMessage: "Checking December Form-16 projection now.",
    isLiveSession: false,
    moduleLabel: "Payroll",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/payroll/payslips`,
    handoffSummary: "Understanding Monthly Payslip & Tax Deductions",
    messages: [
      {
        id: "hist-2-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Payroll & Compliance Team (Payroll & Tax).",
        timestamp: "10:30 AM",
      },
      {
        id: "hist-2-2",
        sender: "employee",
        type: "text",
        text: "TDS looks higher on my December payslip compared to November.",
        timestamp: "10:31 AM",
      },
      {
        id: "hist-2-3",
        sender: "agent",
        type: "text",
        text: "Hi Vikram, I am checking December Form-16 projection now.",
        timestamp: "10:34 AM",
      },
    ],
  },
  {
    id: "SESS-20261224-1105",
    employeeName: "Sneha Iyer",
    categoryName: "Attendance & Shifts",
    teamName: "Attendance Support Team",
    agentName: "Kabir Nair",
    status: "resolved",
    lastMessage: "Biometric sync confirmed for 22 Dec.",
    isLiveSession: false,
    moduleLabel: "Attendance",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/attendance/logs`,
    handoffSummary: "How to Fix Missing Punch / Attendance Regularization",
    messages: [
      {
        id: "hist-3-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Attendance Support Team (Attendance & Shifts).",
        timestamp: "11:05 AM",
      },
      {
        id: "hist-3-2",
        sender: "employee",
        type: "text",
        text: "My out-punch on 22 Dec is missing from the attendance calendar.",
        timestamp: "11:06 AM",
      },
      {
        id: "hist-3-3",
        sender: "agent",
        type: "text",
        text: "Biometric sync confirmed for 22 Dec. The punch at 06:42 PM is now visible.",
        timestamp: "11:09 AM",
      },
      {
        id: "hist-3-4",
        sender: "system",
        type: "system",
        text: "Chat resolved by Kabir Nair without creating a support ticket.",
        timestamp: "11:10 AM",
      },
    ],
  },
  {
    id: "SESS-20261223-1640",
    employeeName: "Rohan Deshmukh",
    categoryName: "Attendance & Shifts",
    teamName: "Attendance Support Team",
    agentName: "Aarohi Shah",
    status: "closed",
    lastMessage: "Chat closed due to 30 minutes of inactivity.",
    isLiveSession: false,
    moduleLabel: "Attendance",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/attendance/logs`,
    handoffSummary: "How to Fix Missing Punch / Attendance Regularization",
    messages: [
      {
        id: "hist-4-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Attendance Support Team (Attendance & Shifts).",
        timestamp: "04:40 PM",
      },
      {
        id: "hist-4-2",
        sender: "employee",
        type: "text",
        text: "My out-punch from yesterday evening did not sync.",
        timestamp: "04:41 PM",
      },
      {
        id: "hist-4-3",
        sender: "agent",
        type: "text",
        text: "Could you confirm the branch gate and approximate exit time?",
        timestamp: "04:43 PM",
      },
      {
        id: "hist-4-4",
        sender: "system",
        type: "system",
        text: "Are you still there? This chat will automatically close in 5 minutes if we don't hear back.",
        timestamp: "05:08 PM",
      },
      {
        id: "hist-4-5",
        sender: "system",
        type: "system",
        text: "Chat closed due to 30 minutes of inactivity. Start a new chat anytime if you still need help.",
        timestamp: "05:13 PM",
      },
    ],
  },
  {
    id: "SESS-20261222-1410",
    employeeName: "Ananya Rao",
    categoryName: "Payroll & Tax",
    teamName: "Payroll & Compliance Team",
    agentName: "Rohan Mehta",
    status: "converted",
    lastMessage: "Converted to Support Ticket TKT-118 (Payroll & Tax).",
    isLiveSession: false,
    moduleLabel: "Payroll",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/payroll/payslips`,
    handoffSummary: "Understanding Monthly Payslip & Tax Deductions",
    linkedTicketId: "TKT-118",
    messages: [
      {
        id: "hist-5-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Payroll & Compliance Team (Payroll & Tax).",
        timestamp: "02:10 PM",
      },
      {
        id: "hist-5-2",
        sender: "employee",
        type: "text",
        text: "December TDS is higher even after submitting 80C proofs.",
        timestamp: "02:12 PM",
      },
      {
        id: "hist-5-3",
        sender: "agent",
        type: "text",
        text: "Converting this to a formal ticket for payroll compliance audit.",
        timestamp: "02:25 PM",
      },
      {
        id: "hist-5-4",
        sender: "system",
        type: "system",
        text: "Converted to Support Ticket TKT-118 (Payroll & Tax). Future follow-ups will use Ticket Chat & SLA tracking.",
        timestamp: "02:26 PM",
      },
    ],
  },
  {
    id: "SESS-20261222-0950",
    employeeName: "Karan Malhotra",
    categoryName: "Expense Claims",
    teamName: "Finance & Claims Team",
    agentName: "Sagar Jain",
    status: "closed",
    lastMessage: "Chat closed due to 30 minutes of inactivity.",
    isLiveSession: false,
    moduleLabel: "Expenses",
    sourceUrl: `${SOURCE_APP_DOMAIN}/employee/expenses/claims`,
    handoffSummary: "How to Submit Travel & Meal Reimbursements",
    messages: [
      {
        id: "hist-6-1",
        sender: "system",
        type: "system",
        text: "Your request has been routed to the Finance & Claims Team (Expense Claims).",
        timestamp: "09:50 AM",
      },
      {
        id: "hist-6-2",
        sender: "employee",
        type: "text",
        text: "My hotel reimbursement receipt upload failed twice.",
        timestamp: "09:51 AM",
      },
      {
        id: "hist-6-3",
        sender: "agent",
        type: "text",
        text: "What file format and size are you uploading? PDF under 5 MB works best.",
        timestamp: "09:53 AM",
      },
      {
        id: "hist-6-4",
        sender: "system",
        type: "system",
        text: "Chat closed due to 30 minutes of inactivity. Start a new chat anytime if you still need help.",
        timestamp: "10:23 AM",
      },
    ],
  },
];

export const AgentConsoleView = ({
  liveChatStatus,
  liveChatCategoryId,
  liveChatCategoryName,
  liveChatTeamName,
  liveChatTeamAgents,
  assignedAgent,
  agentMessages,
  context,
  lastUserQuery,
  lastReadArticleTitle,
  sessionReference,
  escalationSummary,
  linkedTicketId,
  tickets,
  onAcceptChat,
  onHandoverChat,
  onSendMessage,
  onResolveChat,
  onConvertToTicket,
  onSimulateIncomingChat,
}: AgentConsoleViewProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  const [activeSection, setActiveSection] =
    useState<ConsoleSection>("my-open-chats");
  const [myChatsView, setMyChatsView] = useState<"open" | "all">("open");
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [handoverCategoryId, setHandoverCategoryId] = useState<string | null>(
    null
  );
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const effectiveHandoverCategoryId = handoverCategoryId ?? liveChatCategoryId;

  const hasSession = liveChatStatus !== "idle" || agentMessages.length > 0;
  const isClosed = isChatEnded(liveChatStatus);
  const fullSourceUrl = `${SOURCE_APP_DOMAIN}${context.route}`;

  const allTrackedChats = useMemo<TrackedChatRecord[]>(() => {
    const agentVisibleMessages = agentMessages.filter(
      (msg) => !msg.id.startsWith("sys-handoff")
    );

    const liveEntry: TrackedChatRecord[] = hasSession
      ? [
          {
            id: sessionReference,
            employeeName: "Aarav Mehta",
            categoryName: liveChatCategoryName,
            teamName: liveChatTeamName,
            agentName: assignedAgent?.name ?? "Unassigned (Team Queue)",
            status: liveChatStatus,
            lastMessage:
              agentVisibleMessages.at(-1)?.text ?? "Waiting for agent...",
            isLiveSession: true,
            moduleLabel: context.label,
            sourceUrl: fullSourceUrl,
            handoffSummary:
              lastReadArticleTitle ??
              escalationSummary?.originalQuery ??
              lastUserQuery,
            linkedTicketId,
            messages: agentVisibleMessages,
          },
        ]
      : [];

    return [...liveEntry, ...HISTORICAL_DEMO_CHATS];
  }, [
    agentMessages,
    assignedAgent?.name,
    context.label,
    escalationSummary?.originalQuery,
    fullSourceUrl,
    hasSession,
    lastReadArticleTitle,
    lastUserQuery,
    linkedTicketId,
    liveChatCategoryName,
    liveChatStatus,
    liveChatTeamName,
    sessionReference,
  ]);

  const activeConsoleChat = useMemo<TrackedChatRecord | null>(() => {
    if (selectedChatId) {
      const matched = allTrackedChats.find((c) => c.id === selectedChatId);
      if (matched) {
        return matched;
      }
    }

    return hasSession ? (allTrackedChats[0] ?? null) : null;
  }, [allTrackedChats, hasSession, selectedChatId]);

  const openChatInConsole = (chatId: string) => {
    setSelectedChatId(chatId);
    setActiveSection("my-open-chats");
    setMyChatsView("open");
  };

  const uniqueAgents = useMemo(() => {
    const names = new Set<string>();
    DEMO_TICKET_CATEGORIES.forEach((cat) =>
      cat.agents.forEach((a) => names.add(a.name))
    );
    return Array.from(names);
  }, []);

  const filteredAllChats = useMemo(
    () =>
      allTrackedChats.filter((chat) => {
        const matchesAgent =
          agentFilter === "all" || chat.agentName === agentFilter;
        const matchesStatus =
          statusFilter === "all" || chat.status === statusFilter;
        return matchesAgent && matchesStatus;
      }),
    [agentFilter, allTrackedChats, statusFilter]
  );

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || isClosed) {
      return;
    }
    onSendMessage(trimmed);
    setDraft("");
  };

  const navItems: {
    key: ConsoleSection;
    label: string;
    subtitle: string;
    icon: ReactNode;
    badge?: number;
  }[] = [
    {
      key: "dashboard",
      label: "Dashboard",
      subtitle: "Live chat KPIs",
      icon: <DashboardOutlinedIcon fontSize="small" />,
    },
    {
      key: "my-open-chats",
      label: "My Chats",
      subtitle: "Open console & all list",
      icon: <ForumOutlinedIcon fontSize="small" />,
      badge:
        liveChatStatus === "waiting" || liveChatStatus === "active"
          ? 1
          : undefined,
    },
    {
      key: "all-chats",
      label: "All Chats",
      subtitle: "Admin · Agent-wise",
      icon: <SupervisorAccountOutlinedIcon fontSize="small" />,
      badge: allTrackedChats.length,
    },
  ];

  const activeNavItem = navItems.find((n) => n.key === activeSection);

  const getStatusChipSx = (status: LiveChatStatus) => {
    const colorMap = {
      idle: {
        bg: theme.palette.action.hover,
        fg: theme.palette.text.secondary,
      },
      waiting: {
        bg: alpha(theme.palette.warning.main, 0.14),
        fg: theme.palette.warning.dark,
      },
      active: {
        bg: alpha(theme.palette.primary.main, 0.12),
        fg: theme.palette.primary.dark,
      },
      resolved: {
        bg: alpha(theme.palette.app.statusSuccess, 0.12),
        fg: theme.palette.app.statusSuccess,
      },
      converted: {
        bg: alpha(theme.palette.info.main, 0.12),
        fg: theme.palette.info.dark,
      },
      closed: {
        bg: alpha(theme.palette.error.main, 0.12),
        fg: theme.palette.error.dark,
      },
    };
    const token = colorMap[status];
    return {
      bgcolor: token.bg,
      color: token.fg,
      fontWeight: 600,
      fontSize: 11,
      height: 22,
      borderRadius: 1.5,
      border: "none",
      "& .MuiChip-label": { px: 1 },
    };
  };

  const drawerContent = (
    <Stack spacing={1.5} sx={{ p: 1.5, height: "100%" }}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 1, py: 0.75 }}>
        <Avatar
          variant="rounded"
          sx={{
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            color: theme.palette.primary.main,
            width: 34,
            height: 34,
            borderRadius: 2,
          }}
        >
          <SupportAgentIcon fontSize="small" />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap>
            Help Desk
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            sixtifi-help-frontend
          </Typography>
        </Box>
      </Stack>

      <Divider />

      <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        {navItems.map((item) => {
          const selected = activeSection === item.key;
          return (
            <ListItemButton
              key={item.key}
              selected={selected}
              onClick={() => {
                setActiveSection(item.key);
                setMobileDrawerOpen(false);
              }}
              sx={{
                borderRadius: 2,
                py: 0.9,
                px: 1.25,
                position: "relative",
                color: selected ? theme.palette.primary.main : theme.palette.text.secondary,
                "&.Mui-selected": {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.14),
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.subtitle}
                primaryTypographyProps={{
                  fontSize: 13,
                  fontWeight: selected ? 700 : 600,
                  color: selected ? theme.palette.primary.main : theme.palette.text.primary,
                }}
                secondaryTypographyProps={{ fontSize: 11 }}
              />
              {item.badge !== undefined && (
                <Box
                  sx={{
                    minWidth: 20,
                    height: 20,
                    px: 0.75,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: selected
                      ? theme.palette.primary.main
                      : theme.palette.app.surfaceSubtle,
                    color: selected ? "#FFFFFF" : theme.palette.text.secondary,
                    border: selected ? "none" : `1px solid ${borderSubtle}`,
                  }}
                >
                  {item.badge}
                </Box>
              )}
            </ListItemButton>
          );
        })}
      </List>
    </Stack>
  );

  return (
    <Box sx={{ display: "flex", gap: 2.5, alignItems: "flex-start" }}>
      <Paper
        elevation={0}
        sx={{
          width: 248,
          flexShrink: 0,
          borderRadius: 2.5,
          border: `1px solid ${borderSubtle}`,
          display: { xs: "none", md: "block" },
          minHeight: 610,
          bgcolor: theme.palette.background.paper,
        }}
      >
        {drawerContent}
      </Paper>

      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: 256 } } }}
      >
        {drawerContent}
      </Drawer>

      <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
        <Paper
          elevation={0}
          sx={{
            px: 2.25,
            py: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${borderSubtle}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            bgcolor: theme.palette.background.paper,
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <IconButton
              size="small"
              onClick={() => setMobileDrawerOpen(true)}
              sx={{ display: { xs: "inline-flex", md: "none" } }}
              aria-label="Open Help Desk menu"
            >
              <MenuIcon fontSize="small" />
            </IconButton>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} lineHeight={1.25}>
                {activeNavItem?.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {activeNavItem?.subtitle}
              </Typography>
            </Box>
          </Stack>

          <Chip
            label="Ticket-less Live Chat + Escalation"
            size="small"
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: theme.palette.primary.dark,
              fontWeight: 600,
              fontSize: 11.5,
              borderRadius: 1.5,
            }}
          />
        </Paper>

        {activeSection === "dashboard" && (
          <AgentDashboardView
            chats={allTrackedChats}
            ticketCount={tickets.length}
          />
        )}

        {activeSection === "all-chats" && (
          <Paper
            elevation={0}
            sx={{ p: 2.5, borderRadius: 2.5, border: `1px solid ${borderSubtle}` }}
          >
            <Stack spacing={2}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ sm: "center" }}
                gap={1.5}
              >
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    All Chats · Agent-Wise Tracking (Admin)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Monitor waiting, open, resolved, and converted chats across all agents
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel id="filter-agent-label">Agent</InputLabel>
                    <Select
                      labelId="filter-agent-label"
                      label="Agent"
                      value={agentFilter}
                      onChange={(e) => setAgentFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Agents</MenuItem>
                      {uniqueAgents.map((name) => (
                        <MenuItem key={name} value={name}>
                          {name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel id="filter-status-label">Status</InputLabel>
                    <Select
                      labelId="filter-status-label"
                      label="Status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Statuses</MenuItem>
                      <MenuItem value="waiting">Waiting</MenuItem>
                      <MenuItem value="active">Open</MenuItem>
                      <MenuItem value="resolved">Resolved</MenuItem>
                      <MenuItem value="converted">Converted</MenuItem>
                      <MenuItem value="closed">Closed (Inactive)</MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
              </Stack>

              <Stack spacing={1.25}>
                {filteredAllChats.map((chat) => {
                  const meta = STATUS_META[chat.status];
                  return (
                    <Paper
                      key={chat.id}
                      variant="outlined"
                      sx={{
                        p: 1.75,
                        borderRadius: 2,
                        borderColor: borderSubtle,
                        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                        "&:hover": {
                          borderColor: alpha(theme.palette.primary.main, 0.45),
                          boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.06)}`,
                        },
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems={{ sm: "center" }}
                        gap={1.25}
                      >
                        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Chip
                              label={meta.label}
                              size="small"
                              sx={getStatusChipSx(chat.status)}
                            />
                            <Typography variant="subtitle2" fontWeight={700}>
                              {chat.employeeName} · {chat.categoryName}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="primary.main"
                              fontWeight={600}
                            >
                              {chat.id}
                            </Typography>
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            Agent: <strong>{chat.agentName}</strong> · {chat.teamName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {chat.lastMessage}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} flexShrink={0}>
                          {isChatEnded(chat.status) && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<DownloadOutlinedIcon />}
                              onClick={() => downloadChatTranscript(chat)}
                            >
                              Download
                            </Button>
                          )}

                          <Button
                            size="small"
                            variant={
                              isChatEnded(chat.status)
                                ? "outlined"
                                : "contained"
                            }
                            onClick={() => openChatInConsole(chat.id)}
                          >
                            {isChatEnded(chat.status)
                              ? "View Transcript"
                              : "Open Thread"}
                          </Button>
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          </Paper>
        )}

        {activeSection === "my-open-chats" && (
          <Stack spacing={2}>
            <Paper
              elevation={0}
              sx={{
                px: 2,
                py: 1,
                borderRadius: 2.5,
                border: `1px solid ${borderSubtle}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  bgcolor: surfaceSubtle,
                  p: 0.4,
                  borderRadius: 2,
                  border: `1px solid ${borderSubtle}`,
                }}
              >
                <Button
                  size="small"
                  variant={myChatsView === "open" ? "contained" : "text"}
                  color={myChatsView === "open" ? "primary" : "inherit"}
                  onClick={() => setMyChatsView("open")}
                  sx={{ px: 1.75, borderRadius: 1.5 }}
                >
                  Open (Console)
                </Button>
                <Button
                  size="small"
                  variant={myChatsView === "all" ? "contained" : "text"}
                  color={myChatsView === "all" ? "primary" : "inherit"}
                  onClick={() => setMyChatsView("all")}
                  sx={{ px: 1.75, borderRadius: 1.5 }}
                >
                  All ({allTrackedChats.length})
                </Button>
              </Stack>

              <Typography variant="caption" color="text.secondary">
                {myChatsView === "open"
                  ? "Live queue, real-time messaging & team handover"
                  : "Full list of open, resolved & converted chats"}
              </Typography>
            </Paper>

            {myChatsView === "all" ? (
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  border: `1px solid ${borderSubtle}`,
                }}
              >
                <Stack spacing={1.25}>
                  {allTrackedChats.map((chat) => {
                    const meta = STATUS_META[chat.status];
                    return (
                      <Paper
                        key={chat.id}
                        variant="outlined"
                        sx={{ p: 1.75, borderRadius: 2 }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          justifyContent="space-between"
                          alignItems={{ sm: "center" }}
                          gap={1}
                        >
                          <Stack spacing={0.4}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Chip
                                label={meta.label}
                                size="small"
                                sx={getStatusChipSx(chat.status)}
                              />
                              <Typography variant="subtitle2" fontWeight={700}>
                                {chat.employeeName} · {chat.categoryName}
                              </Typography>
                            </Stack>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {chat.teamName} · Agent: {chat.agentName} ·{" "}
                              {chat.id}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {chat.lastMessage}
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={1} flexShrink={0}>
                            {isChatEnded(chat.status) && (
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<DownloadOutlinedIcon />}
                                onClick={() => downloadChatTranscript(chat)}
                              >
                                Download
                              </Button>
                            )}

                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => openChatInConsole(chat.id)}
                            >
                              {isChatEnded(chat.status)
                                ? "View Transcript"
                                : "Open in Console"}
                            </Button>
                          </Stack>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              </Paper>
            ) : (
              <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 3 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  border: `1px solid ${borderSubtle}`,
                  height: "100%",
                }}
              >
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Team Broadcast Queue
                  </Typography>

                  {!hasSession && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ForumOutlinedIcon />}
                      onClick={onSimulateIncomingChat}
                    >
                      Simulate Incoming Chat
                    </Button>
                  )}

                  <Stack spacing={1}>
                    {allTrackedChats.map((chat) => {
                      const chatMeta = STATUS_META[chat.status];
                      const isSelected = activeConsoleChat?.id === chat.id;
                      return (
                        <Paper
                          key={chat.id}
                          variant="outlined"
                          onClick={() => setSelectedChatId(chat.id)}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            cursor: "pointer",
                            borderColor: isSelected
                              ? alpha(theme.palette.primary.main, 0.5)
                              : borderSubtle,
                            borderLeftWidth: isSelected ? 3 : 1,
                            borderLeftColor: isSelected
                              ? theme.palette.primary.main
                              : borderSubtle,
                            bgcolor: isSelected
                              ? alpha(theme.palette.primary.main, 0.06)
                              : theme.palette.background.paper,
                            transition: "all 0.15s ease",
                            "&:hover": {
                              borderColor: alpha(theme.palette.primary.main, 0.45),
                              bgcolor: alpha(theme.palette.primary.main, 0.04),
                            },
                          }}
                        >
                          <Stack spacing={0.75}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              gap={0.5}
                            >
                              <Typography variant="subtitle2" fontWeight={700} noWrap>
                                {chat.employeeName}
                              </Typography>
                              <Chip
                                label={chatMeta.label}
                                size="small"
                                sx={getStatusChipSx(chat.status)}
                              />
                            </Stack>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {chat.categoryName} · {chat.teamName}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              noWrap
                            >
                              {chat.lastMessage}
                            </Typography>

                            {chat.isLiveSession &&
                              chat.status === "waiting" &&
                              liveChatTeamAgents.length > 0 && (
                                <Stack spacing={0.75} sx={{ pt: 0.5 }}>
                                  <Typography variant="caption" fontWeight={600}>
                                    Visible to all team agents:
                                  </Typography>
                                  {liveChatTeamAgents.map((member) => (
                                    <Button
                                      key={member.id}
                                      size="small"
                                      variant="outlined"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedChatId(chat.id);
                                        onAcceptChat(member.id);
                                      }}
                                      sx={{
                                        justifyContent: "flex-start",
                                        fontSize: 11.5,
                                      }}
                                    >
                                      Accept as {member.name}
                                    </Button>
                                  ))}
                                </Stack>
                              )}
                          </Stack>
                        </Paper>
                      );
                    })}
                  </Stack>
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 2.5,
                  border: `1px solid ${borderSubtle}`,
                  display: "flex",
                  flexDirection: "column",
                  height: 520,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: `1px solid ${borderSubtle}`,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar sx={{ width: 32, height: 32 }}>
                      <PersonOutlineIcon fontSize="small" />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {activeConsoleChat
                          ? `${activeConsoleChat.employeeName} · Employee`
                          : "Select a chat"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {activeConsoleChat
                          ? `${
                              activeConsoleChat.status === "waiting"
                                ? `Waiting in ${activeConsoleChat.teamName}`
                                : `Handled by ${activeConsoleChat.agentName}`
                            } · ${activeConsoleChat.id}`
                          : "Choose an open or resolved chat from the list"}
                      </Typography>
                    </Box>
                  </Stack>

                  {activeConsoleChat && (
                    <Stack direction="row" spacing={1}>
                      {isChatEnded(activeConsoleChat.status) && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<DownloadOutlinedIcon />}
                          onClick={() =>
                            downloadChatTranscript(activeConsoleChat)
                          }
                        >
                          Download Chat
                        </Button>
                      )}

                      {activeConsoleChat.isLiveSession &&
                        liveChatStatus === "waiting" && (
                          <Button
                            size="small"
                            variant="contained"
                            color="info"
                            onClick={() => onAcceptChat()}
                          >
                            Accept Chat
                          </Button>
                        )}

                      {activeConsoleChat.isLiveSession && !isClosed && (
                        <>
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            startIcon={<CheckCircleOutlineIcon />}
                            onClick={onResolveChat}
                          >
                            Resolve (No Ticket)
                          </Button>

                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<ConfirmationNumberOutlinedIcon />}
                            onClick={onConvertToTicket}
                          >
                            Convert to Ticket
                          </Button>
                        </>
                      )}
                    </Stack>
                  )}
                </Box>

                <Stack
                  spacing={1.25}
                  sx={{
                    flex: 1,
                    overflowY: "auto",
                    p: 2,
                    bgcolor: surfaceSubtle,
                  }}
                >
                  {!activeConsoleChat ? (
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      sx={{ height: "100%", textAlign: "center" }}
                      spacing={1}
                    >
                      <ForumOutlinedIcon
                        color="disabled"
                        sx={{ fontSize: 38 }}
                      />
                      <Typography variant="subtitle2">
                        Select any chat from the left queue or All Chats list
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Or switch to Employee View, choose a category, and click &ldquo;Start Chat&rdquo;.
                      </Typography>
                    </Stack>
                  ) : (
                    activeConsoleChat.messages.map((msg) => {
                      const isAgent = msg.sender === "agent";
                      const isSystem = msg.sender === "system";

                      if (isSystem) {
                        return (
                          <Box
                            key={msg.id}
                            sx={{ textAlign: "center", my: 0.5 }}
                          >
                            <Chip
                              label={msg.text}
                              size="small"
                              variant="outlined"
                              sx={{
                                height: "auto",
                                py: 0.4,
                                "& .MuiChip-label": { whiteSpace: "normal" },
                              }}
                            />
                          </Box>
                        );
                      }

                      return (
                        <Box
                          key={msg.id}
                          sx={{
                            display: "flex",
                            justifyContent: isAgent ? "flex-end" : "flex-start",
                          }}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              px: 1.75,
                              py: 1,
                              maxWidth: "78%",
                              borderRadius: 2,
                              bgcolor: isAgent
                                ? theme.palette.primary.main
                                : theme.palette.background.paper,
                              color: isAgent
                                ? "#FFFFFF"
                                : theme.palette.text.primary,
                              border: isAgent
                                ? "none"
                                : `1px solid ${borderSubtle}`,
                            }}
                          >
                            <Typography variant="body2">{msg.text}</Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                mt: 0.5,
                                opacity: 0.75,
                                fontSize: 10,
                              }}
                            >
                              {isAgent
                                ? activeConsoleChat.agentName
                                : activeConsoleChat.employeeName}{" "}
                              · {msg.timestamp}
                            </Typography>
                          </Paper>
                        </Box>
                      );
                    })
                  )}
                </Stack>

                {activeConsoleChat?.isLiveSession && !isClosed && (
                  <Box
                    sx={{
                      p: 1.5,
                      borderTop: `1px solid ${borderSubtle}`,
                      bgcolor: theme.palette.background.paper,
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Reply to employee in sixtify-frontend..."
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                      />
                      <IconButton
                        color="primary"
                        onClick={handleSend}
                        disabled={!draft.trim()}
                        aria-label="Send agent reply"
                      >
                        <SendIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                )}
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 3 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  border: `1px solid ${borderSubtle}`,
                  height: "100%",
                }}
              >
                <Stack spacing={1.75}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Employee Context &amp; Handover
                  </Typography>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      SOURCE APP &amp; PAGE
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      sixtify-frontend (
                      {activeConsoleChat?.moduleLabel ?? context.label})
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ wordBreak: "break-all", display: "block" }}
                    >
                      {activeConsoleChat?.sourceUrl ?? fullSourceUrl}
                    </Typography>
                  </Box>

                  {activeConsoleChat &&
                    isChatEnded(activeConsoleChat.status) && (
                      <>
                        <Divider />
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<DownloadOutlinedIcon />}
                          onClick={() =>
                            downloadChatTranscript(activeConsoleChat)
                          }
                        >
                          Download Chat (Full Context)
                        </Button>
                      </>
                    )}

                  {activeConsoleChat?.isLiveSession && !isClosed && (
                    <>
                      <Divider />
                      <Stack spacing={1}>
                        <Typography variant="caption" color="text.secondary">
                          WRONG CATEGORY? HAND OVER TO TEAM
                        </Typography>

                        <FormControl fullWidth size="small">
                          <InputLabel id="handover-cat-label">
                            Ticket Category
                          </InputLabel>
                          <Select
                            labelId="handover-cat-label"
                            label="Ticket Category"
                            value={effectiveHandoverCategoryId}
                            onChange={(e) =>
                              setHandoverCategoryId(e.target.value)
                            }
                          >
                            {DEMO_TICKET_CATEGORIES.map((cat) => (
                              <MenuItem key={cat.id} value={cat.id}>
                                {cat.name} ({cat.teamName})
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<SwapHorizIcon />}
                          disabled={
                            effectiveHandoverCategoryId === liveChatCategoryId
                          }
                          onClick={() => {
                            onHandoverChat(effectiveHandoverCategoryId);
                            setHandoverCategoryId(null);
                          }}
                        >
                          Hand Over Chat
                        </Button>
                      </Stack>
                    </>
                  )}

                  {linkedTicketId && (
                    <>
                      <Divider />
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: alpha(theme.palette.primary.main, 0.06),
                          borderColor: alpha(theme.palette.primary.main, 0.25),
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          LINKED SUPPORT TICKET
                        </Typography>
                        <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                          {linkedTicketId}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Escalated to the external ticket portal.
                        </Typography>
                      </Paper>
                    </>
                  )}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};
