"use client";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import TimerOffOutlinedIcon from "@mui/icons-material/TimerOffOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid2";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useMemo } from "react";
import { DEMO_TICKET_CATEGORIES } from "@/services/agentChatEngine";
import type { LiveChatStatus } from "@/types/assistant";

export type DashboardChatItem = {
  id: string;
  employeeName: string;
  categoryName: string;
  teamName: string;
  agentName: string;
  status: LiveChatStatus;
};

type AgentDashboardViewProps = {
  chats: DashboardChatItem[];
  ticketCount: number;
};

const WEEKLY_VOLUME = [
  { day: "Mon", botResolved: 18, chatResolved: 9, escalated: 3 },
  { day: "Tue", botResolved: 22, chatResolved: 11, escalated: 2 },
  { day: "Wed", botResolved: 19, chatResolved: 13, escalated: 4 },
  { day: "Thu", botResolved: 26, chatResolved: 10, escalated: 2 },
  { day: "Fri", botResolved: 24, chatResolved: 12, escalated: 3 },
  { day: "Sat", botResolved: 9, chatResolved: 4, escalated: 1 },
  { day: "Sun", botResolved: 7, chatResolved: 3, escalated: 1 },
] as const;

const AGENT_RESPONSE_TIME_DEMO: Record<string, string> = {
  "Kabir Nair": "1m 42s",
  "Aarohi Shah": "2m 08s",
  "Dev Patel": "1m 55s",
  "Neha Kulkarni": "2m 15s",
  "Rohan Mehta": "2m 30s",
  "Riya Verma": "1m 38s",
  "Meera Joshi": "2m 04s",
  "Sagar Jain": "2m 21s",
};

export const AgentDashboardView = ({
  chats,
  ticketCount,
}: AgentDashboardViewProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  const metrics = useMemo(() => {
    const waiting = chats.filter((c) => c.status === "waiting").length;
    const open = chats.filter((c) => c.status === "active").length;
    const resolved = chats.filter((c) => c.status === "resolved").length;
    const converted = chats.filter((c) => c.status === "converted").length;
    const closed = chats.filter((c) => c.status === "closed").length;
    const total = chats.length;
    const outcomeTotal = resolved + converted;
    const deflectionRate =
      outcomeTotal > 0 ? Math.round((resolved / outcomeTotal) * 100) : 100;
    const escalationRate =
      total > 0 ? Math.round((converted / total) * 100) : 0;
    const abandonmentRate =
      total > 0 ? Math.round((closed / total) * 100) : 0;

    return {
      waiting,
      open,
      resolved,
      converted,
      closed,
      total,
      deflectionRate,
      escalationRate,
      abandonmentRate,
    };
  }, [chats]);

  const categoryBreakdown = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...DEMO_TICKET_CATEGORIES.map(
        (cat) => chats.filter((c) => c.categoryName === cat.name).length
      )
    );

    return DEMO_TICKET_CATEGORIES.map((cat) => {
      const count = chats.filter((c) => c.categoryName === cat.name).length;
      const pct = metrics.total > 0 ? Math.round((count / metrics.total) * 100) : 0;
      return {
        id: cat.id,
        name: cat.name,
        teamName: cat.teamName,
        count,
        pct,
        barWidth: Math.round((count / maxCount) * 100),
      };
    }).sort((a, b) => b.count - a.count);
  }, [chats, metrics.total]);

  const agentRows = useMemo(() => {
    const map = new Map<string, { name: string; teamName: string }>();
    for (const cat of DEMO_TICKET_CATEGORIES) {
      for (const agent of cat.agents) {
        if (!map.has(agent.name)) {
          map.set(agent.name, { name: agent.name, teamName: cat.teamName });
        }
      }
    }

    return Array.from(map.values()).map(({ name, teamName }) => {
      const openCount = chats.filter(
        (c) => c.agentName === name && c.status === "active"
      ).length;
      const resolvedCount = chats.filter(
        (c) => c.agentName === name && c.status === "resolved"
      ).length;
      const convertedCount = chats.filter(
        (c) => c.agentName === name && c.status === "converted"
      ).length;
      const handledTotal = openCount + resolvedCount + convertedCount;
      const resolutionRate =
        resolvedCount + convertedCount > 0
          ? Math.round((resolvedCount / (resolvedCount + convertedCount)) * 100)
          : handledTotal > 0
            ? 100
            : 0;

      return {
        name,
        teamName,
        openCount,
        resolvedCount,
        convertedCount,
        handledTotal,
        resolutionRate,
        avgResponse: AGENT_RESPONSE_TIME_DEMO[name] ?? "2m 00s",
      };
    });
  }, [chats]);

  const donutSegments = [
    {
      label: "Waiting in Queue",
      value: metrics.waiting,
      color: theme.palette.warning.main,
    },
    {
      label: "Open Chats",
      value: metrics.open,
      color: theme.palette.info.main,
    },
    {
      label: "Resolved (No Ticket)",
      value: metrics.resolved,
      color: theme.palette.success.main,
    },
    {
      label: "Converted to Ticket",
      value: metrics.converted,
      color: theme.palette.primary.main,
    },
    {
      label: "Timed Out / Closed",
      value: metrics.closed,
      color: theme.palette.error.main,
    },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutArcs = donutSegments.reduce<{
    offset: number;
    items: {
      label: string;
      value: number;
      color: string;
      dashArray: string;
      dashOffset: number;
    }[];
  }>(
    (acc, seg) => {
      const ratio = metrics.total > 0 ? seg.value / metrics.total : 0;
      const length = ratio * circumference;
      return {
        offset: acc.offset + length,
        items: [
          ...acc.items,
          {
            ...seg,
            dashArray: `${length} ${circumference}`,
            dashOffset: -acc.offset,
          },
        ],
      };
    },
    { offset: 0, items: [] }
  ).items;

  const maxWeeklyTotal = Math.max(
    ...WEEKLY_VOLUME.map((d) => d.botResolved + d.chatResolved + d.escalated)
  );

  const kpiCards = [
    {
      label: "Waiting in Queue",
      value: metrics.waiting,
      subtext: "Broadcast to team agents",
      color: theme.palette.warning.main,
      icon: <HourglassEmptyOutlinedIcon fontSize="small" />,
    },
    {
      label: "Open Live Chats",
      value: metrics.open,
      subtext: "Actively handled right now",
      color: theme.palette.info.main,
      icon: <ForumOutlinedIcon fontSize="small" />,
    },
    {
      label: "Resolved (No Ticket)",
      value: metrics.resolved,
      subtext: `${metrics.deflectionRate}% ticket-less resolution`,
      color: theme.palette.success.main,
      icon: <CheckCircleOutlineIcon fontSize="small" />,
    },
    {
      label: "Converted / Tickets",
      value: ticketCount || metrics.converted,
      subtext: `${metrics.escalationRate}% live chat escalation`,
      color: theme.palette.primary.main,
      icon: <ConfirmationNumberOutlinedIcon fontSize="small" />,
    },
    {
      label: "Timed Out / Abandoned",
      value: metrics.closed,
      subtext: `${metrics.abandonmentRate}% inactive close (excl. from resolution)`,
      color: theme.palette.error.main,
      icon: <TimerOffOutlinedIcon fontSize="small" />,
    },
  ];

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {kpiCards.map((card) => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: `1px solid ${borderSubtle}`,
                borderLeft: `4px solid ${card.color}`,
                height: "100%",
              }}
            >
              <Stack spacing={0.75}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {card.label}
                  </Typography>
                  <Box
                    sx={{
                      color: card.color,
                      bgcolor: alpha(card.color, 0.12),
                      p: 0.6,
                      borderRadius: 1.25,
                      display: "inline-flex",
                    }}
                  >
                    {card.icon}
                  </Box>
                </Stack>

                <Typography variant="h4" fontWeight={700} sx={{ color: card.color }}>
                  {card.value}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {card.subtext}
                </Typography>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              border: `1px solid ${borderSubtle}`,
              height: "100%",
            }}
          >
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
              Live Chat Status Breakdown
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={3}
              alignItems="center"
              justifyContent="center"
            >
              <Box
                sx={{
                  position: "relative",
                  width: 150,
                  height: 150,
                  flexShrink: 0,
                }}
              >
                <svg viewBox="0 0 150 150" width="150" height="150">
                  <circle
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={alpha(theme.palette.text.disabled, 0.2)}
                    strokeWidth="18"
                  />
                  {donutArcs.map((arc) => (
                    <circle
                      key={arc.label}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth="18"
                      strokeDasharray={arc.dashArray}
                      strokeDashoffset={arc.dashOffset}
                      transform="rotate(-90 75 75)"
                      strokeLinecap="butt"
                    />
                  ))}
                </svg>

                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{ position: "absolute", inset: 0 }}
                >
                  <Typography variant="h5" fontWeight={700}>
                    {metrics.total}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Chats
                  </Typography>
                </Stack>
              </Box>

              <Stack spacing={1} sx={{ width: "100%", maxWidth: 210 }}>
                {donutSegments.map((seg) => {
                  const pct =
                    metrics.total > 0
                      ? Math.round((seg.value / metrics.total) * 100)
                      : 0;
                  return (
                    <Stack
                      key={seg.label}
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            bgcolor: seg.color,
                          }}
                        />
                        <Typography variant="caption" fontWeight={500}>
                          {seg.label}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" fontWeight={700}>
                        {seg.value} ({pct}%)
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              border: `1px solid ${borderSubtle}`,
              height: "100%",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>
                  Chats by Ticket Category
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Distribution across support teams
                </Typography>
              </Box>
              <Chip
                icon={<TrendingUpOutlinedIcon sx={{ fontSize: 14 }} />}
                label={`${metrics.deflectionRate}% No-Ticket Rate`}
                size="small"
                color="success"
                variant="outlined"
              />
            </Stack>

            <Stack spacing={1.5}>
              {categoryBreakdown.map((cat) => (
                <Stack key={cat.id} spacing={0.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" fontWeight={600}>
                      {cat.name}{" "}
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                      >
                        · {cat.teamName}
                      </Typography>
                    </Typography>
                    <Typography variant="caption" fontWeight={700}>
                      {cat.count} ({cat.pct}%)
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={cat.barWidth}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: surfaceSubtle,
                    }}
                  />
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 2.5,
          border: `1px solid ${borderSubtle}`,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ sm: "center" }}
          spacing={1}
          sx={{ mb: 2.5 }}
        >
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              7-Day Support Resolution Trend
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Assistant self-service vs. ticket-less live chat vs. escalated tickets (demo trend)
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            {[
              { label: "Bot Resolved", color: theme.palette.success.main },
              { label: "Live Chat Resolved", color: theme.palette.info.main },
              { label: "Escalated Ticket", color: theme.palette.warning.main },
            ].map((item) => (
              <Stack
                key={item.label}
                direction="row"
                spacing={0.5}
                alignItems="center"
              >
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: 0.5,
                    bgcolor: item.color,
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: { xs: 1, sm: 2.5 },
            height: 180,
            px: { xs: 0.5, sm: 2 },
            borderBottom: `1px solid ${borderSubtle}`,
            pb: 1,
          }}
        >
          {WEEKLY_VOLUME.map((day) => {
            const total = day.botResolved + day.chatResolved + day.escalated;
            const botH = (day.botResolved / maxWeeklyTotal) * 140;
            const chatH = (day.chatResolved / maxWeeklyTotal) * 140;
            const escH = (day.escalated / maxWeeklyTotal) * 140;

            return (
              <Tooltip
                key={day.day}
                title={`${day.day}: ${day.botResolved} Bot · ${day.chatResolved} Live Chat · ${day.escalated} Ticket`}
              >
                <Stack
                  alignItems="center"
                  spacing={0.75}
                  sx={{ flex: 1, cursor: "pointer" }}
                >
                  <Typography variant="caption" fontWeight={600} color="text.secondary">
                    {total}
                  </Typography>
                  <Box
                    sx={{
                      width: "100%",
                      maxWidth: 44,
                      display: "flex",
                      flexDirection: "column-reverse",
                      borderRadius: "6px 6px 0 0",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        height: botH,
                        bgcolor: theme.palette.success.main,
                      }}
                    />
                    <Box
                      sx={{
                        height: chatH,
                        bgcolor: theme.palette.info.main,
                      }}
                    />
                    <Box
                      sx={{
                        height: escH,
                        bgcolor: theme.palette.warning.main,
                      }}
                    />
                  </Box>
                </Stack>
              </Tooltip>
            );
          })}
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            px: { xs: 0.5, sm: 2 },
            pt: 1,
          }}
        >
          {WEEKLY_VOLUME.map((day) => (
            <Typography
              key={day.day}
              variant="caption"
              color="text.secondary"
              fontWeight={600}
              sx={{ flex: 1, textAlign: "center" }}
            >
              {day.day}
            </Typography>
          ))}
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 2.5,
          border: `1px solid ${borderSubtle}`,
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
          Agent Workload &amp; Performance
        </Typography>

        <Grid container spacing={1.5}>
          {agentRows.map((agent) => (
            <Grid key={agent.name} size={{ xs: 12, sm: 6, lg: 3 }}>
              <Paper
                variant="outlined"
                sx={{ p: 1.75, borderRadius: 2, bgcolor: surfaceSubtle }}
              >
                <Stack spacing={1}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle2" fontWeight={700} noWrap>
                        {agent.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {agent.teamName}
                      </Typography>
                    </Box>
                    <Chip
                      label={agent.avgResponse}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>

                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    <Chip
                      label={`${agent.openCount} Open`}
                      size="small"
                      color={agent.openCount > 0 ? "info" : "default"}
                      variant="outlined"
                    />
                    <Chip
                      label={`${agent.resolvedCount} Resolved`}
                      size="small"
                      color={agent.resolvedCount > 0 ? "success" : "default"}
                      variant="outlined"
                    />
                  </Stack>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.4 }}>
                      <Typography variant="caption" color="text.secondary">
                        Ticket-less Resolution
                      </Typography>
                      <Typography variant="caption" fontWeight={700}>
                        {agent.resolutionRate}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={agent.resolutionRate}
                      color="success"
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Stack>
  );
};
