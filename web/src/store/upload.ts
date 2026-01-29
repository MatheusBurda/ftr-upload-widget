import { create } from "zustand";
import { enableMapSet } from "immer";
import { immer } from "zustand/middleware/immer";
import { uploadFileToStorage } from "../http/upload-file-to-storage";
import { CanceledError } from "axios";
import { useShallow } from "zustand/shallow";
import { compressImage } from "../utils/compress-image";

export interface Upload {
  name: string;
  file: File;
  abortController?: AbortController;
  status: "pending" | "success" | "error" | "canceled";
  uploadSizeInBytes: number;
  compressedSizeInBytes?: number;
  originalSizeInBytes: number;
  remoteUrl?: string;
}

type UploadsState = {
  uploads: Map<string, Upload>;
  addUploads: (files: File[]) => void;
  cancelUpload: (uploadId: string) => void;
  retryUpload: (uploadId: string) => void;
};

enableMapSet();

export const useUploads = create<UploadsState, [["zustand/immer", never]]>(
  immer((set, get) => {
    function updateUpload(uploadId: string, data: Partial<Upload>) {
      const upload = get().uploads.get(uploadId);

      if (!upload) {
        return;
      }

      set((state) => {
        state.uploads.set(uploadId, { ...upload, ...data });
      });
    }

    async function processUpload(uploadId: string) {
      const upload = get().uploads.get(uploadId);

      if (!upload) {
        return;
      }

      const abortController = new AbortController();

      updateUpload(uploadId, {
        uploadSizeInBytes: 0,
        remoteUrl: undefined,
        abortController,
        compressedSizeInBytes: undefined,
        status: "pending",
      });

      try {
        const compreesedFile = await compressImage({
          file: upload.file,
          maxHeight: 1000,
          maxWidth: 1000,
          quality: 0.8,
        });

        updateUpload(uploadId, { compressedSizeInBytes: compreesedFile.size });

        const { url } = await uploadFileToStorage(
          {
            file: compreesedFile,
            onProgress(sizeInBytes) {
              updateUpload(uploadId, {
                uploadSizeInBytes: sizeInBytes,
              });
            },
          },
          { signal: abortController.signal },
        );
        console.log("url: ", url);
        updateUpload(uploadId, {
          status: "success",
          remoteUrl: url,
        });
      } catch (error) {
        if (error instanceof CanceledError) {
          updateUpload(uploadId, {
            status: "canceled",
          });

          return;
        }
        updateUpload(uploadId, {
          status: "error",
        });
      }
    }

    async function cancelUpload(uploadId: string) {
      const upload = get().uploads.get(uploadId);

      if (!upload) return;

      upload.abortController?.abort();

      updateUpload(uploadId, {
        status: "canceled",
      });
    }

    async function retryUpload(uploadId: string) {
      processUpload(uploadId);
    }

    function addUploads(files: File[]) {
      for (const file of files) {
        const internalUUID = crypto.randomUUID();

        const upload: Upload = {
          name: file.name,
          file,
          status: "pending",
          uploadSizeInBytes: 0,
          originalSizeInBytes: file.size,
        };

        set((state) => {
          state.uploads.set(internalUUID, upload);
        });

        processUpload(internalUUID);
      }
    }

    return {
      uploads: new Map(),
      addUploads,
      cancelUpload,
      retryUpload,
    };
  }),
);

export const usePendingUploads = () => {
  return useUploads(
    useShallow((store) => {
      const isThereAnyPendingUploads = Array.from(store.uploads.values()).some(
        (upload) => upload.status === "pending",
      );

      if (!isThereAnyPendingUploads) {
        return { isThereAnyPendingUploads, globalPercentage: 100 };
      }

      const { totalUploaded, totalSize } = Array.from(
        store.uploads.values(),
      ).reduce(
        (acc, upload) => {
          if (upload.compressedSizeInBytes) {
            acc.totalUploaded += upload.uploadSizeInBytes;
          }
          acc.totalSize +=
            upload.compressedSizeInBytes || upload.originalSizeInBytes;

          return acc;
        },
        { totalUploaded: 0, totalSize: 0 },
      );

      const globalPercentage = Math.min(
        Math.round((totalUploaded / totalSize) * 100),
        100,
      );

      return { isThereAnyPendingUploads, globalPercentage };
    }),
  );
};
