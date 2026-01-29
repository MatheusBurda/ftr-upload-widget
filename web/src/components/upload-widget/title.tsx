import { motion } from "motion/react";
import { UploadCloud } from "lucide-react";
import { usePendingUploads } from "../../store/upload";

export function UploadWidgetTitle() {
  const { isThereAnyPendingUploads, globalPercentage } = usePendingUploads();

  return (
    <div className="flex items-center gap-1.5 text-sm font-medium mr-2">
      <motion.div
        animate={isThereAnyPendingUploads ? "uploading" : "steady"}
        variants={{
          uploading: {
            color: ["#a1a1aa", "#615FFF", "#a1a1aa"],
            transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          },
          steady: {
            color: "#a1a1aa",
            transition: { duration: 1 },
          },
        }}
      >
        <UploadCloud strokeWidth={2} className="size-4" />
      </motion.div>
      {isThereAnyPendingUploads ? (
        <span className="flex items-baseline gap-1">
          Uploading
          <span className="txt-xs text-zinc-400 tabular-nums">
            {globalPercentage}%
          </span>
        </span>
      ) : (
        <span className="text-sm font-medium">Upload files</span>
      )}
    </div>
  );
}
