import { styled } from '@mui/material/styles';

const StatusBadge = styled('span')(({ status }) => {
  const statusLower = status?.toLowerCase();
  
  let color;
  switch (statusLower) {
    case 'cancelled': color = '#ff0000'; break;
    case 'processed': 
    case 'completed': 
      color = '#388e3c'; break;
    case 'pending': color = '#ff9800'; break;
    case 'shipped': 
    case 'dispatched': 
      color = '#1976d2'; break;
    case 'delivered': color = '#2e7d32'; break;
    default: color = '#757575';
  }
  
  return {
    color,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    padding: '4px 8px',
    borderRadius: '12px',
    backgroundColor: `${color}10`,
    display: 'inline-block',
    fontSize: '0.75rem'
  };
});

export default StatusBadge;