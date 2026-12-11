"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { useAuth } from "@/contexts/auth-context";
import { apiBlobRequest, apiRequest } from "@/lib/api-client";
import type { ComplaintAttachmentItem, ComplaintDetail } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function useComplaintDetail(id: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { refetchDashboard } = useAdminDashboard();
  const [statusOverride, setStatusOverride] = useState<string | null>(null);
  const [priorityOverride, setPriorityOverride] = useState<string | null>(null);
  const [assignedAdminOverride, setAssignedAdminOverride] = useState<string | undefined>(undefined);
  const [note, setNote] = useState("");
  const [visibleToReporter, setVisibleToReporter] = useState(true);
  const [message, setMessage] = useState("");
  const [messageVisibleToReporter, setMessageVisibleToReporter] = useState(true);
  const [closeReason, setCloseReason] = useState("");
  const [attachmentPreview, setAttachmentPreview] = useState<{
    attachment: ComplaintAttachmentItem;
    url: string;
  } | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  const query = useQuery({
    queryKey: QUERY_KEYS.complaintDetail(id),
    queryFn: () =>
      apiRequest<{ data: ComplaintDetail }>(
        API_ROUTES.admin.complaintDetail(id),
        undefined,
        "Não foi possível carregar a denúncia.",
      ),
    enabled: Boolean(id),
  });

  const complaint = query.data?.data;
  const status = statusOverride ?? complaint?.status ?? "";
  const priority = priorityOverride ?? complaint?.priority ?? "";
  const assignedAdminId = assignedAdminOverride ?? complaint?.assignedAdminId ?? "";

  const updateMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(
        API_ROUTES.admin.complaintDetail(id),
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            priority,
            assignedAdminId: assignedAdminId || null,
            note,
            visibleToReporter,
          }),
        },
        "Não foi possível atualizar a denúncia.",
      ),
    onSuccess: async (response) => {
      toast.success(response.message);
      setNote("");
      setStatusOverride(null);
      setPriorityOverride(null);
      setAssignedAdminOverride(undefined);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.complaintDetail(id) }),
        refetchDashboard(),
      ]);
    },
    onError: (error) => toast.error(error.message),
  });

  const messageMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(
        API_ROUTES.admin.complaintMessages(id),
        {
          method: "POST",
          body: JSON.stringify({ content: message, visibleToReporter: messageVisibleToReporter }),
        },
        "Não foi possível registrar a mensagem.",
      ),
    onSuccess: async (response) => {
      toast.success(response.message);
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.complaintDetail(id) });
    },
    onError: (error) => toast.error(error.message),
  });

  const closeMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(
        API_ROUTES.admin.closeComplaint(id),
        { method: "POST", body: JSON.stringify({ reason: closeReason }) },
        "Não foi possível encerrar a denúncia.",
      ),
    onSuccess: async (response) => {
      toast.success(response.message);
      setCloseReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.complaintDetail(id) }),
        refetchDashboard(),
      ]);
    },
    onError: (error) => toast.error(error.message),
  });

  const attachmentMutation = useMutation({
    mutationFn: (attachment: ComplaintAttachmentItem) =>
      apiBlobRequest(
        API_ROUTES.admin.complaintAttachment(id, attachment.id),
        undefined,
        "Não foi possível baixar o anexo.",
      ),
    onSuccess: (file, attachment) => {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Anexo baixado com sucesso.");
    },
    onError: (error) => toast.error(error.message),
  });

  const attachmentPreviewMutation = useMutation({
    mutationFn: (attachment: ComplaintAttachmentItem) =>
      apiBlobRequest(
        `${API_ROUTES.admin.complaintAttachment(id, attachment.id)}?mode=preview`,
        undefined,
        "Não foi possível visualizar o anexo.",
      ),
    onSuccess: (file, attachment) => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const url = URL.createObjectURL(file);
      previewUrlRef.current = url;
      setAttachmentPreview({ attachment, url });
    },
    onError: (error) => toast.error(error.message),
  });

  const canManage = user?.role === "super_admin" || user?.role === "admin" || user?.role === "analyst";

  return {
    complaint,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    canManage,
    status,
    setStatus: setStatusOverride,
    priority,
    setPriority: setPriorityOverride,
    assignedAdminId,
    setAssignedAdminId: setAssignedAdminOverride,
    note,
    setNote,
    visibleToReporter,
    setVisibleToReporter,
    save: () => updateMutation.mutate(),
    isSaving: updateMutation.isPending,
    message,
    setMessage,
    messageVisibleToReporter,
    setMessageVisibleToReporter,
    addMessage: () => messageMutation.mutate(),
    isAddingMessage: messageMutation.isPending,
    closeReason,
    setCloseReason,
    closeComplaint: async () => {
      try {
        await closeMutation.mutateAsync();
        return true;
      } catch {
        return false;
      }
    },
    isClosing: closeMutation.isPending,
    downloadAttachment: (attachment: ComplaintAttachmentItem) => attachmentMutation.mutate(attachment),
    downloadingAttachmentId: attachmentMutation.isPending ? attachmentMutation.variables?.id : undefined,
    previewAttachment: (attachment: ComplaintAttachmentItem) => attachmentPreviewMutation.mutate(attachment),
    previewingAttachmentId: attachmentPreviewMutation.isPending ? attachmentPreviewMutation.variables?.id : undefined,
    attachmentPreview,
    closeAttachmentPreview: () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
      setAttachmentPreview(null);
    },
  };
}
