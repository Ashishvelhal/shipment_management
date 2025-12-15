import { 
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  MenuItem,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  ListItemText,
  Box,
  Chip
} from '@mui/material';
import { states } from '../Common/Dropdown';

export default function ReportForm({ 
  open, 
  isEditing,
  handleClose, 
  formData, 
  handleChange, 
  handleProductChange, 
  handleSubmit,
  districtOptions,
  vendorOptions,
  sentByOptions,
  statusOptions,
  productOptions
}) {
  // Function to handle quantity changes for products
  const handleQuantityChange = (productName, quantity) => {
    const updatedQuantities = { 
      ...formData.productQuantities, 
      [productName]: quantity 
    };
    handleChange({ 
      target: { 
        name: 'productQuantities', 
        value: updatedQuantities 
      } 
    });
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEditing ? 'Edit Shipment Form' : 'Add New Shipment Form'}</DialogTitle>
      <DialogContent sx={{ marginTop: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField
              margin='dense'
              className="textField-root"
              fullWidth
              required
              name="customerName"
              label="Customer Name"
              value={formData.customerName || ''}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              margin='dense'
              className="textField-root"
              fullWidth
              required
              name="customerMobile"
              label="Customer Mobile"
              value={formData.customerMobile || ''}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              margin='dense'
              className="textField-root"
              fullWidth
              name="customerEmail"
              label="Customer Email"
              value={formData.customerEmail || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              className="textField-root"
              fullWidth
              required
              name="customerAddress"
              label="Customer Address"
              value={formData.customerAddress || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              select
              fullWidth
              required
              name="state"
              label="State"
              value={formData.state || ''}
              onChange={handleChange}
              disabled={isEditing}
            >
              {Object.keys(states).map((stateName) => (
                <MenuItem key={stateName} value={stateName}>
                  {stateName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              select
              fullWidth
              required
              name="district"
              label="District"
              value={formData.district || ''}
              onChange={handleChange}
              disabled={!formData.state}
            >
              {districtOptions.map((district) => (
                <MenuItem key={district} value={district}>
                  {district}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              fullWidth
              name="taluka"
              label="Taluka"
              value={formData.taluka || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              fullWidth
              required
              name="city"
              label="City"
              value={formData.city || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              fullWidth
              required
              name="pincode"
              label="Pincode"
              value={formData.pincode || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Product Name</InputLabel>
              <Select 
                multiple
                fullWidth
                required
                name="productName"
                label="Product Name"
                value={formData.productName || []}
                onChange={handleProductChange}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} />
                    ))}
                  </Box>
                )}
              >
                {productOptions.map((product) => (
                  <MenuItem key={product.id} value={product.productName}>
                    <Checkbox checked={formData.productName?.includes(product.productName) || false} />
                    <ListItemText primary={product.productName} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Quantity fields for each selected product */}
          {formData.productName?.map((productName) => (
            <Grid item xs={12} sm={4} key={productName}>
              <TextField
                fullWidth
                label={`Quantity for ${productName}`}
                type="number"
                value={formData.productQuantities?.[productName] || ''}
                onChange={(e) => handleQuantityChange(productName, e.target.value)}
                inputProps={{ min: 1 }}
                required
              />
            </Grid>
          ))}

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              select
              fullWidth
              required
              name="vendorName"
              label="Vendor Name"
              value={formData.vendorName || ''}
              onChange={handleChange}
            >
              {vendorOptions.map((vendor) => (
                <MenuItem key={vendor.id} value={vendor.vendorName}>
                  {vendor.vendorName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              select
              fullWidth
              required
              name="sentBy"
              label="Sent By"
              value={formData.sentBy || ''}
              onChange={handleChange}
            >
              {sentByOptions.map((sent) => (
                <MenuItem key={sent.id} value={sent.sentBy}>
                  {sent.sentBy}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              fullWidth
              name="trackingNo"
              label="Tracking No"
              value={formData.trackingNo || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              select
              fullWidth
              required
              name="status"
              label="Status"
              value={formData.status || ''}
              onChange={handleChange}
            >
              {statusOptions.map((status) => (
                <MenuItem key={status.id} value={status.status}>
                  {status.status}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              type="date"
              fullWidth
              name="orderDate"
              label="Order Date"
              InputLabelProps={{ shrink: true }}
              value={formData.orderDate || ''}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              className="textField-root"
              type="date"
              fullWidth
              name="dispatchDate"
              label="Dispatch Date"
              InputLabelProps={{ shrink: true }}
              value={formData.dispatchDate || ''}
              onChange={handleChange}
            />
          </Grid>
        </Grid>

        <Box mt={2}>
          <Button variant="contained" fullWidth onClick={handleSubmit}>
            {isEditing ? 'UPDATE' : 'SUBMIT'}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}