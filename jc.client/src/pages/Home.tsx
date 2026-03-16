import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "../types/user/index";
import { authAPI } from "../services/user/api";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Paper,
  Skeleton,
  Fade,
  Chip,
  useTheme,
  useMediaQuery,
  Stack,
  Zoom,
  alpha,
} from "@mui/material";
import {
  Inventory2Outlined as InventoryIcon,
  PeopleOutlined as PeopleIcon,
  ReceiptLongOutlined as InvoiceIcon,
  WarehouseOutlined as StockIcon,
  ShoppingCartOutlined as PurchaseIcon,
  TrendingUp as TrendingUpIcon,
  Speed as SpeedIcon,
  ArrowForward as ArrowForwardIcon,
  DashboardCustomizeOutlined as DashboardIcon,
  AccessTime as TimeIcon,
  Brightness1 as DotIcon,
} from "@mui/icons-material";
import { isDevelopment } from "../utils/env";

function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await authAPI.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error("Failed to load user:", error);
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    };
    loadUser();
  }, []);

  const getCurrentTime = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good Morning";
    if (hours < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const dashboardCards = [
    {
      title: "Master Data",
      description: "Manage products, suppliers, customers, and categories",
      icon: InventoryIcon,
      color: "#667eea",
      bgGradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      link: "/products",
      stats: "10+ modules",
    },
    {
      title: "Purchase & Sales",
      description: "Handle purchase orders, sales orders, and deliveries",
      icon: PurchaseIcon,
      color: "#f093fb",
      bgGradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      link: "/purchase-orders",
      stats: "6+ modules",
    },
    {
      title: "Invoice",
      description: "Manage supplier and customer invoices",
      icon: InvoiceIcon,
      color: "#4facfe",
      bgGradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      link: "/invoice-supplier",
      stats: "2 modules",
      hide: !isDevelopment(),
    },
    {
      title: "Stock Management",
      description: "Track stock information, adjustments, and movements",
      icon: StockIcon,
      color: "#43e97b",
      bgGradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      link: "/stock-information",
      stats: "5+ modules",
    },
    {
      title: "User Management",
      description: "Manage users, roles, and permissions",
      icon: PeopleIcon,
      color: "#fa709a",
      bgGradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      link: "/users",
      stats: "3+ modules",
    },
  ];

  const quickStats = [
    {
      label: "Total Products",
      value: "--",
      icon: InventoryIcon,
      color: "#667eea",
      trend: "+12%",
      trendUp: true,
    },
    {
      label: "Active Users",
      value: "--",
      icon: PeopleIcon,
      color: "#f093fb",
      trend: "+5%",
      trendUp: true,
    },
    {
      label: "Pending Orders",
      value: "--",
      icon: SpeedIcon,
      color: "#4facfe",
      trend: "-3%",
      trendUp: false,
    },
    {
      label: "Stock Value",
      value: "--",
      icon: TrendingUpIcon,
      color: "#43e97b",
      trend: "+8%",
      trendUp: true,
    },
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8f9fa",
        pb: 4,
      }}
    >
      <Container
        maxWidth="xl"
        sx={{
          pt: { xs: 2, sm: 3, md: 4 },
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Hero Welcome Section - Enhanced */}
        <Fade in={!loading} timeout={600}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4, md: 5 },
              mb: { xs: 3, md: 4 },
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              borderRadius: 4,
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(102, 126, 234, 0.4)",
              backdropFilter: "blur(10px)",
              "&::before": {
                content: '""',
                position: "absolute",
                top: "-50%",
                right: "-10%",
                width: "500px",
                height: "500px",
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)",
                animation: "pulse 4s ease-in-out infinite",
                pointerEvents: "none",
              },
              "&::after": {
                content: '""',
                position: "absolute",
                bottom: "-40%",
                left: "-5%",
                width: "400px",
                height: "400px",
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
                pointerEvents: "none",
              },
              "@keyframes pulse": {
                "0%, 100%": { transform: "scale(1)", opacity: 1 },
                "50%": { transform: "scale(1.1)", opacity: 0.8 },
              },
            }}
          >
            {loading ? (
              <Box>
                <Skeleton
                  variant="text"
                  width="70%"
                  height={isMobile ? 40 : 60}
                  sx={{ bgcolor: "rgba(255,255,255,0.2)", borderRadius: 2 }}
                />
                <Skeleton
                  variant="text"
                  width="50%"
                  height={isMobile ? 30 : 40}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    mt: 2,
                    borderRadius: 2,
                  }}
                />
              </Box>
            ) : (
              <Box sx={{ position: "relative", zIndex: 1 }}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  alignItems={{ xs: "flex-start", md: "center" }}
                  justifyContent="space-between"
                  spacing={{ xs: 2, md: 3 }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      mb={1.5}
                    >
                      <DashboardIcon
                        sx={{
                          fontSize: { xs: 24, sm: 28 },
                          animation: "rotate 20s linear infinite",
                          "@keyframes rotate": {
                            "0%": { transform: "rotate(0deg)" },
                            "100%": { transform: "rotate(360deg)" },
                          },
                        }}
                      />
                      <Typography
                        variant="overline"
                        sx={{
                          fontSize: { xs: "0.7rem", sm: "0.8rem" },
                          fontWeight: 800,
                          letterSpacing: 2.5,
                          background:
                            "linear-gradient(90deg, #fff 0%, rgba(255,255,255,0.8) 100%)",
                          backgroundClip: "text",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        JC SYSTEM DASHBOARD
                      </Typography>
                    </Stack>
                    <Typography
                      variant={isMobile ? "h5" : "h3"}
                      component="h1"
                      sx={{
                        fontWeight: 900,
                        mb: 1,
                        textShadow: "0 4px 12px rgba(0,0,0,0.3)",
                        fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                        lineHeight: 1.2,
                      }}
                    >
                      {getCurrentTime()}!
                    </Typography>
                    {user && (
                      <Typography
                        variant={isMobile ? "body1" : "h6"}
                        sx={{
                          opacity: 0.95,
                          fontWeight: 500,
                          fontSize: {
                            xs: "0.95rem",
                            sm: "1.1rem",
                            md: "1.25rem",
                          },
                          textShadow: "0 2px 4px rgba(0,0,0,0.2)",
                        }}
                      >
                        Welcome back,{" "}
                        <Box
                          component="strong"
                          sx={{
                            fontWeight: 700,
                            background:
                              "linear-gradient(90deg, #fff 0%, #f0f0f0 100%)",
                            backgroundClip: "text",
                            WebkitBackgroundClip: "text",
                          }}
                        >
                          {user.userName}
                        </Box>
                      </Typography>
                    )}
                  </Box>
                  <Box>
                    <Paper
                      elevation={0}
                      sx={{
                        px: 2.5,
                        py: 1.5,
                        bgcolor: "rgba(255,255,255,0.15)",
                        backdropFilter: "blur(20px)",
                        borderRadius: 3,
                        border: "1px solid rgba(255,255,255,0.2)",
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <TimeIcon sx={{ fontSize: 20, opacity: 0.9 }} />
                        <Typography
                          variant="body2"
                          sx={{
                            opacity: 0.95,
                            fontWeight: 600,
                            fontSize: { xs: "0.8rem", sm: "0.875rem" },
                          }}
                        >
                          {new Date().toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </Typography>
                      </Stack>
                    </Paper>
                  </Box>
                </Stack>
              </Box>
            )}
          </Paper>
        </Fade>

        {/* Main Dashboard Cards - Full Width Mobile */}
        <Box mb={4}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            mb={{ xs: 2, sm: 3 }}
          >
            <Typography
              variant={isMobile ? "h6" : "h5"}
              sx={{
                fontWeight: 800,
                color: "text.primary",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                fontSize: { xs: "1.1rem", sm: "1.3rem", md: "1.5rem" },
              }}
            >
              <DashboardIcon sx={{ color: "primary.main" }} /> Quick Access
            </Typography>
            <Chip
              icon={
                <DotIcon
                  sx={{ fontSize: 12, animation: "blink 2s infinite" }}
                />
              }
              label="5 Modules"
              size="small"
              sx={{
                fontWeight: 700,
                bgcolor: alpha("#667eea", 0.1),
                color: "#667eea",
                border: `1px solid ${alpha("#667eea", 0.2)}`,
                "@keyframes blink": {
                  "0%, 100%": { opacity: 1 },
                  "50%": { opacity: 0.3 },
                },
              }}
            />
          </Stack>

          {/* Cards Container with Flexbox */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: { xs: 0, sm: 2, md: 2.5 },
              justifyContent: { xs: "stretch", sm: "flex-start" },
            }}
          >
            {dashboardCards.map((card, index) => {
              const IconComponent = card.icon;
              return (
                <Zoom
                  key={index}
                  in={!loading}
                  timeout={500 + index * 100}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <Card
                    sx={{
                      flex: {
                        xs: "1 1 100%",
                        sm: "1 1 calc(50% - 8px)",
                        md: "1 1 calc(33.333% - 11px)",
                        lg: "1 1 calc(20% - 10px)",
                        display: card.hide ? "none" : "",
                      },
                      mb: { xs: 2, sm: 0 },
                      borderRadius: { xs: 3, sm: 4 },
                      overflow: "hidden",
                      transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                      border: "1px solid",
                      borderColor: alpha(card.color, 0.15),
                      boxShadow: `0 6px 24px ${alpha(card.color, 0.15)}`,
                      position: "relative",
                      background: `linear-gradient(180deg, ${alpha(
                        card.color,
                        0.03,
                      )} 0%, transparent 100%)`,
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "5px",
                        background: card.bgGradient,
                        opacity: 1,
                      },
                      "&:hover": {
                        transform: {
                          xs: "translateY(-4px)",
                          sm: "translateY(-12px) scale(1.03)",
                        },
                        boxShadow: `0 20px 48px ${alpha(card.color, 0.3)}`,
                        borderColor: card.color,
                        background: `linear-gradient(180deg, ${alpha(
                          card.color,
                          0.08,
                        )} 0%, transparent 100%)`,
                        "& .card-icon-wrapper": {
                          background: card.bgGradient,
                          transform: "scale(1.05)",
                        },
                        "& .card-icon": {
                          transform: "scale(1.15) rotate(-5deg)",
                          filter: "brightness(1.2)",
                        },
                        "& .card-arrow": {
                          transform: "translateX(6px)",
                          opacity: 1,
                        },
                        "& .card-description": {
                          color: "text.primary",
                        },
                        "& .card-title": {
                          color: card.color,
                        },
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => navigate(card.link)}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "stretch",
                        justifyContent: "flex-start",
                      }}
                    >
                      {/* Icon Section - Compact */}
                      <Box
                        className="card-icon-wrapper"
                        sx={{
                          background: `linear-gradient(135deg, ${alpha(
                            card.color,
                            0.12,
                          )} 0%, ${alpha(card.color, 0.05)} 100%)`,
                          py: { xs: 2.5, sm: 3 },
                          px: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.4s ease",
                          position: "relative",
                          "&::after": {
                            content: '""',
                            position: "absolute",
                            bottom: 0,
                            left: "50%",
                            transform: "translateX(-50%)",
                            width: "80%",
                            height: "1px",
                            background: `linear-gradient(90deg, transparent, ${alpha(
                              card.color,
                              0.3,
                            )}, transparent)`,
                          },
                        }}
                      >
                        <IconComponent
                          className="card-icon"
                          sx={{
                            fontSize: { xs: 44, sm: 52 },
                            color: card.color,
                            transition:
                              "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                            filter: `drop-shadow(0 4px 12px ${alpha(card.color, 0.4)})`,
                          }}
                        />
                      </Box>

                      {/* Content Section - Optimized */}
                      <CardContent
                        sx={{
                          p: { xs: 2, sm: 2.5 },
                          flexGrow: 1,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Typography
                          className="card-title"
                          variant="h6"
                          sx={{
                            fontWeight: 800,
                            mb: 1,
                            fontSize: { xs: "1.05rem", sm: "1.15rem" },
                            textAlign: "center",
                            color: "text.primary",
                            lineHeight: 1.3,
                            transition: "color 0.3s ease",
                          }}
                        >
                          {card.title}
                        </Typography>
                        <Typography
                          className="card-description"
                          variant="body2"
                          sx={{
                            mb: 2,
                            lineHeight: 1.5,
                            textAlign: "center",
                            minHeight: { xs: "auto", sm: 42 },
                            fontSize: { xs: "0.85rem", sm: "0.875rem" },
                            color: "text.secondary",
                            transition: "color 0.3s ease",
                            flexGrow: 1,
                          }}
                        >
                          {card.description}
                        </Typography>

                        {/* Footer - Compact */}
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{
                            pt: 1.5,
                            borderTop: `1px solid ${alpha(card.color, 0.1)}`,
                          }}
                        >
                          <Chip
                            label={card.stats}
                            size="small"
                            sx={{
                              bgcolor: alpha(card.color, 0.15),
                              color: card.color,
                              fontWeight: 800,
                              fontSize: "0.7rem",
                              height: 24,
                              border: `1px solid ${alpha(card.color, 0.25)}`,
                              "& .MuiChip-label": {
                                px: 1.2,
                              },
                            }}
                          />
                          <Box
                            className="card-arrow"
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              color: card.color,
                              transition: "all 0.3s ease",
                              opacity: 0.7,
                              fontSize: "0.75rem",
                              fontWeight: 700,
                            }}
                          >
                            Open
                            <ArrowForwardIcon sx={{ fontSize: 16 }} />
                          </Box>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Zoom>
              );
            })}
          </Box>
        </Box>

        {/* Quick Stats Section - Full Width Mobile */}
        <Fade in={!loading} timeout={1000}>
          <Paper
            sx={{
              p: { xs: 2.5, sm: 4 },
              borderRadius: { xs: 3, sm: 4 },
              boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
              border: "1px solid",
              borderColor: alpha("#667eea", 0.1),
              bgcolor: "background.paper",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
                background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              mb={{ xs: 2.5, sm: 3 }}
              flexWrap="wrap"
              gap={1.5}
            >
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: { xs: 36, sm: 40 },
                    height: { xs: 36, sm: 40 },
                    borderRadius: "50%",
                    bgcolor: alpha("#667eea", 0.12),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <TrendingUpIcon
                    sx={{
                      color: "#667eea",
                      fontSize: { xs: 20, sm: 24 },
                    }}
                  />
                </Box>
                <Typography
                  variant={isMobile ? "h6" : "h5"}
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: "1rem", sm: "1.25rem" },
                  }}
                >
                  Analytics Overview
                </Typography>
              </Stack>
              <Chip
                icon={
                  <SpeedIcon
                    sx={{
                      animation: "pulse-icon 2s ease-in-out infinite",
                      "@keyframes pulse-icon": {
                        "0%, 100%": { transform: "scale(1)" },
                        "50%": { transform: "scale(1.2)" },
                      },
                    }}
                  />
                }
                label="Real-time"
                size="small"
                color="success"
                sx={{
                  fontWeight: 700,
                  height: 26,
                  fontSize: "0.7rem",
                  boxShadow: `0 4px 12px ${alpha("#2e7d32", 0.2)}`,
                }}
              />
            </Stack>

            {/* Stats Container with Flexbox */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: { xs: 0, sm: 2, md: 2.5 },
                justifyContent: { xs: "stretch", sm: "flex-start" },
              }}
            >
              {quickStats.map((stat, index) => {
                const StatIcon = stat.icon;
                return (
                  <Zoom key={index} in={!loading} timeout={800 + index * 100}>
                    <Card
                      sx={{
                        flex: {
                          xs: "1 1 calc(50% - 4px)",
                          sm: "1 1 calc(50% - 8px)",
                          md: "1 1 calc(25% - 10px)",
                        },
                        mr: {
                          xs: index % 2 === 0 ? 1 : 0,
                          sm: 0,
                        },
                        mb: { xs: 2, sm: 0 },
                        borderRadius: { xs: 2.5, sm: 3 },
                        border: "2px solid",
                        borderColor: "transparent",
                        transition:
                          "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                        boxShadow: `0 6px 20px ${alpha(stat.color, 0.12)}`,
                        bgcolor: alpha(stat.color, 0.03),
                        position: "relative",
                        overflow: "hidden",
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          height: "4px",
                          background: `linear-gradient(90deg, ${stat.color} 0%, ${alpha(
                            stat.color,
                            0.5,
                          )} 100%)`,
                        },
                        "&:hover": {
                          borderColor: stat.color,
                          boxShadow: `0 16px 40px ${alpha(stat.color, 0.3)}`,
                          transform: {
                            xs: "translateY(-4px)",
                            sm: "translateY(-8px) scale(1.02)",
                          },
                          bgcolor: alpha(stat.color, 0.06),
                          "& .stat-icon-wrapper": {
                            transform: "scale(1.15) rotate(5deg)",
                          },
                          "& .stat-value": {
                            transform: "scale(1.08)",
                            color: stat.color,
                          },
                        },
                      }}
                    >
                      <CardContent
                        sx={{
                          textAlign: "center",
                          p: { xs: 2, sm: 2.5 },
                        }}
                      >
                        <Box
                          className="stat-icon-wrapper"
                          sx={{
                            width: { xs: 48, sm: 56 },
                            height: { xs: 48, sm: 56 },
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 12px",
                            background: `linear-gradient(135deg, ${alpha(
                              stat.color,
                              0.2,
                            )} 0%, ${alpha(stat.color, 0.08)} 100%)`,
                            border: `2px solid ${alpha(stat.color, 0.25)}`,
                            transition:
                              "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                          }}
                        >
                          <StatIcon
                            sx={{
                              fontSize: { xs: 24, sm: 28 },
                              color: stat.color,
                              filter: `drop-shadow(0 2px 6px ${alpha(
                                stat.color,
                                0.4,
                              )})`,
                            }}
                          />
                        </Box>
                        <Typography
                          className="stat-value"
                          variant={isMobile ? "h4" : "h3"}
                          sx={{
                            color: stat.color,
                            fontWeight: 900,
                            mb: 0.5,
                            fontSize: { xs: "1.65rem", sm: "2rem" },
                            transition: "all 0.3s ease",
                            textShadow: `0 2px 8px ${alpha(stat.color, 0.25)}`,
                          }}
                        >
                          {stat.value}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            mb: 1.5,
                            fontSize: { xs: "0.7rem", sm: "0.8rem" },
                            color: "text.secondary",
                            textTransform: "uppercase",
                            letterSpacing: 0.8,
                          }}
                        >
                          {stat.label}
                        </Typography>
                        <Chip
                          label={stat.trend}
                          size="small"
                          icon={
                            <TrendingUpIcon
                              sx={{
                                fontSize: 13,
                                transform: stat.trendUp
                                  ? "rotate(0deg)"
                                  : "rotate(180deg)",
                              }}
                            />
                          }
                          sx={{
                            bgcolor: stat.trendUp
                              ? alpha("#2e7d32", 0.12)
                              : alpha("#d32f2f", 0.12),
                            color: stat.trendUp ? "#2e7d32" : "#d32f2f",
                            fontWeight: 800,
                            fontSize: "0.65rem",
                            height: 22,
                            border: `1px solid ${
                              stat.trendUp
                                ? alpha("#2e7d32", 0.25)
                                : alpha("#d32f2f", 0.25)
                            }`,
                          }}
                        />
                      </CardContent>
                    </Card>
                  </Zoom>
                );
              })}
            </Box>
          </Paper>
        </Fade>

        {/* Footer Help Section - Enhanced */}
        <Fade in={!loading} timeout={1200}>
          <Box
            sx={{
              mt: 4,
              p: { xs: 3, sm: 4 },
              bgcolor: "background.paper",
              borderRadius: 4,
              border: "2px dashed",
              borderColor: alpha("#667eea", 0.2),
              textAlign: "center",
              boxShadow: `0 4px 20px ${alpha("#667eea", 0.08)}`,
              transition: "all 0.3s ease",
              "&:hover": {
                borderColor: alpha("#667eea", 0.4),
                boxShadow: `0 8px 32px ${alpha("#667eea", 0.15)}`,
                          },
            }}
          >
            <Typography
              variant="body1"
              sx={{
                color: "text.secondary",
                fontSize: { xs: "0.9rem", sm: "1rem" },
              }}
            >
              Need assistance?{" "}
              <Typography
                component="span"
                sx={{
                  color: "primary.main",
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                  "&:hover": {
                    color: "primary.dark",
                    textDecoration: "underline",
                    textDecorationThickness: "2px",
                  },
                }}
              >
                View Documentation
              </Typography>
              {" • "}
              <Typography
                component="span"
                sx={{
                  color: "secondary.main",
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                  "&:hover": {
                    color: "secondary.dark",
                    textDecoration: "underline",
                    textDecorationThickness: "2px",
                  },
                }}
              >
                Contact Support
              </Typography>
            </Typography>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default Home;
