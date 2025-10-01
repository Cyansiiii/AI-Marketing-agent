import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Progress } from './components/ui/progress';
import { Separator } from './components/ui/separator';
import { Alert, AlertDescription } from './components/ui/alert';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Users, DollarSign, Target, AlertTriangle, BarChart3, PieChart as PieIcon } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Color palette - professional blues and teals (avoiding purple/pink)
const COLORS = {
  primary: '#0ea5e9',
  secondary: '#0891b2',
  accent: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b'
};

const CHART_COLORS = ['#0ea5e9', '#06b6d4', '#0891b2', '#10b981', '#f59e0b', '#ef4444'];

function App() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      
      const response = await axios.get(`${API}/dashboard/realtime`);
      setDashboardData(response.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value) => `${value}%`;
  const formatNumber = (value) => value.toLocaleString();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return COLORS.danger;
      case 'medium': return COLORS.warning;
      case 'low': return COLORS.muted;
      default: return COLORS.primary;
    }
  };

  const getMetricTrend = (value, threshold) => {
    if (value > threshold) return { icon: TrendingUp, color: COLORS.success, trend: 'up' };
    return { icon: TrendingDown, color: COLORS.danger, trend: 'down' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center" data-testid="loading-state">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="text-lg font-medium text-slate-600">Loading AI Marketing Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center" data-testid="error-state">
        <Card className="max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Error Loading Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600">{error}</p>
            <Button onClick={() => fetchDashboardData()} className="w-full" data-testid="retry-button">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { kpis, segments, campaigns, insights } = dashboardData;

  // Prepare chart data
  const segmentChartData = segments.map(seg => ({
    name: seg.segment_name,
    customers: seg.customer_count,
    revenue: seg.revenue_contribution,
    churnRisk: seg.churn_probability
  }));

  const campaignChartData = campaigns.map(camp => ({
    name: camp.campaign_name.split(' ')[0], // Shorten names
    roas: camp.roas,
    conversions: camp.conversions,
    spend: camp.spend / 1000 // Convert to thousands
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" data-testid="dashboard-container">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800">AI Marketing Dashboard</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {lastUpdated && (
                <p className="text-sm text-slate-500">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              )}
              <Button
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
                data-testid="refresh-button"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="retention-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Retention Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{formatPercentage(kpis.customer_retention_rate)}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="churn-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Churn Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{formatPercentage(kpis.churn_rate)}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-xl">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="revenue-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(kpis.total_revenue)}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="campaigns-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Active Campaigns</p>
                  <p className="text-2xl font-bold text-slate-900">{formatNumber(kpis.active_campaigns)}</p>
                </div>
                <div className="p-3 bg-cyan-100 rounded-xl">
                  <Target className="w-6 h-6 text-cyan-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="conversion-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Conversion Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{formatPercentage(kpis.conversion_rate)}</p>
                </div>
                <div className="p-3 bg-teal-100 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-teal-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="clv-kpi">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Customer LTV</p>
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(kpis.customer_lifetime_value)}</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-xl">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Section */}
        <div className="mb-8">
          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="ai-insights-section">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-xs font-bold">AI</span>
                </div>
                AI-Powered Insights
              </CardTitle>
              <CardDescription>Real-time analysis and recommendations powered by Gemini 2.5 Pro</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {insights.map((insight, index) => (
                <Alert key={insight.id} className="border-l-4 bg-white/50" style={{ borderLeftColor: getPriorityColor(insight.priority) }} data-testid={`ai-insight-${index}`}>
                  <AlertTriangle className="h-4 w-4" style={{ color: getPriorityColor(insight.priority) }} />
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <AlertDescription className="text-sm font-medium text-slate-700 mb-1">
                        {insight.insight_title}
                      </AlertDescription>
                      <AlertDescription className="text-slate-600">
                        {insight.insight_content}
                      </AlertDescription>
                    </div>
                    <Badge variant="outline" className="ml-4" style={{ color: getPriorityColor(insight.priority), borderColor: getPriorityColor(insight.priority) }}>
                      {insight.priority.toUpperCase()}
                    </Badge>
                  </div>
                </Alert>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Customer Segments Chart */}
          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="segments-chart">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800">Customer Segments</CardTitle>
              <CardDescription>Distribution and churn risk by segment</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={segmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="customers" fill={COLORS.primary} name="Customers" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="churnRisk" fill={COLORS.danger} name="Churn Risk %" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Campaign Performance Chart */}
          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="campaigns-chart">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800">Campaign Performance</CardTitle>
              <CardDescription>ROAS and conversions by campaign</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={campaignChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="roas" 
                    stackId="1" 
                    stroke={COLORS.secondary} 
                    fill={COLORS.secondary}
                    fillOpacity={0.6}
                    name="ROAS"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="conversions" 
                    stackId="2" 
                    stroke={COLORS.accent} 
                    fill={COLORS.accent}
                    fillOpacity={0.6}
                    name="Conversions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Distribution Pie Chart */}
        <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg" data-testid="revenue-distribution">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <PieIcon className="w-5 h-5" />
              Revenue Distribution by Segment
            </CardTitle>
            <CardDescription>Customer segment contribution to total revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={segmentChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  fill={COLORS.primary}
                  dataKey="revenue"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {segmentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default App;
