"use client";

import type { ComplaintAttachmentItem } from "@/types/admin";
import { ImageViewer } from "@/components/ui/image-viewer";
import { Dialog } from "@base-ui/react/dialog";
import { Download, FileQuestion, X } from "lucide-react";

type AttachmentPreviewDialogProps = {
  attachment: ComplaintAttachmentItem;
  url: string;
  isDownloading: boolean;
  onClose: () => void;
  onDownload: () => void;
};

export function AttachmentPreviewDialog({
  attachment,
  url,
  isDownloading,
  onClose,
  onDownload,
}: AttachmentPreviewDialogProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-slate-950/70 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 grid min-h-dvh place-items-center overflow-hidden p-3 sm:p-6">
          <Dialog.Popup className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline-none sm:max-h-[calc(100dvh-3rem)]">
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <Dialog.Title className="truncate text-lg font-extrabold text-[#082544]">
                  {attachment.fileName}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-slate-500">
                  Visualização protegida do anexo da denúncia
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Fechar visualização"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={19} />
              </Dialog.Close>
            </header>

            <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-3 sm:p-6">
              <AttachmentContent attachment={attachment} url={url} />
            </div>

            <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <Dialog.Close className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600">
                Fechar
              </Dialog.Close>
              <button
                type="button"
                onClick={onDownload}
                disabled={isDownloading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-5 text-sm font-bold text-white disabled:opacity-50"
              >
                <Download size={17} /> {isDownloading ? "Baixando..." : "Baixar anexo"}
              </button>
            </footer>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AttachmentContent({ attachment, url }: { attachment: ComplaintAttachmentItem; url: string }) {
  if (attachment.mimeType.startsWith("image/")) {
    return (
      <ImageViewer
        images={{ src: url, alt: attachment.fileName }}
        aspectRatio="16 / 10"
        fit="contain"
        showThumbnails={false}
        showCounter={false}
        enableLightbox={false}
        className="mx-auto w-full max-w-5xl"
      />
    );
  }
  if (attachment.mimeType === "application/pdf") {
    return <iframe src={url} title={attachment.fileName} className="h-[70vh] min-h-96 w-full rounded-lg bg-white" />;
  }
  if (attachment.mimeType.startsWith("video/")) {
    return (
      <video src={url} controls autoPlay={false} className="mx-auto max-h-[70vh] max-w-full rounded-lg bg-black" />
    );
  }
  if (attachment.mimeType.startsWith("audio/")) {
    return (
      <div className="mx-auto flex min-h-72 max-w-2xl items-center rounded-2xl bg-white p-6 shadow-sm">
        <audio src={url} controls className="w-full" aria-label={attachment.fileName} />
      </div>
    );
  }
  return (
    <div className="grid min-h-72 place-items-center rounded-2xl bg-white p-6 text-center">
      <div>
        <FileQuestion className="mx-auto text-slate-400" size={42} />
        <p className="mt-3 font-bold text-slate-700">Este formato não possui visualização no navegador.</p>
        <p className="mt-1 text-sm text-slate-500">Use o botão de download para abrir o arquivo.</p>
      </div>
    </div>
  );
}
