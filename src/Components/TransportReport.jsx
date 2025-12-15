import { useState, useEffect } from 'react';
import AlertService from '../Components/Common/AlertService';
import LoadingOverlay from '../Components/Common/LoadingOverlay';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  MenuItem,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid
} from '@mui/material';
import { Table } from 'antd';
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  FileDownload as FileDownloadIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { saveAs } from 'file-saver';
import dayjs from 'dayjs';
import { getAllInfo, addInfo, updateInfo, deleteInfo } from './ShipmentService/TransportReport';
import { getAllOrderBy } from './ShipmentService/OrderBy';
import { getAllSentBy } from './ShipmentService/AddSentBy';

export default function TransportReport() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentOrder, setCurrentOrder] = useState({
    particular: '',
    date: '',
    chargeAmt: '',
    orderBy: [],
    sentBy: [],
    remark: ''
  });
  const [isEdit, setIsEdit] = useState(false);

  const [orderByFilter, setOrderByFilter] = useState('');
  const [sentByFilter, setSentByFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const [orderByOptions, setOrderByOptions] = useState([]);
  const [sentByOptions, setSentByOptions] = useState([]);

  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [orderByRes, sentByRes] = await Promise.all([
        getAllOrderBy(role, email),
        getAllSentBy(role, email)
      ]);
      setOrderByOptions(orderByRes.data || []);
      setSentByOptions(sentByRes.data || []);
      fetchOrders();
    } catch (err) {
      console.error("Failed to fetch dropdown data", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    let filtered = [...orders];
    if (orderByFilter) {
      filtered = filtered.filter(order =>
        order.orderBy?.some(o => o.id === orderByFilter)
      );
    }
    if (sentByFilter) {
      filtered = filtered.filter(order =>
        order.sentBy?.some(s => s.id === sentByFilter)
      );
    }
    if (dateFilter) {
      if (dateFilter === 'today') {
        const today = dayjs().format('YYYY-MM-DD');
        filtered = filtered.filter(order => order.date === today);
      } else if (dateFilter === 'last7days') {
        const from = dayjs().subtract(6, 'day').startOf('day');
        const to = dayjs().endOf('day');
        filtered = filtered.filter(order =>
          dayjs(order.date).isBetween(from, to, null, '[]')
        );
      } else if (dateFilter === 'last30days') {
        const from = dayjs().subtract(29, 'day').startOf('day');
        const to = dayjs().endOf('day');
        filtered = filtered.filter(order =>
          dayjs(order.date).isBetween(from, to, null, '[]')
        );
      } else if (dateFilter === 'last365days') {
        const from = dayjs().subtract(364, 'day').startOf('day');
        const to = dayjs().endOf('day');
        filtered = filtered.filter(order =>
          dayjs(order.date).isBetween(from, to, null, '[]')
        );
      } else if (dateFilter === 'Custom' && customStartDate && customEndDate) {
        const from = dayjs(customStartDate).startOf('day');
        const to = dayjs(customEndDate).endOf('day');
        filtered = filtered.filter(order =>
          dayjs(order.date).isBetween(from, to, null, '[]')
        );
      }
    }
    setFilteredOrders(filtered);
  }, [orders, orderByFilter, sentByFilter, dateFilter, customStartDate, customEndDate]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getAllInfo(
        {},
        0,
        10000,
        role,
        email,
        "all",
        null,
        null
      );
      setOrders(response.data.content || []);
    } catch (error) {
      console.error("Error fetching transport reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentOrder(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const orderByMapped = orderByOptions
        .filter(o => currentOrder.orderBy.includes(o.id))
        .map(o => ({ id: o.id, orderByName: o.orderByName }));

      const sentByMapped = sentByOptions
        .filter(s => currentOrder.sentBy.includes(s.id))
        .map(s => ({ id: s.id, sentBy: s.sentBy }));

      const payload = {
        ...currentOrder,
        orderBy: orderByMapped,
        sentBy: sentByMapped,
      };

      if (isEdit) {
        await updateInfo(currentOrder.id, role, email, payload);
      } else {
        await addInfo(role, email, payload);
      }

      fetchOrders();
      handleCloseDialog();
      AlertService.success(isEdit ? "Transport report updated successfully" : "Transport report added successfully");
    } catch (error) {
      console.error('Error saving transport report:', error);
    }
  };

  const handleEdit = (order) => {
    setCurrentOrder({
      ...order,
      id: order.id,
      orderBy: order.orderBy?.map(i => i.id) || [],
      sentBy: order.sentBy?.map(i => i.id) || [],
    });
    setIsEdit(true);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    const wasEditDialogOpen = isEdit;
    if (wasEditDialogOpen) {
      setOpenDialog(false); // Close edit dialog temporarily
    }

    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this order?");

    if (confirmDelete) {
      try {
        await deleteInfo(id, role, email);
        fetchOrders();
        AlertService.success("Order deleted successfully");
      } catch (error) {
        console.error('Error deleting transport report:', error);
        if (wasEditDialogOpen) setOpenDialog(true); // Reopen if error
      }
    } else if (wasEditDialogOpen) {
      setOpenDialog(true); // Reopen if cancelled
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setIsEdit(false);
    setCurrentOrder({
      particular: '',
      date: '',
      chargeAmt: '',
      orderBy: [],
      sentBy: [],
      remark: ''
    });
  };

  const handleDownloadCSV = () => {
    const headers = ['Date', 'Particular', 'Order By', 'Sent By', 'Amount', 'Remark'];
    const csvRows = orders.map(order => {
      const orderByName = order.orderBy?.map(i => i.orderByName).join(', ') || '';
      const sentBy = order.sentBy?.map(i => i.sentBy).join(', ') || '';
      return [
        order.date || '',
        order.particular || '',
        orderByName,
        sentBy,
        order.chargeAmt || '',
        order.remark || ''
      ].map(field => `"${field?.toString().replace(/"/g, '""')}"`).join(',');
    });
    const blob = new Blob([[headers.join(','), ...csvRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `transport_reports_${dayjs().format('YYYY-MM-DD')}.csv`);
  };

  const totalAmount = orders.reduce((sum, order) => sum + (parseFloat(order.chargeAmt) || 0), 0);

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    { title: 'Date', dataIndex: 'date', key: 'date' },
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
          onClick={() => handleEdit(record)}
        >
          {text}
        </div>
      )
    },
    {
      title: 'Order By',
      key: 'orderBy',
      render: (_, record) => record.orderBy?.map((i, idx) => <div key={idx}>{i.orderByName}</div>)
    },
    {
      title: 'Sent By',
      key: 'sentBy',
      render: (_, record) => record.sentBy?.map((i, idx) => <div key={idx}>{i.sentBy}</div>)
    },
    {
      title: 'Amount',
      key: 'amount',
      render: (_, record) => `${record.chargeAmt}`
    },
    { title: 'Remark', dataIndex: 'remark', key: 'remark' },
    // {
    //   title: 'Actions',
    //   key: 'actions',
    //   render: (_, record) => (
    //     <>
    //       <IconButton color="primary" onClick={() => handleEdit(record)}><EditIcon /></IconButton>
    //       <IconButton color="error" onClick={() => handleDelete(record.id)}><DeleteIcon /></IconButton>
    //     </>
    //   )
    // }
  ];

  return (
    <Box>
      <LoadingOverlay loading={loading} />
      <Card>
        <CardContent>
          <Grid container spacing={2} alignItems="center" sx={{ flexWrap: 'wrap' }}>
            <Grid item xs={12} sm="auto">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Order By</InputLabel>
                <Select value={orderByFilter} label="Order By" onChange={e => setOrderByFilter(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {orderByOptions.map((o, i) => (
                    <MenuItem key={i} value={o.id}>{o.orderByName}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm="auto">
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Sent By</InputLabel>
                <Select value={sentByFilter} label="Sent By" onChange={e => setSentByFilter(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {sentByOptions.map((s, i) => (
                    <MenuItem key={i} value={s.id}>{s.sentBy}</MenuItem>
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
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
                ADD ORDER
              </Button>
            </Grid>
            <Grid item xs={12} sm="auto" display="flex" alignItems="center">
              <Button variant="contained" color="primary" startIcon={<FileDownloadIcon />} onClick={handleDownloadCSV} sx={{ ml: 1, mr: 2 }}>
                DOWNLOAD CSV
              </Button>
              <Typography variant="subtitle1" fontWeight="bold">
                Total Orders: {orders.length} &nbsp;&nbsp; Total Amount: ${totalAmount.toFixed(2)}
              </Typography>
            </Grid>
          </Grid>

          <Table
            className='table-root'
            columns={columns}
            dataSource={filteredOrders}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: itemsPerPage,
              current: currentPage + 1,
              total: filteredOrders.length,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '75', '100', '500'],
              onChange: (page, pageSize) => {
                setCurrentPage(page - 1);
                setItemsPerPage(pageSize);
              }
            }}
            locale={{ emptyText: 'No transport reports found.' }}
          />
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            {isEdit ? 'Edit Transport Report' : 'Add New Transport Report'}
            <Box>
              {isEdit && (
                <IconButton
                  color="error"
                  onClick={() => handleDelete(currentOrder.id)}
                  sx={{ position: 'absolute', right: 48, top: 8 }}
                >
                  <DeleteIcon />
                </IconButton>
              )}
              <IconButton
                onClick={handleCloseDialog}
                sx={{ position: 'absolute', right: 8, top: 8 }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField className='textField-root' label="Particular" name="particular" fullWidth value={currentOrder.particular}
                onChange={handleInputChange} required />
            </Grid>
            <Grid item xs={6}>
              <TextField className='textField-root' label="Date" type="date" name="date" fullWidth InputLabelProps={{ shrink: true }}
                value={currentOrder.date} onChange={handleInputChange} required />
            </Grid>
            <Grid item xs={6}>
              <TextField className='textField-root' label="Amount" type="number" name="chargeAmt" fullWidth value={currentOrder.chargeAmt}
                onChange={handleInputChange} required />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Order By</InputLabel>
                <Select multiple value={currentOrder.orderBy}
                  onChange={(e) => setCurrentOrder({ ...currentOrder, orderBy: e.target.value })} label="Order By">
                  {orderByOptions.map((o, i) => (
                    <MenuItem key={i} value={o.id || o}>{o.orderByName || o}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Sent By</InputLabel>
                <Select multiple value={currentOrder.sentBy}
                  onChange={(e) => setCurrentOrder({ ...currentOrder, sentBy: e.target.value })} label="Sent By">
                  {sentByOptions.map((s, i) => (
                    <MenuItem key={i} value={s.id || s}>{s.sentBy || s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField className='textField-root' label="Remark" name="remark" fullWidth multiline rows={2}
                value={currentOrder.remark} onChange={handleInputChange} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>CANCEL</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? 'UPDATE' : 'SUBMIT'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}




