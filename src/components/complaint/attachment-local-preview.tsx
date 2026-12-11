"use client";

import { formatAttachmentSize } from "@/constants/attachments";
import { ImageViewer } from "@/components/ui/image-viewer";
import { FileAudio, FileText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type AttachmentLocalPreviewProps = {
  file: File;
  onRemove?: () => void;
};

export function AttachmentLocalPreview({ file, onRemove }: AttachmentLocalPreviewProps) {
  const [url] = useState(() => URL.createObjectURL(file));
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid min-h-44 place-items-center bg-slate-100">
        {file.type.startsWith("image/") && (
          <ImageViewer
            images={{ src: url, alt: file.name }}
            aspectRatio="16 / 10"
            fit="contain"
            showThumbnails={false}
            showCounter={false}
          />
        )}
        {file.type.startsWith("video/") && (
          <video src={url} controls preload="metadata" className="max-h-64 w-full bg-black" aria-label={file.name} />
        )}
        {file.type.startsWith("audio/") && (
          <div className="w-full space-y-4 p-5 text-center">
            <FileAudio className="mx-auto text-[#123c69]" size={34} />
            <audio src={url} controls preload="metadata" className="w-full" aria-label={file.name} />
          </div>
        )}
        {file.type === "application/pdf" && (
          <iframe src={`${url}#toolbar=0`} title={`Prévia de ${file.name}`} className="h-64 w-full bg-white" />
        )}
      </div>
      <div className="flex items-center gap-3 p-4">
        <FileText className="shrink-0 text-[#123c69]" size={19} />
        <span className="min-w-0 flex-1">
          <strong className="block truncate text-sm text-slate-700">{file.name}</strong>
          <small className="text-xs text-slate-400">{formatAttachmentSize(file.size)}</small>
        </span>
        {onRemove && (
          <button
            type="button"
            aria-label={`Remover ${file.name}`}
            onClick={onRemove}
            className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </article>
  );
}

export function AttachmentLocalPreviewGrid({ files, onRemove }: { files: File[]; onRemove?: (index: number) => void }) {
  if (files.length === 0) return null;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2" aria-label="Prévia dos arquivos selecionados">
      {files.map((file, index) => (
        <AttachmentLocalPreview
          key={`${file.name}-${file.size}-${file.lastModified}`}
          file={file}
          onRemove={onRemove ? () => onRemove(index) : undefined}
        />
      ))}
    </div>
  );
}
