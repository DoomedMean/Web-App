import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  Toolbar,
  Stack,
  useMediaQuery,
  Fab,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

import { usePermissions } from "../../hooks/usePermissions";
import { usePurchaseOrderList } from "./hooks/usePurchaseOrderList";
import PurchaseOrderFilters from "./components/PurchaseOrderFilters";
import PurchaseOrderTable from "./components/PurchaseOrderTable";


function PurchaseOrderPage() {
  //#region HOOKS & STATE
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Permission checks
  const { canView, canAdd, canUpdate } = usePermissions();
  const hasViewPermission = canView("PurchaseOrder");
  const hasAddPermission = canAdd("PurchaseOrder");
  const hasUpdatePermission = canUpdate("PurchaseOrder");

  // Custom hook for list management
  const {
    purchaseOrders,
    totalCount,
    loading,
    error,
    page,
    pageSize,
    filterState,
    poTypes,
    suppliers,
    setError,
    updateFilter,
    handleSearch,
    handleClearFilters,
    handlePageChange,
  } = usePurchaseOrderList();
  //#endregion

  //#region UI RENDER


  // Check view permission before rendering
  if (!hasViewPermission) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            You don't have permission to view. Please contact your administrator.
          </Alert>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        {/* Header */}
        <Toolbar
          disableGutters
          sx={{
            mb: 3,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4">Purchase Orders</Typography>
            <Typography variant="body2" color="text.secondary">
              List & manage purchase orders
            </Typography>
          </Box>

          {!isMobile && hasAddPermission && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth={isMobile}
              onClick={() => navigate("/purchase-order/create")}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Create New PO
            </Button>
          )}
        </Toolbar>

        {/* Alerts */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <PurchaseOrderFilters
          filterState={filterState}
          poTypes={poTypes}
          suppliers={suppliers}
          onFilterChange={updateFilter}
          onSearch={handleSearch}
          onClear={handleClearFilters}
        />

        {/* Loading / Data */}
        {loading ? (
          <Box
            sx={{
              minHeight: 200,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Stack alignItems="center" spacing={2}>
              <CircularProgress />
              <Typography>Loading purchase orders...</Typography>
            </Stack>
          </Box>
        ) : (
          <PurchaseOrderTable
            purchaseOrders={purchaseOrders}
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            hasUpdatePermission={hasUpdatePermission}
            onPageChange={handlePageChange}
          />
        )}

        {/* Mobile FAB */}
        {isMobile && hasAddPermission && (
          <Fab
            color="primary"
            sx={{
              position: "fixed",
              bottom: 20,
              right: 20,
            }}
            onClick={() => navigate("/purchase-order/create")}
          >
            <AddIcon />
          </Fab>
        )}
      </Paper>
    </Container>
  );
  //#endregion
}

export default PurchaseOrderPage;
