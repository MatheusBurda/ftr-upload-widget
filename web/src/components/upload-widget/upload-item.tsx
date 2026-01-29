import { Download, ImageUp, Link2, RefreshCcw, X } from "lucide-react";
import { motion } from "motion/react";
import * as Progress from "@radix-ui/react-progress";

import { Button } from "../ui/button";
import { useUploads, type Upload } from "../../store/upload";
import { formatFileSize } from "../../utils/format-to-bytes";
import { downloadUrl } from "../../utils/download-url";

interface UploadItemProps {
  upload: Upload;
  uploadId: string;
}

export function UploadItem({ upload, uploadId }: UploadItemProps) {
  const { cancelUpload, retryUpload } = useUploads();

  const progressPercentage = Math.min(
    upload.compressedSizeInBytes
      ? Math.round(
          (upload.uploadSizeInBytes / upload.compressedSizeInBytes) * 100,
        )
      : 0,
    100,
  );

  return (
    <motion.div
      className="p-3 rounded-lg flex flex-col gap-3 shadow-shape-content bg-white/2 relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.6,
      }}
    >
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium flex items-center gap-1">
          <ImageUp className="size-3 text-zinc-300" strokeWidth={1.5} />
          <span className="max-w-45 truncate">{upload.name}</span>
        </span>

        <span className="text-[0.625rem] text-zinc-400 flex gap-1.5 items-center">
          <span className="line-through">
            {formatFileSize(upload.originalSizeInBytes)}
          </span>
          <div className="size-1 rounded-full bg-zinc-700" />
          <span>
            {formatFileSize(upload.compressedSizeInBytes || 0)}
            {upload.compressedSizeInBytes && (
              <span className="text-green-400 ml-1">
                {"("}
                {Math.round(
                  ((upload.compressedSizeInBytes - upload.originalSizeInBytes) /
                    upload.originalSizeInBytes) *
                    100,
                )}
                {"%)"}
              </span>
            )}
          </span>
          <div className="size-1 rounded-full bg-zinc-700" />

          {upload.status === "pending" ||
            (upload.status === "success" && <span>{progressPercentage}%</span>)}
          {upload.status === "error" && (
            <span className="text-red-400">Error</span>
          )}
          {upload.status === "canceled" && (
            <span className="text-amber-300">Canceled</span>
          )}
        </span>
      </div>

      <Progress.Root
        data-status={upload.status}
        className="group bg-zinc-800 rounded-full h-1 overflow-hidden"
      >
        <Progress.Indicator
          className="group-data-[status=pending]:bg-indigo-500 h-1 group-data-[status=success]:bg-green-400 group-data-[status=error]:bg-red-400 group-data-[status=canceled]:bg-amber-300 transition-all"
          style={{
            width:
              upload.status === "pending" ? `${progressPercentage}%` : "100%",
          }}
        />
      </Progress.Root>

      <div className="absolute top-2 right-2 flex items-center gap-1">
        {upload.remoteUrl && upload.status === "success" && (
          <>
            <Button
              size="icon-sm"
              disabled={!upload.remoteUrl}
              onClick={() => {
                if (upload.remoteUrl) {
                  downloadUrl(upload.remoteUrl);
                }
              }}
            >
              <a href={upload.remoteUrl} download>
                <Download className="size-4" strokeWidth={1.5} />
                <span className="sr-only">Download compressed image</span>
              </a>
            </Button>

            <Button
              disabled={!upload.remoteUrl}
              size="icon-sm"
              onClick={() =>
                upload.remoteUrl &&
                navigator.clipboard.writeText(upload.remoteUrl)
              }
            >
              <Link2 className="size-4" strokeWidth={1.5} />
              <span className="sr-only">Copy image URL</span>
            </Button>
          </>
        )}

        {["canceled", "error"].includes(upload.status) && (
          <Button size="icon-sm" onClick={() => retryUpload(uploadId)}>
            <RefreshCcw className="size-4" strokeWidth={1.5} />
            <span className="sr-only">Retry upload</span>
          </Button>
        )}

        {["pending", "error"].includes(upload.status) && (
          <Button
            disabled={upload.status !== "pending"}
            size="icon-sm"
            onClick={() => cancelUpload(uploadId)}
          >
            <X className="size-4" strokeWidth={1.5} />
            <span className="sr-only">Cancel upload</span>
          </Button>
        )}
      </div>
    </motion.div>
  );
}
