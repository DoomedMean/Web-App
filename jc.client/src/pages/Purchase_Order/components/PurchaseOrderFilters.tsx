import {
  Box,
  TextField,
  Button,
  Stack,
  Autocomplete,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  InputAdornment,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Search as SearchIcon, ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import type { Supplier, PurchaseOrderType } from "../../../types/master";

interface FilterState {
  selectedPoType: PurchaseOrderType | null;
  selectedSupplier: Supplier | null;
  orderDateFrom: Date | null;
  orderDateTo: Date | null;
  searchTerm: string;
  pageSize: number;
}

interface Props {
  filterState: FilterState;
  poTypes: PurchaseOrderType[];
  suppliers: Supplier[];
  onFilterChange: (updates: Partial<FilterState>) => void;
  onSearch: () => void;
  onClear: () => void;
}

export default function PurchaseOrderFilters({
  filterState,
  poTypes,
  suppliers,
  onFilterChange,
  onSearch,
  onClear,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const filterFields = (
    <Stack spacing={2}>
      <Autocomplete
        options={poTypes}
        value={filterState.selectedPoType}
        onChange={(_, value) => onFilterChange({ selectedPoType: value })}
        getOptionLabel={(option) => option.purchaseOrderTypeName}
        renderInput={(params) => (
          <TextField {...params} label="PO Type" size="small" />
        )}
      />

      <Autocomplete
        options={suppliers}
        value={filterState.selectedSupplier}
        onChange={(_, value) => onFilterChange({ selectedSupplier: value })}
        getOptionLabel={(option) => option.supplierName}
        renderInput={(params) => (
          <TextField {...params} label="Supplier" size="small" />
        )}
      />

      <TextField
        type="date"
        label="Order Date From"
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
        value={
          filterState.orderDateFrom
            ? filterState.orderDateFrom.toISOString().split("T")[0]
            : ""
        }
        onChange={(e) =>
          onFilterChange({
            orderDateFrom: e.target.value ? new Date(e.target.value) : null,
          })
        }
      />

      <TextField
        type="date"
        label="Order Date To"
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
        value={
          filterState.orderDateTo
            ? filterState.orderDateTo.toISOString().split("T")[0]
            : ""
        }
        onChange={(e) =>
          onFilterChange({
            orderDateTo: e.target.value ? new Date(e.target.value) : null,
          })
        }
      />

      <TextField
        select
        label="Page Size"
        value={filterState.pageSize}
        onChange={(e) => onFilterChange({ pageSize: Number(e.target.value) })}
        size="small"
      >
        {[10, 25, 50, 100].map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>

      {isMobile && (
        <Button variant="contained" onClick={onSearch}>
          Apply Filter
        </Button>
      )}
    </Stack>
  );

  return (
    <>
      {/* Mobile Filter - Accordion */}
      {isMobile ? (
        <Accordion sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography fontWeight={600}>Filter</Typography>
          </AccordionSummary>
          <AccordionDetails>{filterFields}</AccordionDetails>
        </Accordion>
      ) : (
        /* Desktop Filter - Grid */
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 2,
            mb: 3,
          }}
        >
          <Autocomplete
            options={poTypes}
            value={filterState.selectedPoType}
            onChange={(_, value) => onFilterChange({ selectedPoType: value })}
            getOptionLabel={(option) => option.purchaseOrderTypeName}
            renderInput={(params) => (
              <TextField {...params} label="PO Type" size="small" />
            )}
          />

          <Autocomplete
            options={suppliers}
            value={filterState.selectedSupplier}
            onChange={(_, value) => onFilterChange({ selectedSupplier: value })}
            getOptionLabel={(option) => option.supplierName}
            renderInput={(params) => (
              <TextField {...params} label="Supplier" size="small" />
            )}
          />

          <TextField
            type="date"
            label="Order Date From"
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
            value={
              filterState.orderDateFrom
                ? filterState.orderDateFrom.toISOString().split("T")[0]
                : ""
            }
            onChange={(e) =>
              onFilterChange({
                orderDateFrom: e.target.value ? new Date(e.target.value) : null,
              })
            }
          />

          <TextField
            type="date"
            label="Order Date To"
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
            value={
              filterState.orderDateTo
                ? filterState.orderDateTo.toISOString().split("T")[0]
                : ""
            }
            onChange={(e) =>
              onFilterChange({
                orderDateTo: e.target.value ? new Date(e.target.value) : null,
              })
            }
          />

          <TextField
            select
            label="Page Size"
            value={filterState.pageSize}
            onChange={(e) => onFilterChange({ pageSize: Number(e.target.value) })}
            size="small"
          >
            {[10, 25, 50, 100].map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      )}

      {/* Search Bar */}
      <Stack direction={isMobile ? "column" : "row"} spacing={2} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search transaction number..."
          value={filterState.searchTerm}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSearch();
          }}
          onChange={(e) => onFilterChange({ searchTerm: e.target.value })}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button variant="contained" onClick={onSearch}>
          Search
        </Button>
        <Button variant="outlined" onClick={onClear}>
          Clear
        </Button>
      </Stack>
    </>
  );
}
