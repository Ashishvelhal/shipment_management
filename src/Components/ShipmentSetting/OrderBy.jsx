import { useEffect, useState } from 'react';
import AlertService from '../Common/AlertService';
import LoadingOverlay from '../Common/LoadingOverlay';
import { Table } from 'antd';
import {
  TextField, Button, IconButton, Box, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  getAllOrderBy,
  addOrderBy,
  updateOrderBy,
  deleteOrderBy
} from '../ShipmentService/OrderBy';

export default function OrderByComponent() {
  const [orderByList, setOrderByList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogText, setDialogText] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";

  const loadData = () => {
    getAllOrderBy(role, email)
      .then(res => {
        console.log("OrderBy Response:", res.data);
        setOrderByList(res.data);
      })
      .catch(console.error);
  };

  useEffect(() => {
    setLoading(true);
    loadData();
    setLoading(false);
  }, []);

  const handleAddClick = () => {
    setEditMode(false);
    setDialogText('');
    setOpenDialog(true);
  };

  const handleEditClick = (item) => {
    console.log("Editing item:", item);
    setEditMode(true);
    setEditingId(item.id);
    setDialogText(item.orderByName || '');
    setOpenDialog(true);
  };

  const handleSave = () => {
    if (!dialogText.trim()) return;

    const payload = { orderByName: dialogText };

    if (editMode) {
      console.log("Updating with:", editingId, payload);
      updateOrderBy(editingId, role, email, payload)
        .then(() => {
          loadData();
          AlertService.success("Order By updated successfully");
          handleClose();
        })
        .catch(console.error);
    } else {
      console.log("Adding with:", payload);
      addOrderBy(role, email, payload)
        .then(() => {
          loadData();
          AlertService.success("Order By added successfully");
          handleClose();
        })
        .catch(err => {
          console.error(err);
          AlertService.error("Failed to add Order By");
        });
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this Order By?");
    if (confirmDelete) {
      await deleteOrderBy(id, role, email)
      .then(() => loadData())
      .then(() => AlertService.success("Order By deleted successfully"))
      .catch(console.error);
    }
  };

  const handleClose = () => {
    setOpenDialog(false);
    setEditMode(false);
    setEditingId(null);
    setDialogText('');
  };

  const filteredList = orderByList.filter((item) =>
    item.orderByName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    {
      title: 'Order By',
      dataIndex: 'orderByName',
      key: 'orderByName',
    },
    // {
    //   title: 'Actions',
    //   key: 'actions',
    //   render: (_, record) => (
    //     <>
    //       <IconButton onClick={() => handleEditClick(record)}>
    //         <EditIcon color="primary" />
    //       </IconButton>
    //       <IconButton onClick={() => handleDelete(record.id)}>
    //         <DeleteIcon color="error" />
    //       </IconButton>
    //     </>
    //   ),
    // },
  ];

  return (
    <Box p={3}>
      <LoadingOverlay loading={loading} />
      
      <Box display="flex" alignItems="center" gap={2} mb={2} flexWrap="wrap">
        <TextField
          className='textField-root'
          required
          variant="outlined"
          size="small"
          placeholder="Search Order By..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ width: 200 }}
        />
        <Button variant="contained" onClick={handleAddClick}>
          ADD ORDER BY
        </Button>
        <Typography variant="body1">
          Total Order By: {filteredList.length}
        </Typography>
      </Box>

      <Table
        className="table-root"
        columns={columns}
        dataSource={filteredList}
        rowKey="id"
        pagination={{
          pageSize: itemsPerPage,
          current: currentPage + 1,
          total: filteredList.length,
          showSizeChanger: true,
          pageSizeOptions: ['25', '50', '75', '100', '500'],
          onShowSizeChange: (current, size) => {
            setItemsPerPage(size);
            setCurrentPage(0);
          },
          onChange: (page, pageSize) => {
            setCurrentPage(page - 1);
            setItemsPerPage(pageSize);
          }
        }}
      />

      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? "Edit Order By" : "Add Order By"}</DialogTitle>
        <DialogContent>
          <TextField
            className='textField-root'
            autoFocus
            margin="dense"
            label="Order By"
            type="text"
            fullWidth
            variant="outlined"
            value={dialogText}
            onChange={(e) => setDialogText(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {editMode ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}