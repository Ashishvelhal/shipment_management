import {
  TextField,
  MenuItem,
  Grid,
  Button,
  Typography,
  Box,
  Chip,
} from '@mui/material';

export default function ReportFilters({
  searchFilters,
  handleSearchChange,
 statusOptions={statusOptions},
  productOptions = [],
  vendorOptions = [],
  sentByOptions = [],
  filteredForms = [],
  handleOpen,
  handleDownloadCSV,
  loading,
}) {
  const isCustom = searchFilters.timeFrame === 'custom';

  // Status color map (all lowercase keys)
  const statusColorMap = {
    processed: '#74dc7aff',   // green
    packed: '#7c7575ff',      // grey
    cancelled: '#e56d6dff',   // red
    pending: '#ffb74d',     // orange
    shipped: '#64b5f6',     // blue
    delivered: '#4caf50',   // green
  };

  // Count occurrences of each status (case-insensitive)
  const statusCounts = statusOptions.map((statusObj) => {
    const count = filteredForms.filter(
      (form) =>
        form.status?.toLowerCase() === statusObj.status?.toLowerCase()
    ).length;
    return { status: statusObj.status, count };
  });

  // If productName is selected, filter forms to match products
  const displayForms = filteredForms;

  return (
    <Box sx={{ mb: 2 }}>
      <Grid container spacing={2} alignItems="center">
        {/* Search Field */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            fullWidth
            label="Search (Name, Phone, Email)"
            name="searchTerm"
            value={searchFilters.searchTerm}
            onChange={handleSearchChange}
            size="small"
            placeholder="Search by name, phone or email"
          />
        </Grid>

        {/* Status */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            fullWidth
            select
            label="Status"
            name="status"
            value={searchFilters.status}
            onChange={handleSearchChange}
            size="small"
          >
            <MenuItem value="">All Status</MenuItem>
            {statusOptions.map((status) => (
              <MenuItem key={status.id} value={status.status}>
                {status.status}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Product */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            fullWidth
            select
            label="Product Name"
            name="productName"
            value={searchFilters.productName}
            onChange={handleSearchChange}
            size="small"
          >
            <MenuItem value="">All Products</MenuItem>
            {productOptions.map((product) => (
              <MenuItem key={product.id} value={product.productName}>
                {product.productName}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Vendor */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            fullWidth
            select
            label="Vendor Name"
            name="vendorName"
            value={searchFilters.vendorName}
            onChange={handleSearchChange}
            size="small"
          >
            <MenuItem value="">All Vendors</MenuItem>
            {vendorOptions.map((vendor) => (
              <MenuItem key={vendor.id} value={vendor.vendorName}>
                {vendor.vendorName}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Sent By */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            fullWidth
            select
            label="Sent By"
            name="sentBy"
            value={searchFilters.sentBy}
            onChange={handleSearchChange}
            size="small"
          >
            <MenuItem value="">All Senders</MenuItem>
            {sentByOptions.map((sent) => (
              <MenuItem key={sent.id} value={sent.sentBy}>
                {sent.sentBy}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Time Frame */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <TextField
            className='textField-root'
            select
            label="Time Frame"
            name="timeFrame"
            value={searchFilters.timeFrame}
            onChange={handleSearchChange}
            size="small"
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">All Time Frames</MenuItem>
            <MenuItem value="today">Today</MenuItem>
            <MenuItem value="last7days">Last 7 Days</MenuItem>
            <MenuItem value="last30days">Last 30 Days</MenuItem>
            <MenuItem value="last365days">Last 365 Days</MenuItem>
            <MenuItem value="custom">Custom</MenuItem>
          </TextField>
        </Grid>

        {/* Custom Date Range */}
        {isCustom && (
          <>
            <Grid item xs={12} sm={6} md={4} lg={2}>
              <TextField
                className='textField-root'
                type="date"
                label="Start Date"
                name="startDate"
                value={searchFilters.startDate}
                onChange={handleSearchChange}
                InputLabelProps={{ shrink: true }}
                size="small"
                sx={{ minWidth: 160 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4} lg={2}>
              <TextField
                className='textField-root'
                type="date"
                label="End Date"
                name="endDate"
                value={searchFilters.endDate}
                onChange={handleSearchChange}
                InputLabelProps={{ shrink: true }}
                size="small"
                sx={{ minWidth: 160 }}
              />
            </Grid>
          </>
        )}

        {/* Actions + Total + Status Counts */}
        <Grid item xs={12}>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Button variant="contained" onClick={handleOpen}>
              Add Order
            </Button>
            <Button
              variant="contained"
              onClick={handleDownloadCSV}
              disabled={loading || !displayForms.length}
            >
              Download CSV
            </Button>
            <Typography fontWeight="bold">
              Total Orders: {displayForms.length}
            </Typography>

            {/* Status Count Chips with dynamic colors */}
            {statusCounts.map((item) => (
              <Chip
                key={item.status}
                label={`${item.status.charAt(0).toUpperCase() + item.status.slice(1)} - ${item.count}`}
                sx={{
                  backgroundColor:
                    statusColorMap[item.status.toLowerCase()] || '#e0e0e0',
                  fontWeight: 'bold',
                  color: '#fff',
                  textTransform: 'capitalize',
                }}
              />
            ))}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}