"use client";

import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import AppBar from "@mui/material/AppBar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonGroup from "@mui/material/ButtonGroup";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid2";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { useThemeMode } from "@/app/providers";
import { AgentConsoleView } from "@/components/AgentConsole/AgentConsoleView";
import { AssistantLauncher } from "@/components/Assistant/AssistantLauncher";
import { AssistantPanel } from "@/components/Assistant/AssistantPanel";
import { DemoControlPanel } from "@/components/Demo/DemoControlPanel";
import { HRMSDashboard } from "@/components/HRMS/HRMSDashboard";
import { ModuleNavigation } from "@/components/HRMS/ModuleNavigation";
import { HelpCenterPage } from "@/components/HelpCenter/HelpCenterPage";
import { RaiseRequestDialog } from "@/components/Tickets/RaiseRequestDialog";
import { TicketConfirmation } from "@/components/Tickets/TicketConfirmation";
import { useSupportAssistant } from "@/hooks/useSupportAssistant";

export default function HomePage() {
  const theme = useTheme();
  const { mode, toggleMode } = useThemeMode();
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [workspaceView, setWorkspaceView] = useState<"employee" | "agent">(
    "employee"
  );

  const assistant = useSupportAssistant();

  const hasLiveChatAttention =
    assistant.liveChatStatus === "waiting" ||
    assistant.liveChatStatus === "active";

  const handleOpenWithQuery = (query: string) => {
    assistant.setOpen(true);
    if (query.trim()) {
      assistant.sendQuery(query);
    }
  };

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: theme.palette.background.default }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: `1px solid ${theme.palette.app.borderSubtle}`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", gap: 2, minHeight: { xs: 56, sm: 60 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: theme.palette.primary.main,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 16,
                letterSpacing: "-0.03em",
              }}
            >
              S.
            </Box>

            <Box>
              <Typography variant="subtitle1" fontSize={15} fontWeight={700} lineHeight={1.2}>
                Sixtifi
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize={11}>
                {workspaceView === "agent" ? "Help Desk · Agent Console" : assistant.context.label}
              </Typography>
            </Box>

            <Chip
              label="Demo Mode · Simulated Intelligence"
              size="small"
              variant="outlined"
              color="secondary"
              sx={{
                display: { xs: "none", md: "inline-flex" },
                fontSize: 11,
                bgcolor: theme.palette.app.assistantSurface,
                borderColor: theme.palette.app.assistantBorder,
              }}
            />
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <ButtonGroup
              size="small"
              variant="outlined"
              sx={{
                bgcolor: theme.palette.app.surfaceSubtle,
                p: 0.35,
                borderRadius: 2,
                border: `1px solid ${theme.palette.app.borderSubtle}`,
                "& .MuiButtonGroup-grouped": {
                  border: "none !important",
                  borderRadius: "6px !important",
                  px: 1.5,
                },
              }}
            >
              <Button
                variant={workspaceView === "employee" ? "contained" : "text"}
                color={workspaceView === "employee" ? "primary" : "inherit"}
                onClick={() => setWorkspaceView("employee")}
              >
                Employee (HRMS)
              </Button>

              <Badge
                color="warning"
                variant="dot"
                invisible={!hasLiveChatAttention}
              >
                <Button
                  variant={workspaceView === "agent" ? "contained" : "text"}
                  color={workspaceView === "agent" ? "primary" : "inherit"}
                  onClick={() => setWorkspaceView("agent")}
                >
                  Agent Console
                </Button>
              </Badge>
            </ButtonGroup>

            <Button
              size="small"
              variant="outlined"
              startIcon={<ScienceOutlinedIcon />}
              onClick={() => setDemoDrawerOpen(true)}
            >
              Demo Controls
            </Button>

            <Button
              size="small"
              variant="contained"
              color="secondary"
              startIcon={<SupportAgentIcon />}
              onClick={() => assistant.setOpen(true)}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              Assistant
            </Button>

            <Tooltip title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}>
              <IconButton
                size="small"
                aria-label="Toggle color theme"
                onClick={toggleMode}
              >
                {mode === "light" ? (
                  <DarkModeOutlinedIcon fontSize="small" />
                ) : (
                  <LightModeOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ maxWidth: 1440, mx: "auto", px: { xs: 1.5, md: 3 }, pt: 2.5, pb: 10 }}>
        {workspaceView === "agent" ? (
          <AgentConsoleView
            liveChatStatus={assistant.liveChatStatus}
            liveChatCategoryId={assistant.liveChatCategoryId}
            liveChatCategoryName={assistant.liveChatCategoryName}
            liveChatTeamName={assistant.liveChatTeamName}
            liveChatTeamAgents={assistant.liveChatTeamAgents}
            assignedAgent={assistant.assignedAgent}
            agentMessages={assistant.agentMessages}
            context={assistant.context}
            lastUserQuery={assistant.lastUserQuery}
            lastReadArticleTitle={assistant.lastReadArticleTitle}
            sessionReference={assistant.sessionReference}
            escalationSummary={assistant.escalationSummary}
            linkedTicketId={assistant.linkedTicketId}
            tickets={assistant.tickets}
            onAcceptChat={assistant.acceptLiveChat}
            onHandoverChat={assistant.handoverLiveChat}
            onSendMessage={assistant.sendAgentConsoleMessage}
            onResolveChat={assistant.resolveLiveChat}
            onConvertToTicket={assistant.convertLiveChatToTicket}
            onSimulateIncomingChat={assistant.startAgentChat}
          />
        ) : (
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 2.5 }}>
              <ModuleNavigation
                activeModule={assistant.context.module}
                onSelectModule={assistant.setContextModule}
              />
            </Grid>

            <Grid size={{ xs: 12, lg: 9.5 }}>
              {assistant.context.module === "help-center" ? (
                <HelpCenterPage onOpenAssistantWithQuery={handleOpenWithQuery} />
              ) : (
                <HRMSDashboard
                  module={assistant.context.module}
                  onAskAssistant={handleOpenWithQuery}
                />
              )}
            </Grid>
          </Grid>
        )}
      </Box>

      {workspaceView === "employee" && (
        <>
          <AssistantLauncher
            isOpen={assistant.isOpen}
            onOpen={() => assistant.setOpen(true)}
          />

          <AssistantPanel
            isOpen={assistant.isOpen}
            contextLabel={assistant.context.label}
            chatMode={assistant.chatMode}
            assignedAgent={assistant.assignedAgent}
            liveChatStatus={assistant.liveChatStatus}
            closeReason={assistant.closeReason}
            queueWaitTimedOut={assistant.queueWaitTimedOut}
            messages={assistant.messages}
            agentMessages={assistant.agentMessages}
            chatHistory={assistant.chatHistory}
            isAgentTyping={assistant.isAgentTyping}
            suggestedArticles={assistant.suggestedArticles}
            conversationState={assistant.conversationState}
            currentTroubleshootingNode={assistant.currentTroubleshootingNode}
            activeArticle={assistant.activeArticle}
            onClose={() => assistant.setOpen(false)}
            onReset={assistant.resetConversation}
            onOpenAgentTab={assistant.openAgentTab}
            onStartAgentChat={assistant.startAgentChat}
            onStartNewAgentChat={assistant.startNewAgentChat}
            onConvertToTicket={assistant.convertLiveChatToTicket}
            onSwitchToAssistant={assistant.switchToAssistantMode}
            onSendQuery={(query) => assistant.sendQuery(query)}
            onSelectSuggestedArticle={assistant.selectSuggestedArticle}
            onReadArticle={assistant.openArticle}
            onCloseArticle={assistant.closeArticle}
            onSelectClarification={assistant.selectClarificationOption}
            onFeedback={assistant.submitFeedback}
            onStartTroubleshooting={assistant.startTroubleshooting}
            onSelectTroubleshootingOption={assistant.selectTroubleshootingOption}
            onOfferEscalation={assistant.offerEscalation}
            onOpenRaiseRequest={assistant.openRaiseRequest}
          />
        </>
      )}

      <RaiseRequestDialog
        open={assistant.isRaiseRequestOpen}
        summary={assistant.escalationSummary}
        onClose={assistant.closeRaiseRequest}
        onSubmit={assistant.submitSimulatedTicket}
      />

      <TicketConfirmation
        ticket={assistant.submittedTicket}
        onBackToHelpCenter={() => {
          assistant.clearTicketConfirmation();
          assistant.setContextModule("help-center");
          assistant.setOpen(false);
        }}
      />

      <DemoControlPanel
        open={demoDrawerOpen}
        currentModule={assistant.context.module}
        conversationState={assistant.conversationState}
        currentIntent={assistant.currentIntent}
        lastDetection={assistant.lastDetection}
        retrievedArticles={assistant.retrievedArticles}
        escalationEnabled={assistant.escalationEnabled}
        activeScenarioId={assistant.activeScenarioId}
        onClose={() => setDemoDrawerOpen(false)}
        onSelectModule={assistant.setContextModule}
        onRunScenario={(scenarioId) => {
          assistant.runDemoScenario(scenarioId);
          setDemoDrawerOpen(false);
        }}
        onResetConversation={assistant.resetConversation}
      />
    </Box>
  );
}
