import { useState } from "react";
import type { FormEvent } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
} from "@mui/material";
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { userAPI } from "../services/user/api";
import axios from "axios";

interface PasswordValidation {
  minLength: boolean;
  hasUpperCase: boolean;
  hasLowerCase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

interface ResetPasswordModalProps {
  open: boolean;
  userName: string;
  onClose: () => void;
  onSuccess: () => void;
}

function ResetPasswordModal({
  open,
  userName,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState<PasswordValidation>({
    minLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  // Real-time password validation
  const validatePassword = (password: string): PasswordValidation => {
    return {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
  };

  const handleNewPasswordChange = (value: string) => {
    setNewPassword(value);
    setValidation(validatePassword(value));
  };

  const isPasswordValid = () => {
    return (
      validation.minLength &&
      validation.hasUpperCase &&
      validation.hasLowerCase &&
      validation.hasNumber &&
      validation.hasSpecialChar
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    // Client-side validation
    if (!newPassword || !confirmPassword) {
      setError("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match");
      return;
    }

    if (!isPasswordValid()) {
      setError("New password does not meet security requirements");
      return;
    }

    setLoading(true);

    try {
      await userAPI.resetPassword({
        userName,
        newPassword,
        confirmPassword,
      });

      // Clear form
      setNewPassword("");
      setConfirmPassword("");
      setValidation({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
      });

      onSuccess();
      onClose();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to reset password");
      } else {
        setError("An error occurred while resetting password");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setValidation({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
      });
      onClose();
    }
  };

  const ValidationItem = ({
    valid,
    text,
  }: {
    valid: boolean;
    text: string;
  }) => (
    <ListItem dense>
      <ListItemIcon sx={{ minWidth: 36 }}>
        {valid ? (
          <CheckIcon sx={{ color: "success.main", fontSize: 20 }} />
        ) : (
          <CancelIcon sx={{ color: "error.main", fontSize: 20 }} />
        )}
      </ListItemIcon>
      <ListItemText
        primary={text}
        primaryTypographyProps={{
          fontSize: 14,
          color: valid ? "success.main" : "text.secondary",
        }}
      />
    </ListItem>
  );

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6">Reset Password</Typography>
        <Typography variant="body2" color="text.secondary">
          Resetting password for: <strong>{userName}</strong>
        </Typography>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            The user should change this password immediately after logging in.
          </Alert>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            type="password"
            label="New Temporary Password"
            variant="outlined"
            value={newPassword}
            onChange={(e) => handleNewPasswordChange(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Enter temporary password"
          />

          <TextField
            fullWidth
            type="password"
            label="Confirm Temporary Password"
            variant="outlined"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Re-enter temporary password"
          />

          {/* Password Requirements */}
          {newPassword && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Password Requirements:
              </Typography>
              <List dense>
                <ValidationItem
                  valid={validation.minLength}
                  text="At least 8 characters"
                />
                <ValidationItem
                  valid={validation.hasUpperCase}
                  text="Contains uppercase letter (A-Z)"
                />
                <ValidationItem
                  valid={validation.hasLowerCase}
                  text="Contains lowercase letter (a-z)"
                />
                <ValidationItem
                  valid={validation.hasNumber}
                  text="Contains number (0-9)"
                />
                <ValidationItem
                  valid={validation.hasSpecialChar}
                  text="Contains special character (!@#$%^&*...)"
                />
              </List>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="error"
            disabled={loading || !isPasswordValid()}
          >
            {loading ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} color="inherit" />
                Resetting...
              </>
            ) : (
              "Reset Password"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default ResetPasswordModal;
