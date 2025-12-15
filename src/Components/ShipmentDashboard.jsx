import { useEffect, useState } from 'react';
import LoadingOverlay from '../Components/Common/LoadingOverlay';
import {
  Box, Grid, Typography, Button, Card, CardContent, TextField, MenuItem,
} from '@mui/material';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsivePie } from '@nivo/pie';

import {
  getRevenueCount,
  getGraphByMonth,
  getGraphByYear,
  getCompareGraphByYears,
} from './ShipmentService/ShipmentDashboard';

import { getStatus } from './ShipmentService/ShipmentDashboard';

const months = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' },
];

const yearOptions = Array.from({ length: 11 }, (_, i) => 2020 + i); // 2020 to 2030
const colors = ['#FF6B6B', '#4FC3F7'];

// Status color map (all lowercase keys)
const statusColorMap = {
  processed: '#FFF9C4',
  packed: '#42A5F5',
  cancelled: '#42A5F5',
  pending: '#EF5350',
  shipped: '#FFF9C4',
  delivered: '#EF5350',
};

function transformDailyResponse(data, monthName, view) {
  if (!data || typeof data !== 'object') return [];
  const monthData = data[monthName.toUpperCase()];
  if (!monthData || typeof monthData !== 'object' || Object.keys(monthData).length === 0) return [];

  return Object.entries(monthData).map(([date, value]) => ({
    date,
    [view.toLowerCase()]: value ?? 0
  }));
}

function transformMonthlyResponse(data, year, view) {
  if (!data || typeof data !== 'object') return [];
  const yearData = data[year];
  if (!yearData || typeof yearData !== 'object' || Object.keys(yearData).length === 0) return [];

  return Object.entries(yearData).map(([month, value]) => ({
    month: month.toUpperCase(),  // force match
    [view.toLowerCase()]: value ?? 0
  }));
}

function transformComparisonData(data, view) {
  if (!Array.isArray(data)) return [];

  return data.map((item) => {
    const value = view === 'Revenue' ? item.revenue : item.count;

    // Set threshold based on view
    const threshold = view === 'Revenue' ? 5000 : 5;

    const isLarge = value >= threshold;

    return {
      id: `${item.year}`,
      label: `${item.year}`,
      value,
      color: getColor(view, isLarge)
    };
  });
}

function getColor(view, isLarge) {
  if (view === 'Revenue') {
    return isLarge ? '#d32f2f' : '#1976d2';
  } else {
    return isLarge ? '#1976d2' : '#d32f2f';
  }
}

const ShipmentDashboard = () => {
  const [summary, setSummary] = useState({});
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [comparisonData, setComparisonData] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [statusCounts, setStatusCounts] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(7);
  const [selectedYear, setSelectedYear] = useState(2025);
  const [yearForMonthly, setYearForMonthly] = useState(2025);
  const [year1, setYear1] = useState(2024);
  const [year2, setYear2] = useState(2025);

  const [dailyView, setDailyView] = useState('Count');
  const [monthlyView, setMonthlyView] = useState('Count');
  const [yearlyComparisonView, setYearlyComparisonView] = useState('Count');

  const role = sessionStorage.getItem("role") || "staff";
  const email = sessionStorage.getItem("email") || "staff@gmail.com";

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchSummary(),
      fetchDailyCounts('Count'),
      fetchMonthlyCounts('Count'),
      fetchYearlyComparison('Count'),
      fetchStatusOptions()
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (year1 && year2 && yearlyComparisonView) {
      fetchYearlyComparison(yearlyComparisonView);
    }
  }, [year1, year2, yearlyComparisonView]);

  const fetchStatusOptions = () => {
    getStatus(role, email)
      .then(res => {
        const statusCountsObj = res.data; // the object you showed

        // Convert to array of objects like [{status: 'Packed', count: 1}, ...]
        const formatted = Object.entries(statusCountsObj).map(([status, count]) => ({
          status,
          count
        }));

        setStatusCounts(formatted);
      })
      .catch(console.error);
  };

  const fetchSummary = () => {
    getRevenueCount('staff', 'staff@gmail.com', 'Revenue')
      .then(res => {
        setSummary(res.data);

        // Update status counts from summary data if available
        if (res.data?.StatusCounts) {
          const updatedCounts = statusOptions.map(statusObj => {
            const statusKey = statusObj.status.toLowerCase();
            return {
              status: statusObj.status,
              count: res.data.StatusCounts[statusKey] || 0
            };
          });
          setStatusCounts(updatedCounts);
        }
      })
      .catch(console.error);
  };

  const fetchDailyCounts = (view) => {
    getGraphByMonth('staff', 'staff@gmail.com', view, selectedMonth, selectedYear)
      .then(res => {
        const transformed = transformDailyResponse(
          res.data,
          months.find(m => m.value === selectedMonth)?.label || '',
          view
        );
        setDailyData(transformed);
      })
      .catch(console.error);
  };

  const fetchMonthlyCounts = (view) => {
    getGraphByYear('staff', 'staff@gmail.com', view, yearForMonthly)
      .then(res => {
        let raw = transformMonthlyResponse(res.data, yearForMonthly, view);

        // Ensure all 12 months exist in the graph
        const fullData = months.map(m => {
          const monthName = m.label.toUpperCase();
          const found = raw.find(r => r.month === monthName);
          return {
            month: monthName,
            [view.toLowerCase()]: found ? found[view.toLowerCase()] : 0
          };
        });

        setMonthlyData(fullData);
      })
      .catch(console.error);
  };


  const fetchYearlyComparison = (view) => {
    getCompareGraphByYears(role, email, view, year1, year2)
      .then(res => {
        let result = res.data;

        // If API returned object like { "2025": 10177.0, "2024": 5000.0 }
        if (result && typeof result === 'object' && !Array.isArray(result)) {
          const formatted = Object.entries(result).map(([year, value]) => ({
            year: Number(year),
            ...(view === 'Revenue' ? { revenue: value } : { count: value })
          }));
          setComparisonData(formatted);
        } else if (Array.isArray(result)) {
          setComparisonData(result);
        } else {
          setComparisonData([]);
        }
      })
      .catch(console.error);
  };

  return (
    <Box p={2}>
      <LoadingOverlay loading={loading} />

      {/* Status Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {statusCounts.map((item, index) => (
          <Grid item xs={12} sm={6} md={2} key={index}>
            <Card sx={{
              backgroundColor: statusColorMap[item.status.toLowerCase()] || '#e0e0e0',
              color: '',
              borderRadius: 2,
              boxShadow: 3,
              height: '100%'
            }}>
              <CardContent sx={{ textAlign: 'center', border: '1px solid black', borderRadius: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {item.status}
                </Typography>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  {item.count}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 6 }}>
        {[
          {
            title: 'Today',
            count: summary?.Count?.ctoday ?? 0,
            revenue: summary?.Revenue?.today ?? 0,
            color: '#42A5F5'
          },
          {
            title: 'Last 7 Days',
            count: summary?.Count?.clast7days ?? 0,
            revenue: summary?.Revenue?.last7Days ?? 0,
            color: '#EF5350'
          },
          {
            title: 'Last 30 Days',
            count: summary?.Count?.clast30Days ?? 0,
            revenue: summary?.Revenue?.last30Days ?? 0,
            color: '#FFF9C4'
          },
          {
            title: 'Last 365 Days',
            count: summary?.Count?.clast365Days ?? 0,
            revenue: summary?.Revenue?.last365Days ?? 0,
            color: '#42A5F5'
          },
          {
            title: 'Total',
            count: summary?.Count?.ctotal ?? 0,
            revenue: summary?.Revenue?.total ?? 0,
            color: '#EF5350'
          },
        ].map((item, index) => (
          <Grid item xs={12} sm={6} md={2.4} key={index}>
            <Card sx={{
              backgroundColor: item.color,
              color: '#000',
              borderRadius: 2,
              boxShadow: 3,
              border: '1px solid black'
            }}>
              <CardContent sx={{ textAlign: 'left' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {item.title}
                </Typography>
                <Typography variant="body1" sx={{ mt: 1 }}>
                  Count: {item.count}
                </Typography>
                <Typography variant="body1" sx={{ mt: 0.5 }}>
                  Revenue: ₹{item.revenue}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Daily */}
      <Grid item xs={12} md={6}>
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {dailyView === 'Revenue' ? 'Daily Revenue' : 'Daily Counts'}
              </Typography>
            </Grid>
            <Grid item>
              <TextField
                select
                label="Month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(Number(e.target.value))}
                size="small"
              >
                {months.map(m => (
                  <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item>
              <TextField
                select
                label="Year"
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
                size="small"
              >
                {yearOptions.map(year => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={() => {
                  setDailyView('Count');
                  fetchDailyCounts('Count');
                }}
                sx={{
                  backgroundColor: dailyView === 'Count' ? 'primary.main' : 'grey.300',
                  color: dailyView === 'Count' ? 'white' : 'black',
                  '&:hover': {
                    backgroundColor: dailyView === 'Count' ? 'primary.dark' : 'grey.400'
                  }
                }}
              >
                Count
              </Button>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={() => {
                  setDailyView('Revenue');
                  fetchDailyCounts('Revenue');
                }}
                sx={{
                  backgroundColor: dailyView === 'Revenue' ? 'error.main' : 'grey.300',
                  color: dailyView === 'Revenue' ? 'white' : 'black',
                  '&:hover': {
                    backgroundColor: dailyView === 'Revenue' ? 'error.dark' : 'grey.400'
                  }
                }}
              >
                Revenue
              </Button>
            </Grid>
          </Grid>
          <Box sx={{ height: 300 }}>
            {Array.isArray(dailyData) && dailyData.length > 0 ? (
              <ResponsiveBar
                data={dailyData}
                keys={[dailyView.toLowerCase()]}
                indexBy="date"
                margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
                padding={0.3}
                colors={dailyView === 'Revenue' ? '#d32f2f' : '#1976d2'}
                axisBottom={{
                  tickRotation: 0,
                  legend: 'Date',
                  legendPosition: 'middle',
                  legendOffset: 40,
                }}
                axisLeft={{
                  legend: '',
                  legendPosition: 'middle',
                  legendOffset: -40,
                }}
                enableLabel={false}
              />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                <Typography variant="subtitle1" color="text.secondary">No data available</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 6 }}>
        {/* Monthly */}
        <Grid item xs={12}>
          <Box sx={{ mb: 4 }}>
            <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Grid item>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {monthlyView === 'Revenue' ? 'Monthly Revenue' : 'Monthly Counts'}
                </Typography>
              </Grid>
              <Grid item>
                <TextField
                  select
                  label="Year"
                  value={yearForMonthly}
                  onChange={e => setYearForMonthly(Number(e.target.value))}
                  size="small"
                >
                  {yearOptions.map(year => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item>
                <Button
                  variant="contained"
                  onClick={() => {
                    setMonthlyView('Count');
                    fetchMonthlyCounts('Count');
                  }}
                  sx={{
                    backgroundColor: monthlyView === 'Count' ? 'primary.main' : 'grey.300',
                    color: monthlyView === 'Count' ? 'white' : 'black',
                    '&:hover': {
                      backgroundColor: monthlyView === 'Count' ? 'primary.dark' : 'grey.400'
                    }
                  }}
                >
                  Count
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="contained"
                  onClick={() => {
                    setMonthlyView('Revenue');
                    fetchMonthlyCounts('Revenue');
                  }}
                  sx={{
                    backgroundColor: monthlyView === 'Revenue' ? 'error.main' : 'grey.300',
                    color: monthlyView === 'Revenue' ? 'white' : 'black',
                    '&:hover': {
                      backgroundColor: monthlyView === 'Revenue' ? 'error.dark' : 'grey.400'
                    }
                  }}
                >
                  Revenue
                </Button>
              </Grid>
            </Grid>
            <Box sx={{ height: 300 }}>
              {Array.isArray(monthlyData) && monthlyData.length > 0 ? (
                <ResponsiveBar
                  data={monthlyData}
                  keys={[monthlyView.toLowerCase()]}
                  indexBy="month"
                  margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
                  padding={0.3}
                  colors={monthlyView === 'Revenue' ? '#d32f2f' : '#1976d2'}
                  axisBottom={{
                    tickRotation: 0,
                    legend: 'Month',
                    legendPosition: 'middle',
                    legendOffset: 40,
                  }}
                  axisLeft={{
                    legend: '',
                    legendPosition: 'middle',
                    legendOffset: -40,
                  }}
                  enableLabel={false}
                />
              ) : (
                <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                  <Typography variant="subtitle1" color="text.secondary">No data available</Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Grid>
      </Grid>

      {/* Yearly */}
      <Grid item xs={12} md={6}>
        <Box>
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Yearly Comparison ({yearlyComparisonView})
              </Typography>
            </Grid>
            <Grid item>
              <TextField
                select
                label="Year 1"
                value={year1}
                onChange={e => setYear1(Number(e.target.value))}
                size="small"
              >
                {yearOptions.map(year => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item>
              <TextField
                select
                label="Year 2"
                value={year2}
                onChange={e => setYear2(Number(e.target.value))}
                size="small"
              >
                {yearOptions.map(year => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={() => setYearlyComparisonView('Count')}
                sx={{
                  backgroundColor: yearlyComparisonView === 'Count' ? 'primary.main' : 'grey.300',
                  color: yearlyComparisonView === 'Count' ? 'white' : 'black',
                  '&:hover': {
                    backgroundColor: yearlyComparisonView === 'Count' ? 'primary.dark' : 'grey.400'
                  }
                }}
              >
                Count
              </Button>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={() => setYearlyComparisonView('Revenue')}
                sx={{
                  backgroundColor: yearlyComparisonView === 'Revenue' ? 'error.main' : 'grey.300',
                  color: yearlyComparisonView === 'Revenue' ? 'white' : 'black',
                  '&:hover': {
                    backgroundColor: yearlyComparisonView === 'Revenue' ? 'error.dark' : 'grey.400'
                  }
                }}
              >
                Revenue
              </Button>
            </Grid>
          </Grid>

          {/* Centered and properly sized Pie Chart */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: 300,
              width: '100%',
            }}
          >
            {transformComparisonData(comparisonData, yearlyComparisonView).length > 0 ? (
              <Box sx={{ width: '100%', height: 350 }}>
                <ResponsivePie
                  data={transformComparisonData(comparisonData, yearlyComparisonView)}
                  margin={{ top: 40, right: 40, bottom: 80, left: 40 }}
                  innerRadius={0.5}
                  padAngle={0.7}
                  cornerRadius={3}
                  colors={{ datum: 'data.color' }}
                  borderWidth={1}
                  borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
                  enableArcLabels={true}
                  arcLabelsTextColor="#333333"
                  enableArcLinkLabels={false}
                  legends={[
                    {
                      anchor: 'bottom',
                      direction: 'row',
                      translateY: 56,
                      itemWidth: 100,
                      itemHeight: 20,
                      symbolSize: 20,
                      symbolShape: 'square',
                    },
                  ]}
                />
              </Box>
            ) : (
              <Typography variant="subtitle1" color="text.secondary">
                No data available for yearly comparison.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>

    </Box>
  );
};

export default ShipmentDashboard;
