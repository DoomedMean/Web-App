import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

interface Props {
  open: boolean;
  onClose: () => void;
  purchaseOrderId: number | null;
}

export default function SuccessDialog({ open, onClose, purchaseOrderId }: Props) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Success</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Purchase Order saved successfully.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => {
            onClose();
            navigate(`/purchase-orders/${purchaseOrderId}`);
          }}
        >
          Stay
        </Button>
        <Button variant="contained" onClick={() => navigate("/purchase-orders")}>
          Go to List
        </Button>
      </DialogActions>
    </Dialog>
  );
}
