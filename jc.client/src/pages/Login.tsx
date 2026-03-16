import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/user/api";
import { versionAPI } from "../services/version.api";
import type { VersionInfo } from "../services/version.api";
import axios from "axios";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import {
  Login as LoginIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { isDevelopment } from "../utils/env";

function Login() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningData, setWarningData] = useState<{
    message: string;
    lastActiveAt?: string;
    lastActiveIp?: string;
  } | null>(null);
  const [versionInfo, setVersionInfo] = useState<VersionInfo | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch version info on component mount
    const fetchVersion = async () => {
      try {
        const version = await versionAPI.getVersion();
        setVersionInfo(version);
      } catch (error) {
        console.error("Failed to fetch version info:", error);
      }
    };
    fetchVersion();
  }, []);

  const doLogin = async (forceLogin = false) => {
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login({
        userName,
        password,
        forceLogin,
      });

      // Require confirmation (multi-device)
      if (response.requiresConfirmation && !forceLogin) {
        setWarningData({
          message:
            response.warningMessage ||
            "You're already logged in on another device. Logging in here will log you out on other device. Continue?",
          lastActiveAt: response.lastActiveSessionAt,
          lastActiveIp: response.lastActiveSessionIp,
        });
        setShowWarning(true);
        return;
      }

      if (response.userID) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            userID: response.userID,
            userName: response.userName,
            roleID: response.roleID,
            roleName: response.roleName,
            isActive: response.isActive,
          }),
        );

        // Trigger custom event for permission refresh
        window.dispatchEvent(new Event("userLogin"));

        navigate("/home");
      } else {
        setError("Login failed");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // server responded
          setError(
            err.response.data?.message ||
              `Error ${err.response.status}: ${err.response.statusText}`,
          );
        } else {
          // no response, network error
          setError("Cannot reach server. Check your connection.");
        }
      } else {
        setError("An error occurred during login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    doLogin(false);
  };

  const handleForceLogin = async () => {
    setShowWarning(false);
    await doLogin(true);
  };

  const handleCancelForceLogin = () => {
    setShowWarning(false);
    setWarningData(null);
  };

  const handleDevBypass = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.devLogin();

      if (response.userID) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            userID: response.userID,
            userName: response.userName,
            roleID: response.roleID,
            roleName: response.roleName,
            isActive: response.isActive,
          }),
        );

        // Trigger custom event for permission refresh
        window.dispatchEvent(new Event("userLogin"));

        navigate("/home");
      } else {
        setError("Dev login failed");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Dev login failedwww");
      } else {
        setError("An error occurred during dev login");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 2,
          }}
        >
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              fontWeight="bold"
            >
              JC System
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Login
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={(e) => handleSubmit(e)} noValidate>
            <TextField
              fullWidth
              label="Username"
              variant="outlined"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              disabled={loading}
              placeholder="Enter your username"
              margin="normal"
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="Enter your password"
              margin="normal"
              sx={{ mb: 3 }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={
                loading ? <CircularProgress size={20} /> : <LoginIcon />
              }
              sx={{ mb: 2 }}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

            {isDevelopment() && (
              <Button
                type="button"
                fullWidth
                variant="outlined"
                color="error"
                onClick={handleDevBypass}
                sx={{ opacity: 0.8 }}
              >
                Dev Login
              </Button>
            )}
          </form>

          {/* Version Info */}
          {versionInfo && (
            <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", textAlign: "center" }}
              >
                Version: {versionInfo.version} (
                {versionInfo.commitHash.substring(0, 7)})
              </Typography>
              {/* <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", textAlign: "center" }}
              >
                Build:{" "}
                {new Date(versionInfo.buildDate).toLocaleDateString("id-ID")}
              </Typography> */}
              {isDevelopment() && (
                <Typography
                  variant="caption"
                  color="warning.main"
                  sx={{ display: "block", textAlign: "center", mt: 0.5 }}
                >
                  Environment: {versionInfo.environment}
                </Typography>
              )}
            </Box>
          )}
        </Paper>

        {/* Multi-Device Warning Dialog */}
        <Dialog
          open={showWarning}
          onClose={handleCancelForceLogin}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningIcon color="warning" />
            Warning Session Active
          </DialogTitle>
          <DialogContent>
            <DialogContentText>{warningData?.message}</DialogContentText>
            {warningData?.lastActiveAt && (
              <Box sx={{ mt: 2, p: 2, bgcolor: "grey.100", borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Last Active Session:</strong>{" "}
                  {new Date(warningData.lastActiveAt).toLocaleString("id-ID")}
                </Typography>
                {warningData?.lastActiveIp && (
                  <Typography variant="body2" color="text.secondary">
                    <strong>IP Address:</strong> {warningData.lastActiveIp}
                  </Typography>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelForceLogin} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleForceLogin}
              variant="contained"
              color="warning"
              autoFocus
            >
              Yes, Logout Other Device
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default Login;
