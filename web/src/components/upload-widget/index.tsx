import { keyframes, motion, useCycle } from "motion/react";
import * as Collapsible from "@radix-ui/react-collapsible";

import { Dropzone } from "./dropzone";
import { UploadWidgetHeader } from "./header";
import { UploadWidgetMinimized } from "./header-minimized";
import { UploadList } from "./upload-list";

export function UploadWidget() {
  const [isWidgetOpen, toggleWidgetOpen] = useCycle(false, true);

  return (
    <Collapsible.Root onOpenChange={() => toggleWidgetOpen()} asChild>
      <motion.div
        className="bg-zinc-900 max-w-90 rounded-xl overflow-hidden data-[state=open]:shadow-2xl border border-transparent "
        animate={isWidgetOpen ? "open" : "closed"}
        variants={{
          closed: {
            width: "max-content",
            height: 44,
            transition: {
              type: keyframes,
            },
          },
          open: {
            width: 360,
            height: "auto",
            transition: {
              duration: 0.2,
            },
          },
        }}
      >
        {!isWidgetOpen && <UploadWidgetMinimized />}

        <Collapsible.Content>
          <UploadWidgetHeader />

          <div className="flex flex-col gap-4 py-3">
            <Dropzone />

            <div className="h-px bg-zinc-700 border-t border-black/50 box-content" />

            <UploadList />
          </div>
        </Collapsible.Content>
      </motion.div>
    </Collapsible.Root>
  );
}
