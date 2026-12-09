"use client";

import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import { trackingSchema, type TrackingFormValues } from "@/schemas/complaint";
import type { TrackingResponse } from "@/types/complaint";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function useTrackingForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);

  const form = useForm<TrackingFormValues>({
    resolver: zodResolver(trackingSchema),
    defaultValues: { protocol: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: TrackingFormValues) =>
      apiRequest<TrackingResponse>(
        API_ROUTES.trackComplaint,
        { method: "POST", body: JSON.stringify(values) },
        "Não foi possível consultar a denúncia.",
      ),
    onSuccess: (response) => {
      toast.success(response.message)
      form.reset()
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    form,
    passwordVisible,
    togglePasswordVisibility: () => setPasswordVisible((prev) => !prev),
    result: mutation.data?.data,
    isPending: mutation.isPending,
    submit: (values: TrackingFormValues) => mutation.mutate(values),
  };
}
