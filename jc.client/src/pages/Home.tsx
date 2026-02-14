import { useEffect, useState } from "react";
import type { User } from "../types/user/index";
import { authAPI } from "../services/user/api";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Paper,
  Avatar,
} from "@mui/material";
import {
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";

function Home() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await authAPI.getCurrentUser();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const dashboardCards = [
    {
      title: "Product Master",
      description: "Manage your products, inventory, and pricing",
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      color: "#1976d2",
    },
    {
      title: "User Management",
      description: "Manage system users and their roles",
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: "#2e7d32",
    },
    {
      title: "Reports",
      description: "View analytics and generate reports",
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      color: "#ed6c02",
    },
    {
      title: "Settings",
      description: "Configure system settings and preferences",
      icon: <SettingsIcon sx={{ fontSize: 40 }} />,
      color: "#9c27b0",
    },
  ];

  const stats = [
    { label: "Total Products", value: "--" },
    { label: "Active Users", value: "--" },
    { label: "Low Stock Items", value: "--" },
    { label: "Today's Movements", value: "--" },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          borderRadius: 2,
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome to JC System
        </Typography>
        {user && (
          <Typography variant="h6">
            Hello, <strong>{user.userName}</strong>! Welcome back to the system.
          </Typography>
        )}
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(4, 1fr)",
          },
          gap: 3,
          mb: 4,
        }}
      >
        {dashboardCards.map((card, index) => (
          <Card
            key={index}
            sx={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 4,
              },
            }}
          >
            <CardContent sx={{ flexGrow: 1, textAlign: "center" }}>
              <Avatar
                sx={{
                  bgcolor: card.color,
                  width: 64,
                  height: 64,
                  margin: "0 auto 16px",
                }}
              >
                {card.icon}
              </Avatar>
              <Typography variant="h6" component="h3" gutterBottom>
                {card.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {card.description}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <TrendingUpIcon sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h5" component="h2">
            Quick Stats
          </Typography>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 3,
          }}
        >
          {stats.map((stat, index) => (
            <Card key={index} variant="outlined">
              <CardContent sx={{ textAlign: "center" }}>
                <Typography variant="h3" color="primary" gutterBottom>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Paper>
    </Container>
  );
}

export default Home;
