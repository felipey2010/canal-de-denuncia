"use client";

import { COMPLAINT_STEPS } from "@/constants/complaints";
import { Check } from "lucide-react";

export function ComplaintStepIndicator({ step }: { step: number }) {
  return (
    <div className="mx-auto mt-8 flex max-w-xl items-center">
      {COMPLAINT_STEPS.map((label, index) => {
        const number = index + 1;
        const active = step >= number;

        return (
          <div key={label} className={`flex items-center ${index < 2 ? "flex-1" : ""}`}>
            <div className="flex flex-col items-center gap-2">
              <span
                className={`grid size-9 place-items-center rounded-full text-sm font-extrabold ${
                  active ? "bg-[#123c69] text-white" : "bg-slate-200 text-slate-500"
                }`}
              >
                {step > number ? <Check size={16} /> : number}
              </span>
              <span className={`text-xs font-bold ${active ? "text-[#123c69]" : "text-slate-400"}`}>{label}</span>
            </div>
            {index < 2 && (
              <span className={`mb-5 h-0.5 flex-1 ${step > number ? "bg-[#123c69]" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
