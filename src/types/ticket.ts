export type TicketPriority = "Low" | "Medium" | "High" | "Urgent";

export type TicketAttachment = {
  id: string;
  name: string;
  sizeLabel: string;
  type: string;
};

export type RaiseRequestFormValues = {
  category: string;
  priority: TicketPriority;
  subject: string;
  description: string;
  attachments: TicketAttachment[];
};

export type SimulatedTicket = {
  id: string;
  category: string;
  priority: TicketPriority;
  subject: string;
  description: string;
  attachments: TicketAttachment[];
  status: "Open (Demo)";
  createdAt: string;
  module: string;
};
