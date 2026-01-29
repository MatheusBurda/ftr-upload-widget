import { useUploads } from "../../store/upload";
import { UploadItem } from "./upload-item";

export function UploadList() {
  const uploads = useUploads((store) => store.uploads);

  const isUploadListEmpty = uploads.size === 0;

  return (
    <div className="px-3 flex flex-col gap-3 max-h-95 overflow-scroll scroll-smooth">
      {isUploadListEmpty ? (
        <span className="text-xs text-zinc-400">No uploads added</span>
      ) : (
        <>
          <span className="text-xs font-medium">
            Uploaded files <span className="text-zinc-400">{uploads.size}</span>
          </span>
          <div className="flex flex-col w-full gap-2">
            {Array.from(uploads.entries()).map(([id, file]) => {
              return <UploadItem key={id} upload={file} uploadId={id} />;
            })}
          </div>
        </>
      )}
    </div>
  );
}
