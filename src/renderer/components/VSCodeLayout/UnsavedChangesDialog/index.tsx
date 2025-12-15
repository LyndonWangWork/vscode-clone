import {
  Dialog,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  makeStyles,
} from '@fluentui/react-components';

const useStyles = makeStyles({
  surface: {
    maxWidth: '400px',
  },
  content: {
    marginTop: '8px',
    marginBottom: '8px',
  },
  actions: {
    gap: '8px',
  },
});

interface UnsavedChangesDialogProps {
  open: boolean;
  fileName: string;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export function UnsavedChangesDialog({
  open,
  fileName,
  onSave,
  onDiscard,
  onCancel,
}: UnsavedChangesDialogProps) {
  const styles = useStyles();

  return (
    <Dialog open={open} onOpenChange={(_, data) => !data.open && onCancel()}>
      <DialogSurface className={styles.surface}>
        <DialogBody>
          <DialogTitle>未保存的更改</DialogTitle>
          <DialogContent className={styles.content}>
            是否要保存对 &quot;{fileName}&quot; 的更改？
          </DialogContent>
          <DialogActions className={styles.actions}>
            <Button appearance="secondary" onClick={onCancel}>
              取消
            </Button>
            <Button appearance="secondary" onClick={onDiscard}>
              不保存
            </Button>
            <Button appearance="primary" onClick={onSave}>
              保存
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}

export default UnsavedChangesDialog;
