import { useState, useCallback } from 'react';
import { OpenFile } from '../contexts/LayoutContext';

interface UnsavedChangesDialogState {
  open: boolean;
  fileToClose: OpenFile | null;
}

interface UseUnsavedChangesDialogProps {
  openFiles: OpenFile[];
  onSaveFile: (file: OpenFile) => Promise<void>;
  onCloseFile: (fileId: string) => void;
}

export function useUnsavedChangesDialog({
  openFiles,
  onSaveFile,
  onCloseFile,
}: UseUnsavedChangesDialogProps) {
  const [state, setState] = useState<UnsavedChangesDialogState>({
    open: false,
    fileToClose: null,
  });

  const requestClose = useCallback(
    (fileId: string) => {
      const file = openFiles.find((f) => f.id === fileId);
      if (!file) return;

      if (file.isDirty) {
        setState({ open: true, fileToClose: file });
      } else {
        onCloseFile(fileId);
      }
    },
    [openFiles, onCloseFile]
  );

  const handleSave = useCallback(async () => {
    if (state.fileToClose) {
      await onSaveFile(state.fileToClose);
      onCloseFile(state.fileToClose.id);
      setState({ open: false, fileToClose: null });
    }
  }, [state.fileToClose, onSaveFile, onCloseFile]);

  const handleDiscard = useCallback(() => {
    if (state.fileToClose) {
      onCloseFile(state.fileToClose.id);
      setState({ open: false, fileToClose: null });
    }
  }, [state.fileToClose, onCloseFile]);

  const handleCancel = useCallback(() => {
    setState({ open: false, fileToClose: null });
  }, []);

  return {
    dialogOpen: state.open,
    fileToClose: state.fileToClose,
    requestClose,
    handleSave,
    handleDiscard,
    handleCancel,
  };
}
