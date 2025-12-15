import { useEffect, useState } from 'react';
import AlertService from '../Components/Common/AlertService';
import LoadingOverlay from '../Components/Common/LoadingOverlay';
import './Common/Design.css';
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  MenuItem,
  IconButton,
  Select,
  InputLabel,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Table } from 'antd';
import { saveAs } from 'file-saver';

import {
  getAllOrders,
  addOrder,
  updateOrder,
  deleteOrder,
} from './ShipmentService/OrderManagement';

import { getAllVendors } from './ShipmentService/AddVendor';
import { getAllOrderBy } from './ShipmentService/OrderBy';

dayjs.extend(isBetween);
dayjs.extend(isoWeek);

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";

  const [orderByFilter, setOrderByFilter] = useState('');
  const [vendorFilter, setVendorFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [sentByList, setSentByList] = useState([]);

  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const [vendors, setVendors] = useState([]);
  const [orderByList, setOrderByList] = useState([]);

  const [loading, setLoading] = useState(true);

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [newOrder, setNewOrder] = useState({
    date: '',
    particular: '',
    orderBy: '',
    vendor: '',
    copies: '',
    amount: '',
    remark: '',
  });

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editOrderData, setEditOrderData] = useState({
    id: '',
    date: '',
    particular: '',
    orderBy: '',
    vendor: '',
    copies: '',
    amount: '',
    remark: '',
  });

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        await fetchOrders();
        await fetchVendors();
        await fetchOrderBy();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchOrders = () => {
    return getAllOrders(role, email)
      .then((res) => setOrders(res.data))
      .catch(console.error);
  };

  const fetchVendors = () => {
    return getAllVendors(role, email)
      .then((res) => setVendors(res.data))
      .catch(console.error);
  };

  const fetchOrderBy = () => {
    return getAllOrderBy(role, email)
      .then((res) => setOrderByList(res.data))
      .catch(console.error);
  };

  const handleDelete = async (id) => {
    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this order?");
    if (confirmDelete) {
      await deleteOrder(id, role, email)
        .then(() => fetchOrders())
        .then(() => AlertService.success("Order deleted successfully"))
        .catch(console.error);
    }
  };

  const handleAddOrder = () => {
    if (!newOrder.date || !newOrder.particular || !newOrder.orderBy) {
      alert('Please fill all required fields.');
      return;
    }

    const orderByObj = orderByList.find(item => String(item.id) === String(newOrder.orderBy));
    const vendorObj = vendors.find(item => String(item.id) === String(newOrder.vendor));

    const payload = {
      ...newOrder,
      orderByName: orderByObj ? orderByObj.orderByName : '',
      vendorName: vendorObj ? vendorObj.vendorName : '',
      orderBy: undefined,
      vendor: undefined,
    };

    addOrder(role, email, payload)
      .then(() => {
        fetchOrders();
        setOpenAddDialog(false);
        setNewOrder({
          date: '',
          particular: '',
          orderBy: '',
          vendor: '',
          copies: '',
          amount: '',
          remark: '',
        });
        AlertService.success("Order added successfully");
      })
      .catch(console.error);
  };

  const handleEditClick = (order) => {
    setEditOrderData({ ...order });
    setOpenEditDialog(true);
  };

  const handleUpdateOrder = () => {
    if (!editOrderData.id) {
      alert('Invalid Order ID.');
      return;
    }

    const orderByObj = orderByList.find(item => String(item.id) === String(editOrderData.orderBy));
    const vendorObj = vendors.find(item => String(item.id) === String(editOrderData.vendor));

    const payload = {
      ...editOrderData,
      orderByName: orderByObj ? orderByObj.orderByName : '',
      vendorName: vendorObj ? vendorObj.vendorName : '',
      orderBy: undefined,
      vendor: undefined,
    };

    updateOrder(editOrderData.id, role, email, payload)
      .then(() => {
        fetchOrders();
        setOpenEditDialog(false);
      })
      .then(() => AlertService.success("Order updated successfully"))
      .catch(console.error);
  };

  const resolveOrderByName = (id) => {
    if (!id) return '';
    const found = orderByList.find((item) => String(item.id) === String(id));
    return found ? found.orderByName : id;
  };

  const resolveVendorName = (id) => {
    if (!id) return '';
    const found = vendors.find((item) => String(item.id) === String(id));
    return found ? found.vendorName : id;
  };

  const handleDownloadCSV = () => {
    const headers = [
      'Date',
      'Particular',
      'Order By',
      'Vendor',
      'Copies',
      'Amount',
      'Remark'
    ];

    const csvRows = filteredOrders.map(order => {
      return [
        order.date || '',
        order.particular || '',
        order.orderByName || resolveOrderByName(order.orderBy) || 'N/A',
        order.vendorName || resolveVendorName(order.vendor) || 'N/A',
        order.copies || '',
        order.amount || '',
        order.remark || ''
      ].map(field => `"${field.toString().replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = [
      headers.join(','),
      ...csvRows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `orders_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const getFilteredOrders = () => {
    return orders.filter(order => {
      if (orderByFilter) {
        const orderByName = order.orderByName || resolveOrderByName(order.orderBy);
        if (orderByName !== orderByFilter) return false;
      }

      if (vendorFilter) {
        const vendorName = order.vendorName || resolveVendorName(order.vendor);
        if (vendorName !== vendorFilter) return false;
      }

      if (dateFilter && order.date) {
        const orderDate = dayjs(order.date, 'YYYY-MM-DD', true);
        if (!orderDate.isValid()) return false;

        const today = dayjs();

        switch (dateFilter) {
          case "today":
            return orderDate.isSame(today, 'day');
          case "last7days":
            return orderDate.isAfter(today.subtract(7, 'day'));
          case "last30days":
            return orderDate.isAfter(today.subtract(30, 'day'));
          case "last365days":
            return orderDate.isAfter(today.subtract(365, 'day'));
          case "Custom":
            if (!customStartDate || !customEndDate) return false;
            const startDate = dayjs(customStartDate);
            const endDate = dayjs(customEndDate);
            return orderDate.isBetween(startDate, endDate, 'day', '[]');
          default:
            return true;
        }
      }
      return true;
    });
  };

  const filteredOrders = getFilteredOrders();

  const totalOrders = orders.length;
  const totalAmount = orders.reduce((sum, order) => sum + (order.amount || 0), 0);

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Particular',
      dataIndex: 'particular',
      key: 'particular',
      render: (text, record) => (
        <div
          style={{
            cursor: 'pointer',
            color: '#1976d2',
            fontWeight: '500'
          }}
          onClick={() => handleEditClick(record)}
        >
          {text}
        </div>
      )
    },
    {
      title: 'Order By',
      key: 'orderBy',
      render: (_, record) => record.orderByName || resolveOrderByName(record.orderBy) || 'N/A',
    },
    {
      title: 'Vendor',
      key: 'vendor',
      render: (_, record) => record.vendorName || resolveVendorName(record.vendor) || 'N/A',
    },
    {
      title: 'Copies',
      dataIndex: 'copies',
      key: 'copies',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Remark',
      dataIndex: 'remark',
      key: 'remark',
    },
    // {
    //   title: 'Actions',
    //   key: 'actions',
    //   render: (_, record) => (
    //     <>
    //       <IconButton color="primary" onClick={() => handleEditClick(record)}>
    //         <EditIcon />
    //       </IconButton>
    //       <IconButton color="error" onClick={() => handleDelete(record.id)}>
    //         <DeleteIcon />
    //       </IconButton>
    //     </>
    //   ),
    // },
  ];

  return (
    <Box>
      <LoadingOverlay loading={loading} />
      <Card>
        <CardContent>
          <Grid
            container
            spacing={2}
            alignItems="center"
            justifyContent="flex-start"
            sx={{ flexWrap: 'wrap' }}
          >
            <Grid item xs={12} sm="auto">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Order By</InputLabel>
                <Select
                  value={orderByFilter}
                  label="Order By"
                  onChange={(e) => setOrderByFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {orderByList.map((item) => (
                    <MenuItem key={item.id} value={item.orderByName}>
                      {item.orderByName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm="auto">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Vendor</InputLabel>
                <Select
                  value={vendorFilter}
                  label="Vendor"
                  onChange={(e) => setVendorFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {vendors.map((vendor) => (
                    <MenuItem key={vendor.id} value={vendor.vendorName}>
                      {vendor.vendorName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm="auto">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Date Filter</InputLabel>
                <Select
                  value={dateFilter}
                  label="Date Filter"
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="today">Today</MenuItem>
                  <MenuItem value="last7days">Last 7 Days</MenuItem>
                  <MenuItem value="last30days">Last 30 Days</MenuItem>
                  <MenuItem value="last365days">Last 365 Days</MenuItem>
                  <MenuItem value="Custom">Custom</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {dateFilter === 'Custom' && (
              <>
                <Grid item xs={12} sm="auto">
                  <TextField
                    className='textField-root'
                    type="date"
                    size="small"
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    sx={{ minWidth: 200 }}
                  />
                </Grid>
                <Grid item xs={12} sm="auto">
                  <TextField
                    className='textField-root'
                    type="date"
                    size="small"
                    label="End Date"
                    InputLabelProps={{ shrink: true }}
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    sx={{ minWidth: 200 }}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12} sm="auto">
              <Button
                variant="contained"
                onClick={() => setOpenAddDialog(true)}
              >
                ADD ORDER
              </Button>
            </Grid>

            <Grid item xs={12} sm="auto" display="flex" alignItems="center">
              <Button
                variant="contained"
                color="primary"
                onClick={handleDownloadCSV}
                sx={{ ml: 1, mr: 2 }}
              >
                DOWNLOAD CSV
              </Button>

              <Typography variant="subtitle1" fontWeight="bold">
                Total Orders : {totalOrders} &nbsp;&nbsp;
                Total Amount : ₹{totalAmount.toFixed(2)}
              </Typography>
            </Grid>
          </Grid>

          <Table
            className='table-root'
            columns={columns}
            dataSource={filteredOrders}
            rowKey="id"
            pagination={{
              pageSize: itemsPerPage,
              current: currentPage + 1,
              total: filteredOrders.length,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '75', '100', '500'],
            }}
            onChange={(pagination) => {
              setCurrentPage(pagination.current - 1);
              setItemsPerPage(pagination.pageSize);
            }}
            locale={{
              emptyText: 'No orders found.'
            }}
          />
        </CardContent>
      </Card>

      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Order</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Order By</InputLabel>
                <Select
                  value={newOrder.orderBy}
                  label="Order By"
                  onChange={(e) => setNewOrder({ ...newOrder, orderBy: e.target.value })}
                >
                  <MenuItem value=""><em>None</em></MenuItem>
                  {orderByList.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.orderByName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                className='textField-root'
                label="Date"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={newOrder.date}
                onChange={(e) => setNewOrder({ ...newOrder, date: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                className='textField-root'
                label="Particular"
                fullWidth
                size="small"
                value={newOrder.particular}
                onChange={(e) => setNewOrder({ ...newOrder, particular: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                className='textField-root'
                label="Copies"
                type="number"
                fullWidth
                size="small"
                value={newOrder.copies}
                onChange={(e) => setNewOrder({ ...newOrder, copies: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                className='textField-root'
                label="Amount"
                type="number"
                fullWidth
                size="small"
                value={newOrder.amount}
                onChange={(e) => setNewOrder({ ...newOrder, amount: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Vendor</InputLabel>
                <Select
                  value={newOrder.vendor}
                  label="Vendor"
                  onChange={(e) => setNewOrder({ ...newOrder, vendor: e.target.value })}
                >
                  <MenuItem value=""><em>None</em></MenuItem>
                  {vendors.map((vendor) => (
                    <MenuItem key={vendor.id} value={vendor.id}>
                      {vendor.vendorName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                className='textField-root'
                label="Remark"
                multiline
                rows={2}
                fullWidth
                size="small"
                value={newOrder.remark}
                onChange={(e) => setNewOrder({ ...newOrder, remark: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>CANCEL</Button>
          <Button variant="contained" onClick={handleAddOrder}>SUBMIT</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            Edit Order
            <Box>
              <IconButton
                color="error"
                onClick={() => handleDelete(editOrderData.id)}
                sx={{ position: 'absolute', right: 48, top: 8 }}
              >
                <DeleteIcon />
              </IconButton>
              <IconButton
                onClick={() => setOpenEditDialog(false)}
                sx={{ position: 'absolute', right: 8, top: 8 }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Order By</InputLabel>
                <Select
                  value={editOrderData.orderBy}
                  label="Order By"
                  onChange={(e) => setEditOrderData({ ...editOrderData, orderBy: e.target.value })}
                >
                  <MenuItem value=""><em>None</em></MenuItem>
                  {orderByList.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.orderByName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                className='textField-root'
                label="Date"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={editOrderData.date}
                onChange={(e) => setEditOrderData({ ...editOrderData, date: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                className='textField-root'
                label="Particular"
                fullWidth
                size="small"
                value={editOrderData.particular}
                onChange={(e) => setEditOrderData({ ...editOrderData, particular: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                className='textField-root'
                label="Copies"
                type="number"
                fullWidth
                size="small"
                value={editOrderData.copies}
                onChange={(e) => setEditOrderData({ ...editOrderData, copies: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                className='textField-root'
                label="Amount"
                type="number"
                fullWidth
                size="small"
                value={editOrderData.amount}
                onChange={(e) => setEditOrderData({ ...editOrderData, amount: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Vendor</InputLabel>
                <Select
                  value={editOrderData.vendor}
                  label="Vendor"
                  onChange={(e) => setEditOrderData({ ...editOrderData, vendor: e.target.value })}
                >
                  <MenuItem value=""><em>None</em></MenuItem>
                  {vendors.map((vendor) => (
                    <MenuItem key={vendor.id} value={vendor.id}>
                      {vendor.vendorName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                className='textField-root'
                label="Remark"
                multiline
                rows={2}
                fullWidth
                size="small"
                value={editOrderData.remark}
                onChange={(e) => setEditOrderData({ ...editOrderData, remark: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>CANCEL</Button>
          <Button variant="contained" onClick={handleUpdateOrder}>UPDATE</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}