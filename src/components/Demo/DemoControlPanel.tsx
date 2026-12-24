"use client";

import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { APP_CONTEXTS } from "@/data/suggestions";
import type { HrmsModuleId, RankedArticle } from "@/types/article";
import type {
  ConversationState,
  IntentDetectionResult,
  IntentId,
} from "@/types/assistant";
import { DemoScenarioSelector } from "./DemoScenarioSelector";

export type DemoControlPanelProps = {
  open: boolean;
  currentModule: HrmsModuleId;
  conversationState: ConversationState;
  currentIntent: IntentId;
  lastDetection: IntentDetectionResult | null;
  retrievedArticles: RankedArticle[];
  escalationEnabled: boolean;
  activeScenarioId: string | null;
  onClose: () => void;
  onSelectModule: (module: HrmsModuleId) => void;
  onRunScenario: (scenarioId: string) => void;
  onResetConversation: () => void;
};

export const DemoControlPanel = ({
  open,
  currentModule,
  conversationState,
  currentIntent,
  lastDetection,
  retrievedArticles,
  escalationEnabled,
  activeScenarioId,
  onClose,
  onSelectModule,
  onRunScenario,
  onResetConversation,
}: DemoControlPanelProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: { width: { xs: "100vw", sm: 380 }, p: 2.25 },
        },
      }}
    >
      <Stack spacing={2.25} sx={{ height: "100%", overflowY: "auto" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <ScienceOutlinedIcon color="secondary" fontSize="small" />
            <Box>
              <Typography variant="subtitle1" fontSize={15}>
                Demo Control Panel
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Demo Mode · Simulated Intelligence
              </Typography>
            </Box>
          </Stack>

          <IconButton size="small" aria-label="Close demo panel" onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Divider />

        <Stack spacing={1.25}>
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            CONTEXT SWITCHER
          </Typography>

          <FormControl fullWidth size="small">
            <InputLabel id="demo-context-label">Active Application Context</InputLabel>
            <Select
              labelId="demo-context-label"
              label="Active Application Context"
              value={currentModule}
              onChange={(event) => {
                const matched = Object.values(APP_CONTEXTS).find(
                  (ctx) => ctx.module === event.target.value
                );
                if (matched) {
                  onSelectModule(matched.module);
                }
              }}
            >
              {Object.values(APP_CONTEXTS).map((ctx) => (
                <MenuItem key={ctx.module} value={ctx.module}>
                  {ctx.label} ({ctx.route})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={onResetConversation}
          >
            Reset Conversation
          </Button>
        </Stack>

        <Divider />

        <Stack spacing={1}>
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            ENGINE TELEMETRY (INTERNAL)
          </Typography>

          <Paper
            variant="outlined"
            sx={{ p: 1.5, borderRadius: 1.5, bgcolor: surfaceSubtle, borderColor: borderSubtle }}
          >
            <Stack spacing={1}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" color="text.secondary">
                  Conversation State
                </Typography>
                <Chip label={conversationState} size="small" color="primary" variant="outlined" />
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" color="text.secondary">
                  Detected Intent
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {currentIntent}
                  {lastDetection ? ` (${lastDetection.confidence}%)` : ""}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" color="text.secondary">
                  Escalation Enabled
                </Typography>
                <Chip
                  label={escalationEnabled ? "Yes" : "No"}
                  size="small"
                  color={escalationEnabled ? "warning" : "default"}
                  variant="outlined"
                />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Retrieved Articles & Relevance Scores
                </Typography>
                {retrievedArticles.length > 0 ? (
                  <Stack spacing={0.35} sx={{ mt: 0.5 }}>
                    {retrievedArticles.map(({ article, score }) => (
                      <Typography key={article.id} variant="caption">
                        • {article.id} — Score: {score}
                      </Typography>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    None
                  </Typography>
                )}
              </Box>
            </Stack>
          </Paper>
        </Stack>

        <Divider />

        <Stack spacing={1}>
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            PREDEFINED DEMO SCENARIOS
          </Typography>
          <DemoScenarioSelector
            activeScenarioId={activeScenarioId}
            onRunScenario={onRunScenario}
          />
        </Stack>
      </Stack>
    </Drawer>
  );
};
