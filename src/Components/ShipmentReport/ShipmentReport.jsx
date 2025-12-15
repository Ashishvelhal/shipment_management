import { useState, useEffect } from 'react';
import html2pdf from 'html2pdf.js';
import {
  Box,
  IconButton,
  Button,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  useTheme,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoIcon from '@mui/icons-material/Info';
import { Table } from 'antd';

import LoadingOverlay from '../Common/LoadingOverlay';
import AlertService from '../Common/AlertService';
import '../Common/Design.css';
import StatusBadge from './StatusBadge';
import { states } from '../Common/Dropdown';

import {
  addForm,
  deleteForm,
  getAllForms,
  updateForm,
} from '../ShipmentService/ShipmentReport';

import { getBranchAddressByBranchCode } from '../ShipmentService/ShipmentReport';
import { getAllVendors } from '../ShipmentService/AddVendor';
import { getAllSentBy } from '../ShipmentService/AddSentBy';
import { getAllStatus } from '../ShipmentService/AddStatus';
import { getAllProducts } from '../ShipmentService/AddProduct';

import ReportFilters from './ReportFilters';
import ReportForm from './ReportForm';

const initialFormData = {
  customerName: '',
  customerMobile: '',
  customerEmail: '',
  customerAddress: '',
  state: '',
  district: '',
  taluka: '',
  city: '',
  pincode: '',
  productName: [],
  productQuantities: {},
  vendorName: '',
  sentBy: '',
  trackingNo: '',
  status: '',
  orderDate: '',
  dispatchDate: '',
  price: 0,
  shipmentItem: [],
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};

export default function ShipmentReport() {
  const theme = useTheme();

  const [open, setOpen] = useState(false);
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const [formData, setFormData] = useState(initialFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [viewData, setViewData] = useState(null);
  const [branchAddress, setBranchAddress] = useState(null);

  const [searchFilters, setSearchFilters] = useState({
    searchTerm: '',
    status: '',
    productName: '',
    vendorName: '',
    sentBy: '',
    orderDate: '',
    dispatchDate: '',
    timeFrame: '',
    startDate: '',
    endDate: '',
    filterBy: 'customerName',
  });

  const [districtOptions, setDistrictOptions] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [sentByOptions, setSentByOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);

  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";
  const branchCode = sessionStorage.getItem("branchCode") || "BCH338";
  const timeFrame = sessionStorage.getItem("ALL") || "ALL";

  const fetchBranchAddress = () => {
    getBranchAddressByBranchCode(branchCode)
      .then(res => {
        setBranchAddress(res.data);
      })
      .catch(err => {
        console.error("Error fetching branch address:", err);
      });
  };

  const fetchDropdownData = () => {
    return Promise.all([
      getAllVendors(role, email)
        .then(res => setVendorOptions(Array.isArray(res.data) ? res.data.filter(v => v?.vendorName) : []))
        .catch(console.error),
      getAllSentBy(role, email)
        .then(res => setSentByOptions(Array.isArray(res.data) ? res.data.filter(s => s?.sentBy) : []))
        .catch(console.error),
      getAllStatus(role, email)
        .then(res => setStatusOptions(Array.isArray(res.data) ? res.data.filter(s => s?.status) : []))
        .catch(console.error),
      getAllProducts(role, email)
        .then(res => {
          const products = Array.isArray(res.data) ? res.data.filter(p => p?.productName) : [];
          setProductOptions(products);
          return products;
        })
        .catch(console.error)
    ]);
  };

  const fetchForms = () => {
    const apiFilters = {
      ...(searchFilters.searchTerm && searchFilters.filterBy === 'customerName' && {
        customerName: searchFilters.searchTerm,
      }),
      ...(searchFilters.searchTerm && searchFilters.filterBy === 'customerMobile' && {
        customerMobile: searchFilters.searchTerm,
      }),
      ...(searchFilters.searchTerm && searchFilters.filterBy === 'customerEmail' && {
        customerEmail: searchFilters.searchTerm,
      }),
      ...(searchFilters.status && { status: searchFilters.status }),
      // REMOVE productName from backend filters
      ...(searchFilters.vendorName && { vendorName: searchFilters.vendorName }),
      ...(searchFilters.sentBy && { sentBy: searchFilters.sentBy }),
      ...(searchFilters.orderDate && { orderDate: searchFilters.orderDate }),
      ...(searchFilters.dispatchDate && { dispatchDate: searchFilters.dispatchDate }),
      ...(searchFilters.timeFrame && { timeFrame: searchFilters.timeFrame }),
    };

    setLoading(true);
    getAllForms(
      apiFilters,
      currentPage,
      itemsPerPage,
      branchCode,
      role,
      email,
      searchFilters.timeFrame || timeFrame,
      formatDate(searchFilters.startDate),
      formatDate(searchFilters.endDate)
    )
      .then((res) => {
        let results = res.data.content || [];

        // 🔍 Apply product name filter here
        if (searchFilters.productName) {
          results = results.filter((form) =>
            Array.isArray(form.product) &&
            form.product.includes(searchFilters.productName)
          );
        }

        setForms(results);
        setTotalItems(results.length);
      })
      .catch((err) => console.error("Error fetching forms:", err))
      .finally(() => setLoading(false));
  };

  const handleSearchChange = (e) => {
    const { name, value } = e.target;

    if (name === 'timeFrame') {
      setSearchFilters(prev => ({
        ...prev,
        timeFrame: value,
        ...(value !== 'custom' && { startDate: '', endDate: '' })
      }));
      return;
    }

    if (name === 'searchTerm') {
      let filterBy = 'customerName';
      if (/^\d+$/.test(value)) {
        filterBy = 'customerMobile';
      } else if (value.includes('@') || value.includes('.com')) {
        filterBy = 'customerEmail';
      }

      setSearchFilters(prev => ({
        ...prev,
        searchTerm: value,
        filterBy: filterBy
      }));
      return;
    }

    setSearchFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOpen = (record = null) => {
    if (record) {
      setIsEditing(true);
      setEditId(record.id);

      const state = record.state;
      const districtList = state && states[state] ? states[state] : [];
      setDistrictOptions(districtList);

      setFormData({
        ...record,
        productName: Array.isArray(record.product) ? record.product : [record.product],
        shipmentItem: record.shipmentItem || [], // ← Add this
      });

    } else {
      setIsEditing(false);
      setEditId(null);
      setFormData(initialFormData);
      setDistrictOptions([]);
    }

    setOpen(true);
    fetchDropdownData();
  };

  const handleClose = () => {
    setOpen(false);
    setIsEditing(false);
    setEditId(null);
    setFormData(initialFormData);
  };

  const handleView = (record) => {
    setViewData(record);
  };

  const handleCloseView = () => {
    setViewData(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProductChange = (event) => {
    const { target: { value } } = event;
    setFormData({
      ...formData,
      productName: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current - 1);
    setItemsPerPage(pagination.pageSize);
  };

  const handleSubmit = async () => {
    if (
      !formData.customerName ||
      !formData.customerMobile ||
      !formData.customerAddress ||
      !formData.state ||
      !formData.district ||
      !formData.city ||
      !formData.pincode ||
      !formData.productName.length ||
      !formData.vendorName ||
      !formData.sentBy ||
      !formData.status
    ) {
      AlertService.error('Please fill all required fields.');
      return;
    }

    setLoading(true);

    // Build shipmentItem
    const shipmentItem = formData.productName.map((productName) => {
      const product = productOptions.find(p => p.productName === productName);
      return {
        product: { id: product?.id },
        quantity: parseInt(formData.productQuantities?.[productName]) || 0,
      };
    });

    const payload = {
      ...formData,
      product: formData.productName, // keep for compatibility if needed
      shipmentItem,
    };

    // Remove unnecessary fields
    delete payload.productName;
    delete payload.productQuantities;

    try {
      if (isEditing && editId) {
        await updateForm(editId, role, email, payload);
        AlertService.success('Order updated successfully!');
      } else {
        await addForm(role, email, payload);
        AlertService.success('Order added successfully!');
      }

      handleClose();
      setCurrentPage(0);
      fetchForms();
    } catch (err) {
      AlertService.error(err?.response?.data?.message || "Failed to save order");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const handleDelete = async (id) => {
    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this order?");
    if (confirmDelete) {
      setLoading(true);
      await deleteForm(id, role, email)
        .then(() => {
          if (forms.length === 1 && currentPage > 0) {
            setCurrentPage(currentPage - 1);
          } else {
            fetchForms();
          }
        })
        .catch((err) => {
          AlertService.error(err?.response?.data?.message || "Failed to delete order");
          console.error(err);
        })
        .finally(() => setLoading(false));
    }
  };

  const handleDownloadCSV = () => {
    if (!forms || forms.length === 0) {
      AlertService.error("No data to download!");
      return;
    }

    const csvRows = [];
    const headers = Object.keys(forms[0]);
    csvRows.push(headers.join(','));

    forms.forEach(row => {
      const values = headers.map(header => {
        let val = row[header];
        if (header === 'orderDate' || header === 'dispatchDate') {
          return `"${formatDate(val) || ''}"`;
        }
        if (Array.isArray(val)) {
          return `"${val.join(';')}"`;
        }
        return `"${String(val ?? '')}"`;
      });
      csvRows.push(values.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'shipment_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('pdf-content');
    const opt = {
      margin: [0.2, 0.2], // top, left margins in inches — adjust as needed
      filename: `shipment_order_${viewData?.orderId || 'details'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 1.5, // lower scale = smaller output, default is 2; try 1.2–1.5
        useCORS: true,
      },
      jsPDF: {
        unit: 'in',
        format: [7, 9], // width x height in inches → smaller than 'letter'
        orientation: 'portrait',
      },
    };
    html2pdf().set(opt).from(element).save();
  };

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    {
      title: 'Order ID',
      key: 'orderId',
      render: (_, record) => (
        <span
          style={{ color: record.orderId ? '#1976d2' : 'red', cursor: 'pointer' }}
          onClick={() => handleOpen(record)}
        >
          {record.orderId || 'N/A'}
        </span>
      ),
    },
    { title: 'Customer', dataIndex: 'customerName', key: 'customerName' },
    { title: 'Mobile', dataIndex: 'customerMobile', key: 'customerMobile' },
    { title: 'Email', dataIndex: 'customerEmail', key: 'customerEmail' },
    { title: 'Vendor', dataIndex: 'vendorName', key: 'vendorName' },
    { title: 'Sent By', dataIndex: 'sentBy', key: 'sentBy' },
    { title: 'Tracking No', dataIndex: 'trackingNo', key: 'trackingNo' },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => <StatusBadge status={record.status}>{record.status}</StatusBadge>,
    },
    {
      title: 'Products',
      key: 'products',
      render: (_, record) => {
        const productNames = Array.isArray(record.product)
          ? record.product.join(', ')
          : 'N/A';
        return <span>{productNames}</span>;
      },
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => (
        <span style={{ textAlign: 'right', display: 'block' }}>
          {price ? `₹${price}` : 'N/A'}
        </span>
      ),
      align: 'right',
    },
    { title: 'Order Date', dataIndex: 'orderDate', key: 'orderDate' },
    { title: 'Dispatch Date', dataIndex: 'dispatchDate', key: 'dispatchDate' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <>
          <IconButton onClick={() => handleView(record)}>
            <InfoIcon color="primary" />
          </IconButton>
          <IconButton onClick={() => handleDelete(record.id)}>
            <DeleteIcon color="error" />
          </IconButton>
        </>
      ),
    },
  ];

  useEffect(() => {
    fetchDropdownData().then(fetchForms);
    fetchBranchAddress();
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, [searchFilters]);

  useEffect(() => {
    fetchForms();
  }, [currentPage, itemsPerPage, searchFilters]);

  useEffect(() => {
    if (formData.state && states[formData.state]) {
      setDistrictOptions(states[formData.state]);
    } else {
      setDistrictOptions([]);
    }
  }, [formData.state]);

  return (
    <Box p={2}>
      <LoadingOverlay loading={loading} />

      <ReportFilters
        searchFilters={searchFilters}
        handleSearchChange={handleSearchChange}
        statusOptions={statusOptions}
        productOptions={productOptions}
        vendorOptions={vendorOptions}
        sentByOptions={sentByOptions}
        filteredForms={forms}
        handleOpen={() => handleOpen()}
        handleDownloadCSV={handleDownloadCSV}
        loading={loading}
      />

      <Table
        className='table-root'
        columns={columns}
        dataSource={forms}
        rowKey="id"
        pagination={{
          pageSize: itemsPerPage,
          current: currentPage + 1,
          total: totalItems,
          showSizeChanger: true,
          pageSizeOptions: ['25', '50', '75', '100', '500'],
        }}
        onChange={handleTableChange}
        loading={loading}
        scroll={{ x: 'max-content' }}
      />

      <Dialog open={!!viewData} onClose={handleCloseView} maxWidth="sm" fullWidth>
        <DialogContent sx={{ maxHeight: '60vh', overflowY: 'auto' }}>
          <Box id="pdf-content" sx={{
            p: 3,
            border: '2px solid black',
            borderRadius: 2,
            // boxShadow: 2,
          }}>
            <Box mb={2} ml={'140px'} pl={'150px'}>
              <Typography variant="body2" fontWeight="bold">To :</Typography>
              <Typography variant="body2" fontWeight="bold">{viewData?.customerName ?? ''}</Typography>
              <Typography variant="body2">{viewData?.customerMobile ?? ''}</Typography>
              <Typography variant="body2">{viewData?.customerEmail ?? ''}</Typography>
              <Typography variant="body2">{viewData?.customerAddress ?? ''}</Typography>
              <Typography variant="body2">{viewData?.city ?? ''} {viewData?.pincode ?? ''}</Typography>
              <Typography variant="body2"></Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="body2" fontWeight="bold">From :</Typography>
              <Typography variant="body2">PJ SOFTTECH INSTITUTE</Typography>
              {branchAddress ? (
                <>
                  <Typography variant="body2">{branchAddress.branchName}</Typography>
                  <Typography variant="body2">{branchAddress.addressLine1}</Typography>
                  <Typography variant="body2">{branchAddress.addressLine2}</Typography>
                  <Typography variant="body2">
                    {branchAddress.city}, {branchAddress.state} {branchAddress.pincode}
                  </Typography>
                </>
              ) : (
                <Typography variant="body2">Loading branch address...</Typography>
              )}
              <Typography variant="body2" fontWeight="bold">Order ID: {viewData?.orderId ?? ''}</Typography>
              {/* <Typography variant="body2"><b>Tracking ID: {viewData?.trackingNo ?? ''}</b></Typography> */}
              <Typography variant="body2" fontWeight="bold">Total Price: ₹{viewData?.price ?? '0.00'}</Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleDownloadPDF} variant="contained" color="primary">
            Download PDF
          </Button>
          <Button onClick={handleCloseView}>CLOSE</Button>
        </DialogActions>
      </Dialog>

      <ReportForm
        open={open}
        isEditing={isEditing}
        handleClose={handleClose}
        formData={formData}
        handleChange={handleChange}
        handleProductChange={handleProductChange}
        handleSubmit={handleSubmit}
        districtOptions={districtOptions}
        vendorOptions={vendorOptions}
        sentByOptions={sentByOptions}
        statusOptions={statusOptions}
        productOptions={productOptions}
        loading={loading}
        setFormData={setFormData}
      />
    </Box>
  );
}
