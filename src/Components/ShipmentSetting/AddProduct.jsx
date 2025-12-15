import { useEffect, useState } from "react";
import AlertService from '../Common/AlertService';
import {
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  IconButton,
  MenuItem,
  InputLabel,
  FormControl,
  Select,
  Box
} from "@mui/material";
import { Table } from 'antd';
import { addProduct, getAllProducts, updateProduct, deleteProduct } from "../ShipmentService/AddProduct";
import { getAllType } from "../ShipmentService/AddProductType";
import { getAllWriters } from "../ShipmentService/AddWriter";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import LoadingOverlay from "../Common/LoadingOverlay";

export default function AddProduct() {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typeOptions, setTypeOptions] = useState([]);
  const [writerOptions, setWriterOptions] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";

  const [product, setProduct] = useState({
    productName: "",
    price: "",
    type: "",
    date: "",
    writer: "",
    quantity: "",
    remainingQuantity: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsRes, typesRes, writersRes] = await Promise.all([
          getAllProducts(role, email),
          getAllType(role, email),
          getAllWriters(role, email)
        ]);
        setProducts(productsRes.data);
        setTypeOptions(typesRes.data);

        const writersData = writersRes.data || [];
        setWriterOptions(
          writersData.map(writer => ({
            id: writer.id,
            name: writer.writerName || writer.name || writer.writer || "Unknown"
          }))
        );
      } catch (err) {
        console.error("Error fetching data:", err);
        AlertService.error("Failed to load dropdown options");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [role, email]);

  const handleClickOpen = () => {
    setEditMode(false);
    setProduct({
      productName: "",
      price: "",
      type: "",
      date: "",
      writer: "",
      quantity: "",
      remainingQuantity: "",
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditMode(false);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      if (editMode) {
        const oldProduct = products.find(p => p.id === editingId);
        if (!oldProduct) {
          AlertService.error("Original product not found");
          return;
        }

        const quantityDiff = Number(product.quantity) - Number(oldProduct.quantity);
        const newRemainingQuantity = Number(oldProduct.remainingQuantity) - quantityDiff;

        if (newRemainingQuantity < 0) {
          AlertService.error("Remaining quantity cannot be negative");
          return;
        }

        const updateData = {
          productName: product.productName,
          price: product.price,
          type: product.type,
          date: product.date,
          writer: product.writer,
          quantity: product.quantity,
          remainingQuantity: newRemainingQuantity,
        };

        const res = await updateProduct(editingId, role, email, updateData);
        setProducts(prev => prev.map(p => (p.id === editingId ? res.data : p)));
        AlertService.success("Product updated successfully");
      } else {
        const newProduct = {
          ...product,
          remainingQuantity: product.quantity
        };
        const res = await addProduct(role, email, newProduct);
        setProducts(prev => [...prev, res.data]);
        AlertService.success("Product added successfully");
      }

      handleClose();
    } catch (err) {
      console.error("Error saving product:", err);
      AlertService.error("Error saving product");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const wasEditDialogOpen = editMode;
    if (wasEditDialogOpen) {
      setOpen(false);
    }
    
    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this product?");
    
    if (confirmDelete) {
      try {
        setLoading(true);
        await deleteProduct(id, role, email);
        setProducts(prev => prev.filter(p => p.id !== id));
        AlertService.success("Product deleted successfully");
      } catch (err) {
        console.error("Error deleting product:", err);
        if (wasEditDialogOpen) setOpen(true);
      } finally {
        setLoading(false);
      }
    } else if (wasEditDialogOpen) {
      setOpen(true);
    }
  };

  const handleEditClick = (item) => {
    setEditMode(true);
    setEditingId(item.id);
    setProduct({
      productName: item.productName,
      price: item.price,
      type: item.type,
      date: item.date,
      writer: item.writer,
      quantity: item.quantity,
      remainingQuantity: item.remainingQuantity,
    });
    setOpen(true);
  };

  const filteredProducts = products.filter((p) =>
    p.productName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    { 
      title: 'Product', 
      dataIndex: 'productName', 
      key: 'productName',
      render: (text, record) => (
        <span 
          style={{
            cursor: 'pointer',
            color: '#1976d2',
            fontWeight: '500'
          }} 
          onClick={() => handleEditClick(record)}
        >
          {text}
        </span>
      )
    },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Writer', dataIndex: 'writer', key: 'writer' },
    { title: 'Price', dataIndex: 'price', key: 'price' },
    { title: 'Qty', dataIndex: 'quantity', key: 'quantity' },
    { title: 'Remaining Qty', dataIndex: 'remainingQuantity', key: 'remainingQuantity' },
    { title: 'Date', dataIndex: 'date', key: 'date' },
  ];

  return (
    <div>
      <LoadingOverlay loading={loading} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          className='textField-root'
          size="small"
          variant="outlined"
          placeholder="Search product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ width: 200 }}
        />
        <Button variant="contained" color="primary" onClick={handleClickOpen}>
          Add Product
        </Button>
        <Typography variant="body1">Total Products: {products.length}</Typography>
      </Box>

      <Table
        className="table-root"
        columns={columns}
        dataSource={filteredProducts}
        pagination={{
          pageSize: itemsPerPage,
          current: currentPage + 1,
          total: filteredProducts.length,
          showSizeChanger: true,
          pageSizeOptions: ['25', '50', '75', '100', '500'],
        }}
        onChange={(pagination) => {
          setCurrentPage(pagination.current - 1);
          setItemsPerPage(pagination.pageSize);
        }}
        rowKey="id"
      />

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {editMode ? "Edit Product" : "Add Product"}
          <Box>
            {editMode && (
              <IconButton 
                color="error" 
                onClick={() => handleDelete(editingId)}
                sx={{ position: 'absolute', right: 40, top: 8 }}
              >
                <DeleteIcon />
              </IconButton>
            )}
            <IconButton 
              onClick={handleClose}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                className='textField-root'
                fullWidth
                label="Product Name"
                name="productName"
                value={product.productName}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                className='textField-root'
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={product.price}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Type</InputLabel>
                <Select
                  name="type"
                  value={product.type}
                  label="Type"
                  onChange={handleChange}
                >
                  {typeOptions.map((type) => (
                    <MenuItem key={type.id} value={type.typeName || type.name}>
                      {type.typeName || type.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Writer</InputLabel>
                <Select
                  name="writer"
                  value={product.writer}
                  label="Writer"
                  onChange={handleChange}
                >
                  {writerOptions.length > 0 ? (
                    writerOptions.map((writer) => (
                      <MenuItem key={writer.id} value={writer.name}>
                        {writer.name}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>No writers available</MenuItem>
                  )}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                className='textField-root'
                fullWidth
                label="Quantity"
                name="quantity"
                type="number"
                value={product.quantity}
                onChange={handleChange}
                required
              />
            </Grid>
            {!editMode && (
              <Grid item xs={12} sm={6}>
                <TextField
                  className='textField-root'
                  fullWidth
                  label="Remaining Quantity"
                  name="remainingQuantity"
                  type="number"
                  value={product.remainingQuantity}
                  onChange={handleChange}
                />
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <TextField
                className='textField-root'
                fullWidth
                label="Date"
                name="date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={product.date}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading}>
            {loading ? (editMode ? "Updating..." : "Adding...") : (editMode ? "Update" : "Add")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}