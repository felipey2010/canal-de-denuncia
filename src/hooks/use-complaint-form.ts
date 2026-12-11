"use client";

import { API_ROUTES } from "@/constants/routes";
import { ALLOWED_ATTACHMENT_TYPES, ATTACHMENT_LIMITS } from "@/constants/attachments";
import { apiBlobRequest, apiRequest } from "@/lib/api-client";
import { complaintFormSchema, type ComplaintFormValues } from "@/schemas/complaint";
import type { ComplaintCredentials, CreateComplaintResponse } from "@/types/complaint";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

const INITIAL_FORM_VALUES: ComplaintFormValues = {
  category: "",
  relation: "",
  date: "",
  location: "",
  people: "",
  description: "",
  witnesses: "",
  contact: "",
  acceptedTerms: false,
};

export function useComplaintForm() {
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const [credentials, setCredentials] = useState<ComplaintCredentials>({ protocol: "", password: "" });
  const [submittedAt, setSubmittedAt] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintFormSchema),
    defaultValues: INITIAL_FORM_VALUES,
  });

  const watchedValues = useWatch({ control: form.control, defaultValue: INITIAL_FORM_VALUES });

  const submitMutation = useMutation({
    mutationFn: (values: ComplaintFormValues) => {
      const payload = new FormData();
      payload.append("payload", JSON.stringify(values));
      files.forEach((file) => payload.append("files", file, file.name));
      return apiRequest<CreateComplaintResponse>(
        API_ROUTES.complaints,
        { method: "POST", body: payload },
        "Não foi possível registrar a denúncia.",
      );
    },
    onSuccess: (response) => {
      setCredentials({ protocol: response.data.protocol, password: response.data.password });
      setSubmittedAt(format(new Date(response.data.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }));
      setFiles([]);
      setStep(3);
      toast.success(response.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (error) => toast.error(error.message),
  });

  const receiptMutation = useMutation({
    mutationFn: (creds: ComplaintCredentials) =>
      apiBlobRequest(
        API_ROUTES.complaintReceipt,
        { method: "POST", body: JSON.stringify(creds) },
        "Não foi possível gerar o comprovante.",
      ),
    onSuccess: (file) => {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `comprovante-${credentials.protocol}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Comprovante baixado com sucesso.");
    },
    onError: (error) => toast.error(error.message),
  });

  function goToReview() {
    setStep(2);
    toast.success("Dados validados. Revise a denúncia antes de enviar.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitComplaint() {
    submitMutation.mutate(form.getValues());
  }

  function addFiles(selectedFiles: FileList | null) {
    if (!selectedFiles) return;
    const uniqueFiles = [...files];
    for (const file of Array.from(selectedFiles)) {
      if (
        !uniqueFiles.some(
          (item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified,
        )
      ) {
        uniqueFiles.push(file);
      }
    }
    if (uniqueFiles.length > ATTACHMENT_LIMITS.maxFiles) {
      toast.error(`Envie no máximo ${ATTACHMENT_LIMITS.maxFiles} arquivos.`);
      return;
    }
    const invalidType = uniqueFiles.find(
      (file) => !ALLOWED_ATTACHMENT_TYPES.includes(file.type as (typeof ALLOWED_ATTACHMENT_TYPES)[number]),
    );
    if (invalidType) {
      toast.error(`O formato do arquivo “${invalidType.name}” não é permitido.`);
      return;
    }
    const oversized = uniqueFiles.find((file) => file.size > ATTACHMENT_LIMITS.maxFileBytes);
    if (oversized) {
      toast.error(`O arquivo “${oversized.name}” ultrapassa 20 MB.`);
      return;
    }
    if (uniqueFiles.reduce((total, file) => total + file.size, 0) > ATTACHMENT_LIMITS.maxTotalBytes) {
      toast.error("O tamanho total dos anexos não pode ultrapassar 50 MB.");
      return;
    }
    setFiles(uniqueFiles);
  }

  async function copyCredentials() {
    await navigator.clipboard.writeText(`${credentials.protocol} | Senha: ${credentials.password}`);
    setCopied(true);
    toast.success("Protocolo e senha copiados.");
    setTimeout(() => setCopied(false), 1800);
  }

  return {
    step,
    setStep,
    copied,
    credentials,
    submittedAt,
    files,
    form,
    data: watchedValues,
    isSubmitting: submitMutation.isPending,
    isDownloadingReceipt: receiptMutation.isPending,
    downloadReceipt: () => receiptMutation.mutate(credentials),
    goToReview,
    submitComplaint,
    copyCredentials,
    addFiles,
    removeFile: (index: number) => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index)),
  };
}
