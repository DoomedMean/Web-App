import { useNavigate } from "react-router-dom";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Pagination,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Edit as EditIcon,
  Visibility,
} from "@mui/icons-material";
import type { PurchaseOrder } from "../../../types/purchase";

interface Props {
  purchaseOrders: PurchaseOrder[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasUpdatePermission: boolean;
  onPageChange: (page: number) => void;
}

const getStatusColor = (
  status: string
): "default" | "primary" | "success" | "warning" | "error" | "secondary" => {
  switch (status) {
    case "Draft":
      return "default";
    case "Approve":
      return "secondary";
    case "Partial":
      return "warning";
    case "Complete":
      return "primary";
    case "Close":
      return "success";
    case "Void":
      return "error";
    default:
      return "default";
  }
};

export default function PurchaseOrderTable({
  purchaseOrders,
  totalCount,
  page,
  pageSize,
  hasUpdatePermission,
  onPageChange,
}: Props) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  if (purchaseOrders.length === 0) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 3, textAlign: "center" }}
      >
        No purchase orders found
      </Typography>
    );
  }

  return (
    <>
      {/* DESKTOP TABLE */}
      {!isMobile && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>PO Number</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Supplier</TableCell>
                <TableCell>Order Date</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {purchaseOrders.map((po) => (
                <TableRow key={po.purchaseOrderID} hover>
                  <TableCell>{po.purchaseOrderNo}</TableCell>
                  <TableCell>
                    {po.purchaseOrderType?.purchaseOrderTypeName ||
                      po.purchaseOrderTypeName}
                  </TableCell>
                  <TableCell>
                    {po.supplier?.supplierName || po.supplierName}
                  </TableCell>
                  <TableCell>
                    {new Date(po.orderDate).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell align="right">
                    Rp {po.totalAmount.toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={po.status}
                      color={getStatusColor(po.status)}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <IconButton
                      color="primary"
                      onClick={() =>
                        navigate(`/purchase-orders/${po.purchaseOrderID}`)
                      }
                    >
                      <Visibility />
                    </IconButton>
                    {hasUpdatePermission && (
                      <IconButton
                        color="error"
                        onClick={() =>
                          navigate(
                            `/purchase-orders/${po.purchaseOrderID}/edit`
                          )
                        }
                        disabled={true}
                      >
                        <EditIcon />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
            <Pagination
              count={Math.ceil(totalCount / pageSize)}
              page={page}
              onChange={(_, value) => onPageChange(value)}
              color="primary"
            />
          </Box>
        </TableContainer>
      )}

      {/* MOBILE CARDS */}
      {isMobile && (
        <>
          <Stack spacing={2} sx={{ mt: 2 }}>
            {purchaseOrders.map((po) => (
              <Card
                key={po.purchaseOrderID}
                sx={{
                  borderRadius: 3,
                  boxShadow: 2,
                }}
              >
                <CardContent>
                  <Stack spacing={1}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography fontWeight={600}>
                        {po.purchaseOrderNo}
                      </Typography>
                      <Chip
                        size="small"
                        label={po.status}
                        color={getStatusColor(po.status)}
                      />
                    </Box>

                    <Typography variant="body2" color="text.secondary">
                      {po.supplier?.supplierName || po.supplierName}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {new Date(po.orderDate).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </Typography>

                    <Typography variant="h6" color="primary" sx={{ my: 1 }}>
                      Rp {po.totalAmount.toLocaleString("id-ID")}
                    </Typography>

                    <Stack direction="row" spacing={1}>
                      <Button
                        fullWidth
                        color="primary"
                        variant="outlined"
                        startIcon={<Visibility />}
                        onClick={() =>
                          navigate(`/purchase-orders/${po.purchaseOrderID}`)
                        }
                      >
                        View Detail
                      </Button>
                      {hasUpdatePermission && (
                        <Button
                          disabled={true}
                          fullWidth
                          variant="outlined"
                          startIcon={<EditIcon />}
                          onClick={() =>
                            navigate(
                              `/purchase-orders/${po.purchaseOrderID}/edit`
                            )
                          }
                        >
                          Edit
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
            <Pagination
              count={Math.ceil(totalCount / pageSize)}
              page={page}
              onChange={(_, value) => onPageChange(value)}
              color="primary"
            />
          </Box>
        </>
      )}
    </>
  );
}
