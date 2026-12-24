"use client";

import AttachFileIcon from "@mui/icons-material/AttachFile";
import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid2";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { TICKET_CATEGORIES } from "@/data/suggestions";
import type { EscalationSummary } from "@/types/assistant";
import type {
  RaiseRequestFormValues,
  TicketAttachment,
  TicketPriority,
} from "@/types/ticket";

const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

export type RaiseRequestDialogProps = {
  open: boolean;
  summary: EscalationSummary | null;
  onClose: () => void;
  onSubmit: (values: RaiseRequestFormValues) => void;
};

type RaiseRequestFormProps = {
  summary: EscalationSummary | null;
  onClose: () => void;
  onSubmit: (values: RaiseRequestFormValues) => void;
};

const RaiseRequestDialogContent = ({
  summary,
  onClose,
  onSubmit,
}: RaiseRequestFormProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<string>(
    summary?.suggestedCategory ?? TICKET_CATEGORIES[0]
  );
  const [priority, setPriority] = useState<TicketPriority>(
    summary?.suggestedPriority ?? "Medium"
  );
  const [subject, setSubject] = useState(summary?.suggestedSubject ?? "");
  const [description, setDescription] = useState(
    summary?.formattedDescription ?? ""
  );
  const [attachments, setAttachments] = useState<TicketAttachment[]>([]);

  const handleAddFiles = (files: FileList | null) => {
    if (!files) {
      return;
    }
    const nextAttachments: TicketAttachment[] = Array.from(files).map(
      (file, index) => ({
        id: `att-${Date.now()}-${index}`,
        name: file.name,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        type: file.type || "application/octet-stream",
      })
    );
    setAttachments((prev) => [...prev, ...nextAttachments]);
  };

  const canSubmit = subject.trim().length > 0 && description.trim().length > 0;

  return (
    <>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box>
          <Typography variant="h6" fontSize={18}>
            Raise Support Request
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Prefilled from your Sixtifi Assistant conversation · Review and edit before submitting
          </Typography>
        </Box>

        <IconButton size="small" aria-label="Close dialog" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.25}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 7 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="ticket-category-label">Category</InputLabel>
                <Select
                  labelId="ticket-category-label"
                  label="Category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {TICKET_CATEGORIES.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 5 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="ticket-priority-label">Priority</InputLabel>
                <Select
                  labelId="ticket-priority-label"
                  label="Priority"
                  value={priority}
                  onChange={(event) => {
                    const matched = PRIORITIES.find(
                      (item) => item === event.target.value
                    );
                    if (matched) {
                      setPriority(matched);
                    }
                  }}
                >
                  {PRIORITIES.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <TextField
            fullWidth
            size="small"
            label="Subject"
            required
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />

          <TextField
            fullWidth
            multiline
            minRows={8}
            maxRows={14}
            label="Description"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            slotProps={{
              input: {
                sx: { fontFamily: "inherit", fontSize: 13.5, lineHeight: 1.55 },
              },
            }}
          />

          <Box>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                handleAddFiles(event.target.files);
                event.target.value = "";
              }}
            />

            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
              <Button
                variant="outlined"
                size="small"
                startIcon={<AttachFileIcon />}
                onClick={() => fileInputRef.current?.click()}
              >
                Add Attachment (Demo)
              </Button>

              <Typography variant="caption" color="text.secondary">
                Optional screenshots or supporting documents
              </Typography>
            </Stack>

            {attachments.length > 0 && (
              <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1.25 }}>
                {attachments.map((file) => (
                  <Chip
                    key={file.id}
                    size="small"
                    label={`${file.name} (${file.sizeLabel})`}
                    onDelete={() =>
                      setAttachments((prev) =>
                        prev.filter((item) => item.id !== file.id)
                      )
                    }
                  />
                ))}
              </Stack>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>

        <Button
          variant="contained"
          disabled={!canSubmit}
          onClick={() =>
            onSubmit({
              category,
              priority,
              subject: subject.trim(),
              description: description.trim(),
              attachments,
            })
          }
        >
          Submit Request
        </Button>
      </DialogActions>
    </>
  );
};

export const RaiseRequestDialog = ({
  open,
  summary,
  onClose,
  onSubmit,
}: RaiseRequestDialogProps) => {
  if (!open) {
    return null;
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <RaiseRequestDialogContent
        key={`${summary?.sessionReference ?? "empty"}-${summary?.suggestedSubject ?? ""}`}
        summary={summary}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Dialog>
  );
};
