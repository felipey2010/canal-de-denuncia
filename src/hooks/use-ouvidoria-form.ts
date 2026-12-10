"use client";

import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import { OuvidoriaInput, ouvidoriaSchema } from "@/schemas/ouvidoria";
import { CreateOuvidoriaResponse } from "@/types/ouvidoria";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

const INITIAL_VALUES: OuvidoriaInput = {
  type: "compliment",
  isAnonymous: false,
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  consent: false,
};

export function useOuvidoriaForm() {
  const form = useForm<OuvidoriaInput>({ resolver: zodResolver(ouvidoriaSchema), defaultValues: INITIAL_VALUES });
  const type = useWatch({ control: form.control, name: "type" });
  const isAnonymous = useWatch({ control: form.control, name: "isAnonymous" });
  const message = useWatch({ control: form.control, name: "message" });

  const mutation = useMutation({
    mutationFn: (values: OuvidoriaInput) =>
      apiRequest<CreateOuvidoriaResponse>(
        API_ROUTES.ouvidoria,
        { method: "POST", body: JSON.stringify(values) },
        "Não foi possível registrar a manifestação.",
      ),
    onSuccess: (response) => toast.success(response.message),
    onError: (error) => toast.error(error.message),
  });

  function toggleAnonymous() {
    const next = !isAnonymous;
    form.setValue("isAnonymous", next, { shouldValidate: true });
    if (next) {
      form.setValue("name", "");
      form.setValue("email", "");
      form.setValue("phone", "");
    }
  }

  function resetManifestation() {
    mutation.reset();
    form.reset(INITIAL_VALUES);
  }

  return {
    form,
    type,
    isAnonymous,
    message,
    result: mutation.data,
    isPending: mutation.isPending,
    submit: (values: OuvidoriaInput) => mutation.mutate(values),
    toggleAnonymous,
    resetManifestation,
  };
}
