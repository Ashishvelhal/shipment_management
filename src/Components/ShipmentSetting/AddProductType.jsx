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
  getAllType,
  addType,
  updateType,
  deleteType
} from '../ShipmentService/AddProductType';

export default function AddProductTypeComponent() {
  const [typeList, setTypeList] = useState([]);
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
    getAllType(role, email)
      .then(res => {
        console.log("Type Response:", res.data);
        setTypeList(res.data);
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
    setEditMode(true);
    setEditingId(item.id);
    setDialogText(item.typeName);
    setOpenDialog(true);
  };

  const handleSave = () => {
    if (!dialogText.trim()) return;

    const payload = { typeName: dialogText };

    if (editMode) {
      updateType(editingId, role, email, payload)
        .then(() => {
          loadData();
          AlertService.success("Type updated successfully");
          handleClose();
        })
        .catch(console.error);
    } else {
      addType(role, email, payload)
        .then(() => {
          loadData();
          AlertService.success("Type added successfully");
          handleClose();
        })
        .catch(console.error);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = await AlertService.confirm("Are you sure you want to delete this product?");
    if (confirmDelete){
      await deleteType(id, role, email)
      .then(() => loadData())
      .then(() => AlertService.success("Type deleted successfully"))
      .catch(console.error);
    }
  };

  const handleClose = () => {
    setOpenDialog(false);
    setEditMode(false);
    setEditingId(null);
    setDialogText('');
  };

  const filteredList = typeList.filter((item) =>
    item.typeName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    {
      title: 'S.No.',
      key: 'serial',
      render: (_, __, index) => currentPage * itemsPerPage + index + 1,
    },
    {
      title: 'Product Type',
      dataIndex: 'typeName',
      key: 'typeName',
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
          variant="outlined"
          size="small"
          placeholder="Search Type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ width: 200 }}
        />
        <Button
          variant="contained"
          onClick={handleAddClick}
        >
          ADD TYPE
        </Button>
        <Typography variant="body1">
          Total Types: {filteredList.length}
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

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? "Edit Type" : "Add Type"}</DialogTitle>
        <DialogContent>
          <TextField
            className='textField-root'
            autoFocus
            margin="dense"
            label="Type"
            type="text"
            fullWidth
            variant="outlined"
            value={dialogText}
            onChange={(e) => setDialogText(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSave}
          >
            {editMode ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}