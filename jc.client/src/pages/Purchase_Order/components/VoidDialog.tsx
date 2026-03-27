import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Autocomplete,
  TextField,
} from "@mui/material";
import type { Reason } from "../../../types/master";

interface Props {
  open: boolean;
  onClose: () => void;
  reasons: Reason[];
  voidForm: {
    reasonID: number;
    description: string;
  };
  onVoidFormChange: (updates: Partial<{
    reasonID: number;
    description: string;
  }>) => void;
  onVoid: () => void;
}

export default function VoidDialog({
  open,
  onClose,
  reasons,
  voidForm,
  onVoidFormChange,
  onVoid,
}: Props) {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Void Transaction</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={2}>
          <Autocomplete
            options={reasons}
            getOptionLabel={(o: Reason) => o.reasonName}
            value={
              reasons.find((r) => r.reasonID === voidForm?.reasonID) || null
            }
            onChange={(_, v) => {
              if (!v) return;
              onVoidFormChange({ reasonID: v.reasonID! });
            }}
            renderInput={(p) => <TextField {...p} label="Reason" />}
          />
          <TextField
            label="Description"
            value={voidForm.description}
            onChange={(e) =>
              onVoidFormChange({ description: e.target.value })
            }
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          color="error"
          disabled={!voidForm.reasonID}
          onClick={onVoid}
        >
          Void
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}
