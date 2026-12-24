"use client";

import AttachFileIcon from "@mui/icons-material/AttachFile";
import ClearIcon from "@mui/icons-material/Clear";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SendIcon from "@mui/icons-material/Send";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import { useTheme } from "@mui/material/styles";
import { type RefObject, useRef, useState } from "react";
import type { AgentProfile, ChatMode } from "@/types/assistant";

export type MessageInputProps = {
  disabled?: boolean;
  chatMode: ChatMode;
  assignedAgent: AgentProfile | null;
  inputRef?: RefObject<HTMLInputElement | null>;
  onSend: (text: string) => void;
  onStartAgentChat: () => void;
  onSwitchToAssistant: () => void;
  onRequestHumanSupport: () => void;
};

export const MessageInput = ({
  disabled = false,
  chatMode,
  assignedAgent,
  inputRef,
  onSend,
  onStartAgentChat,
  onSwitchToAssistant,
  onRequestHumanSupport,
}: MessageInputProps) => {
  const theme = useTheme();
  const { borderSubtle } = theme.palette.app;
  const [value, setValue] = useState("");
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) {
      return;
    }
    const payload = attachedFileName
      ? `${trimmed} [Attached: ${attachedFileName}]`
      : trimmed;
    onSend(payload);
    setValue("");
    setAttachedFileName(null);
  };

  return (
    <Box
      sx={{
        p: 1.5,
        borderTop: `1px solid ${borderSubtle}`,
        bgcolor: theme.palette.background.paper,
      }}
    >
      <Stack spacing={1}>
        {attachedFileName && (
          <Box>
            <Chip
              size="small"
              label={`Attachment (demo): ${attachedFileName}`}
              onDelete={() => setAttachedFileName(null)}
              sx={{ fontSize: 11.5 }}
            />
          </Box>
        )}

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                setAttachedFileName(file.name);
              }
              event.target.value = "";
            }}
          />

          <Tooltip title="Attach file (demo)">
            <IconButton
              size="small"
              aria-label="Attach file"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
            >
              <AttachFileIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <TextField
            fullWidth
            size="small"
            inputRef={inputRef}
            disabled={disabled}
            placeholder={
              chatMode === "agent"
                ? `Message ${assignedAgent?.name ?? "Support Agent"} (Live Chat)...`
                : "Ask a question about leave, attendance, payroll..."
            }
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSubmit();
              }
            }}
            slotProps={{
              input: {
                sx: { fontSize: 13 },
                endAdornment: value ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear input"
                      onClick={() => setValue("")}
                    >
                      <ClearIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />

          <IconButton
            color="primary"
            aria-label="Send message"
            disabled={disabled || !value.trim()}
            onClick={handleSubmit}
          >
            <SendIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
          {chatMode === "agent" ? (
            <Button
              size="small"
              startIcon={<SmartToyOutlinedIcon sx={{ fontSize: 14 }} />}
              onClick={onSwitchToAssistant}
              sx={{ fontSize: 11.5, py: 0.2, px: 0.75 }}
            >
              Back to Assistant
            </Button>
          ) : (
            <Button
              size="small"
              startIcon={<PersonOutlineIcon sx={{ fontSize: 14 }} />}
              onClick={onStartAgentChat}
              sx={{ fontSize: 11.5, py: 0.2, px: 0.75 }}
            >
              Chat with Agent
            </Button>
          )}

          <Button
            size="small"
            startIcon={<SupportAgentOutlinedIcon sx={{ fontSize: 14 }} />}
            onClick={onRequestHumanSupport}
            sx={{ fontSize: 11.5, py: 0.2, px: 0.75 }}
          >
            Raise Request
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};
