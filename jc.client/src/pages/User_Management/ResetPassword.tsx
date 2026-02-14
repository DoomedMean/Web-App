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
  AdminPanelSettings as AdminIcon,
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

function ResetPassword() {
  const [userName, setUserName] = useState("");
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
    if (!userName) {
      setError("Username is required");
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

      setSuccess(
        `Password reset successfully for user "${userName}"! Please inform the user to change their password immediately after logging in.`,
      );

      // Clear form
      setUserName("");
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
        setError(err.response?.data?.message || "Failed to reset password");
      } else {
        setError("An error occurred while resetting password");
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
          <AdminIcon sx={{ fontSize: 32, mr: 2, color: "error.main" }} />
          <Typography variant="h4" component="h1">
            Reset User Password
          </Typography>
        </Box>

        <Alert severity="warning" sx={{ mb: 3 }}>
          <strong>Admin Function:</strong> Use this to reset passwords for users
          who have forgotten theirs. Make sure to communicate the temporary
          password securely!
        </Alert>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter the username and a temporary password. The user should change
          this password immediately after logging in.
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
            type="text"
            label="Username"
            variant="outlined"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
            disabled={loading}
            margin="normal"
            placeholder="Enter username to reset"
          />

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
            color="error"
            size="large"
            disabled={loading || !isPasswordValid()}
            sx={{ mt: 3 }}
          >
            {loading ? (
              <>
                <CircularProgress size={24} sx={{ mr: 1 }} color="inherit" />
                Resetting Password...
              </>
            ) : (
              "Reset Password"
            )}
          </Button>
        </form>

        <Box sx={{ mt: 3, p: 2, bgcolor: "warning.lighter", borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Security Best Practices:</strong>
            <br />
            � Use a strong temporary password
            <br />
            � Communicate the password through a secure channel (not email)
            <br />
            � Instruct the user to change their password immediately
            <br />� Document password resets for audit purposes
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default ResetPassword;
