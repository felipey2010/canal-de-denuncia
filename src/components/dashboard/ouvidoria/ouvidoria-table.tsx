"use client";

import { OUVIDORIA_STATUS_LABELS, OUVIDORIA_STATUS_OPTIONS, OUVIDORIA_TYPE_LABELS } from "@/constants/ouvidoria";
import type { OuvidoriaManifestation } from "@/types/ouvidoria";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye } from "lucide-react";

type OuvidoriaTableProps = {
  manifestations: OuvidoriaManifestation[];
  canUpdate: boolean;
  isUpdating: boolean;
  onOpen: (manifestation: OuvidoriaManifestation) => void;
  onStatusChange: (id: string, status: string) => void;
};

export function OuvidoriaTable({ manifestations, canUpdate, isUpdating, onOpen, onStatusChange }: OuvidoriaTableProps) {
  return (
    <div className="overflow-x-auto border-t border-slate-200">
      <table className="w-full min-w-230 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Protocolo</th>
            <th className="px-5 py-4">Tipo</th>
            <th className="px-5 py-4">Assunto</th>
            <th className="px-5 py-4">Manifestante</th>
            <th className="px-5 py-4">Registro</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Detalhes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {manifestations.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50">
              <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">{item.protocol}</td>
              <td className="px-5 py-4 text-slate-600">{OUVIDORIA_TYPE_LABELS[item.type] ?? item.type}</td>
              <td className="max-w-64 truncate px-5 py-4 font-semibold text-slate-700">{item.subject}</td>
              <td className="px-5 py-4 text-slate-600">{item.isAnonymous ? "Anônimo" : item.name}</td>
              <td className="px-5 py-4 text-xs text-slate-500">
                {format(new Date(item.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
              </td>
              <td className="px-5 py-4">
                {canUpdate ? (
                  <select
                    value={item.status}
                    disabled={isUpdating || item.status === "answered"}
                    title={
                      item.status === "answered"
                        ? "Manifestações respondidas não podem ter o status alterado"
                        : undefined
                    }
                    aria-label={`Status da manifestação ${item.protocol}`}
                    onChange={(event) => onStatusChange(item.id, event.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 disabled:opacity-60"
                  >
                    {OUVIDORIA_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    {OUVIDORIA_STATUS_LABELS[item.status] ?? item.status}
                  </span>
                )}
              </td>
              <td className="px-5 py-4 text-right">
                <button
                  type="button"
                  onClick={() => onOpen(item)}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-bold text-slate-600 hover:bg-white"
                >
                  <Eye size={15} /> Ver
                </button>
              </td>
            </tr>
          ))}
          {manifestations.length === 0 && (
            <tr>
              <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                Nenhuma manifestação encontrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
