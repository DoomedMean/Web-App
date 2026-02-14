import { useState } from "react";
import type { FormEvent } from "react";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  Lock as LockIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { userAPI } from "../../services/user/api";
import axios from "axios";

interface PasswordValidation {
  minLength: boolean;
  hasUpperCase: boolean;
  hasLowerCase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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
    setSuccess("");

    // Client-side validation
    if (!currentPassword) {
      setError("Current password is required");
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match");
      return;
    }

    // UX-only check: Prevent user from typing same password in both fields
    // Real security check happens on server (compares hashed passwords)
    if (currentPassword === newPassword) {
      setError("New password must be different from current password");
      return;
    }

    if (!isPasswordValid()) {
      setError("New password does not meet security requirements");
      return;
    }

    setLoading(true);

    try {
      await userAPI.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setSuccess(
        "Password changed successfully! Please use your new password next time you log in.",
      );

      // Clear form
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setValidation({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to change password");
      } else {
        setError("An error occurred while changing password");
      }
    } finally {
      setLoading(false);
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
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <LockIcon sx={{ fontSize: 32, mr: 2, color: "primary.main" }} />
          <Typography variant="h4" component="h1">
            Change Password
          </Typography>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Use this form to change your account password. Make sure to choose a
          strong password.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            type="password"
            label="Current Password"
            variant="outlined"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Enter your current password"
          />

          <TextField
            fullWidth
            type="password"
            label="New Password"
            variant="outlined"
            value={newPassword}
            onChange={(e) => handleNewPasswordChange(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Enter your new password"
          />

          <TextField
            fullWidth
            type="password"
            label="Confirm New Password"
            variant="outlined"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Re-enter your new password"
          />

          {/* Password Requirements */}
          {newPassword && (
            <Box sx={{ mt: 2, mb: 2 }}>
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

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading || !isPasswordValid()}
            sx={{ mt: 3 }}
          >
            {loading ? (
              <>
                <CircularProgress size={24} sx={{ mr: 1 }} color="inherit" />
                Changing Password...
              </>
            ) : (
              "Change Password"
            )}
          </Button>
        </form>

        <Box sx={{ mt: 3, p: 2, bgcolor: "info.lighter", borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Security Tips:</strong>
            <br />
            � Don't share your password with anyone
            <br />
            � Use a unique password for this account
            <br />
            � Consider using a password manager
            <br />� Change your password regularly
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default ChangePassword;
