"use client";

import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { DEMO_SCENARIOS } from "@/data/suggestions";

export type DemoScenarioSelectorProps = {
  activeScenarioId: string | null;
  onRunScenario: (scenarioId: string) => void;
};

export const DemoScenarioSelector = ({
  activeScenarioId,
  onRunScenario,
}: DemoScenarioSelectorProps) => {
  const theme = useTheme();
  const { borderSubtle, surfaceSubtle } = theme.palette.app;

  return (
    <Stack spacing={1}>
      {DEMO_SCENARIOS.map((scenario) => {
        const isActive = activeScenarioId === scenario.id;

        return (
          <Paper
            key={scenario.id}
            variant="outlined"
            sx={{
              p: 1.25,
              borderRadius: 1.5,
              borderColor: isActive ? theme.palette.primary.main : borderSubtle,
              bgcolor: isActive ? surfaceSubtle : theme.palette.background.paper,
            }}
          >
            <Stack spacing={0.75}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Chip
                    label={`Scenario ${scenario.code}`}
                    size="small"
                    color={isActive ? "primary" : "default"}
                    sx={{ height: 20, fontSize: 10.5 }}
                  />
                  <Typography variant="subtitle2" fontSize={12.5}>
                    {scenario.title}
                  </Typography>
                </Stack>

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PlayArrowIcon sx={{ fontSize: 14 }} />}
                  onClick={() => onRunScenario(scenario.id)}
                  sx={{ fontSize: 11, py: 0.2, px: 1 }}
                >
                  Run
                </Button>
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.35 }}>
                {scenario.subtitle}
              </Typography>
            </Stack>
          </Paper>
        );
      })}
    </Stack>
  );
};
