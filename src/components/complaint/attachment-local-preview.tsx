"use client";

import { ImageViewer } from "@/components/ui/image-viewer";
import { formatAttachmentSize } from "@/constants/attachments";
import { FileAudio, FileText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type AttachmentLocalPreviewProps = {
  file: File;
  onRemove?: () => void;
};

export function AttachmentLocalPreview({ file, onRemove }: AttachmentLocalPreviewProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    // The URL belongs to this effect lifecycle and must be replaced after React's development cleanup cycle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="grid min-h-28 place-items-center overflow-hidden bg-slate-100">
        {!url && <span className="text-xs font-semibold text-slate-400">Preparando prévia...</span>}
        {url && file.type.startsWith("image/") && (
          <ImageViewer
            images={{ src: url, alt: file.name }}
            aspectRatio="16 / 7"
            fit="contain"
            showThumbnails={false}
            showCounter={false}
          />
        )}
        {url && file.type.startsWith("video/") && (
          <video src={url} controls preload="metadata" className="max-h-40 w-full bg-black" aria-label={file.name} />
        )}
        {url && file.type.startsWith("audio/") && (
          <div className="w-full space-y-3 p-4 text-center">
            <FileAudio className="mx-auto text-[#123c69]" size={28} />
            <audio src={url} controls preload="metadata" className="w-full" aria-label={file.name} />
          </div>
        )}
        {url && file.type === "application/pdf" && (
          <iframe src={`${url}#toolbar=0`} title={`Prévia de ${file.name}`} className="h-40 w-full bg-white" />
        )}
      </div>
      <div className="flex items-center gap-3 p-3">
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
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Prévia dos arquivos selecionados">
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
