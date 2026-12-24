"use client";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import type { SimulatedTicket } from "@/types/ticket";

export type TicketConfirmationProps = {
  ticket: SimulatedTicket | null;
  onBackToHelpCenter: () => void;
};

export const TicketConfirmation = ({
  ticket,
  onBackToHelpCenter,
}: TicketConfirmationProps) => {
  const theme = useTheme();
  const { borderSubtle, statusSuccess, surfaceSubtle } = theme.palette.app;

  if (!ticket) {
    return null;
  }

  return (
    <Dialog open={Boolean(ticket)} onClose={onBackToHelpCenter} maxWidth="sm" fullWidth>
      <DialogContent sx={{ pt: 3.5, pb: 2 }}>
        <Stack spacing={2.5} alignItems="center" textAlign="center">
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              bgcolor: surfaceSubtle,
              color: statusSuccess,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircleOutlineIcon fontSize="large" />
          </Box>

          <Box>
            <Typography variant="h6">
              Your support request has been submitted successfully.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Simulated ticket created inside the Sixtifi Assistant demo environment.
            </Typography>
          </Box>

          <Paper
            variant="outlined"
            sx={{
              width: "100%",
              p: 2,
              borderRadius: 2,
              borderColor: borderSubtle,
              bgcolor: surfaceSubtle,
              textAlign: "left",
            }}
          >
            <Stack spacing={1.25}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Ticket ID
                </Typography>
                <Typography variant="subtitle2" color="primary">
                  {ticket.id}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Subject
                </Typography>
                <Typography variant="body2" fontWeight={600} sx={{ maxWidth: "65%", textAlign: "right" }}>
                  {ticket.subject}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Category
                </Typography>
                <Typography variant="body2">{ticket.category}</Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Status
                </Typography>
                <Chip label={ticket.status} size="small" color="success" variant="outlined" />
              </Box>
            </Stack>
          </Paper>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, justifyContent: "center" }}>
        <Button variant="contained" onClick={onBackToHelpCenter}>
          Back to Help Center
        </Button>
      </DialogActions>
    </Dialog>
  );
};
