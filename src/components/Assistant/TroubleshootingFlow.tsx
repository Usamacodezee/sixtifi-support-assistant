"use client";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { TroubleshootingNode, TroubleshootingOption } from "@/types/assistant";

export type TroubleshootingFlowProps = {
  node: TroubleshootingNode;
  disabled?: boolean;
  onSelectOption: (option: TroubleshootingOption) => void;
};

export const TroubleshootingFlow = ({
  node,
  disabled = false,
  onSelectOption,
}: TroubleshootingFlowProps) => {
  const theme = useTheme();
  const { assistantBorder, assistantSurface } = theme.palette.app;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        bgcolor: assistantSurface,
        borderColor: assistantBorder,
      }}
    >
      <Stack spacing={1}>
        <Typography variant="subtitle2" fontSize={13}>
          {node.question}
        </Typography>

        {node.helperText && (
          <Typography variant="caption" color="text.secondary">
            {node.helperText}
          </Typography>
        )}

        <Stack spacing={0.75}>
          {node.options.map((option) => (
            <Button
              key={option.id}
              variant="outlined"
              size="small"
              disabled={disabled}
              endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
              onClick={() => onSelectOption(option)}
              sx={{
                justifyContent: "space-between",
                textAlign: "left",
                bgcolor: theme.palette.background.paper,
                fontSize: 12.5,
                py: 0.75,
              }}
            >
              {option.label}
            </Button>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
};
