import * as Collapsible from "@radix-ui/react-collapsible";
import { Maximize2 } from "lucide-react";

import { UploadWidgetTitle } from "./title";

export function UploadWidgetMinimized() {
  return (
    <Collapsible.Trigger className="group w-full px-5 py-3 bg-white/2 border-y-zinc-800 border-b flex items-center justify-between">
      <UploadWidgetTitle />

      <Maximize2
        strokeWidth={1.5}
        className="size-4 text-zinc-400 group-hover:text-zinc-100"
      />
    </Collapsible.Trigger>
  );
}
