export type ComplaintCredentials = {
  protocol: string;
  password: string;
};

export type CreateComplaintResponse = {
  message: string;
  data: {
    protocol: string;
    password: string;
    createdAt: string;
  };
};

export type TrackingHistoryItem = {
  id: string;
  status: string;
  statusLabel: string;
  note: string | null;
  createdAt: string;
};

export type TrackingResponse = {
  message: string;
  data: {
    protocol: string;
    status: string;
    statusLabel: string;
    isClosed: boolean;
    closedAt: string | null;
    createdAt: string;
    updatedAt: string;
    history: TrackingHistoryItem[];
  };
};
