import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Progress } from './components/ui/progress';
import { Separator } from './components/ui/separator';
import { Alert, AlertDescription } from './components/ui/alert';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Users, DollarSign, Target, AlertTriangle, BarChart3, PieChart as PieIcon, Sparkles, Brain, Zap, Eye, TrendingDown as ChurnIcon } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Professional color palette with sophisticated gradients
const COLORS = {
  primary: '#0f172a',
  secondary: '#1e293b', 
  accent: '#3b82f6',
  accentSecondary: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
  background: '#f8fafc',
  cardBg: 'rgba(255, 255, 255, 0.95)',
  gradientPrimary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  gradientSecondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  gradientTertiary: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  gradientSuccess: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
};

const CHART_COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    }
  }
};

const cardHoverVariants = {
  hover: {
    scale: 1.02,
    y: -8,
    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20
    }
  }
};

const pulseVariants = {
  pulse: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

function App() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [animationKey, setAnimationKey] = useState(0);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      
      const response = await axios.get(`${API}/dashboard/realtime`);
      setDashboardData(response.data);
      setLastUpdated(new Date());
      setError(null);
      
      // Trigger re-animation on refresh
      if (isRefresh) {
        setAnimationKey(prev => prev + 1);
      }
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
      default: return COLORS.accent;
    }
  };

  const KPICard = ({ title, value, icon: Icon, gradient, trend, delay = 0 }) => {
    return (
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        whileHover="hover"
        variants={cardHoverVariants}
        transition={{ delay }}
        className="relative overflow-hidden w-full"
      >
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl relative overflow-hidden group h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="p-5 relative z-10 h-full flex flex-col justify-between">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0 pr-3">
                <motion.p 
                  className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1 truncate"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: delay + 0.2 }}
                >
                  {title}
                </motion.p>
                <motion.div 
                  className="text-2xl md:text-3xl font-bold text-slate-900 leading-none"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: delay + 0.3, type: "spring", stiffness: 150 }}
                >
                  {value}
                </motion.div>
              </div>
              <motion.div 
                className="p-3 rounded-xl relative overflow-hidden flex-shrink-0"
                style={{ background: gradient }}
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.6 }}
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Icon className="w-5 h-5 text-white relative z-10" />
              </motion.div>
            </div>
            {trend && (
              <motion.div 
                className="flex items-center gap-1 mt-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.4 }}
              >
                <motion.div
                  animate={{ y: [-1, 1, -1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {trend.direction === 'up' ? 
                    <TrendingUp className="w-3 h-3 text-green-500" /> : 
                    <TrendingDown className="w-3 h-3 text-red-500" />
                  }
                </motion.div>
                <span className={`text-xs font-semibold ${
                  trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {trend.value}
                </span>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const AnimatedChart = ({ children, title, description, delay = 0 }) => {
    return (
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ 
          delay,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        whileHover={{ 
          scale: 1.02,
          transition: { type: "spring", stiffness: 300, damping: 20 }
        }}
      >
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-shadow duration-500 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.2 }}
            >
              <CardTitle className="text-xl font-bold text-slate-800">{title}</CardTitle>
              <CardDescription className="text-slate-600">{description}</CardDescription>
            </motion.div>
          </CardHeader>
          <CardContent className="relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.4, duration: 0.8 }}
            >
              {children}
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center" data-testid="loading-state">
        <motion.div 
          className="text-center space-y-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div 
            className="relative"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-20 h-20 border-4 border-blue-500/30 rounded-full" />
            <div className="absolute inset-0 w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2 justify-center">
              <Brain className="w-6 h-6" />
              AI Marketing Intelligence
            </h2>
            <p className="text-lg font-medium text-blue-200">Loading advanced analytics dashboard...</p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center" data-testid="error-state">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
        >
          <Card className="max-w-md w-full mx-4 bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                System Temporarily Unavailable
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">{error}</p>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button onClick={() => fetchDashboardData()} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" data-testid="retry-button">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry Connection
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const { kpis, segments, campaigns, insights } = dashboardData;

  // Enhanced chart data with animations
  const segmentChartData = segments.map(seg => ({
    name: seg.segment_name,
    customers: seg.customer_count,
    revenue: seg.revenue_contribution,
    churnRisk: seg.churn_probability
  }));

  const campaignChartData = campaigns.map(camp => ({
    name: camp.campaign_name.split(' ')[0],
    roas: camp.roas,
    conversions: camp.conversions,
    spend: camp.spend / 1000
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden" data-testid="dashboard-container">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Header */}
      <motion.header 
        className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-50"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <motion.div 
              className="flex items-center space-x-4"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="flex items-center space-x-4">
                <motion.div 
                  className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Brain className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <motion.h1 
                    className="text-3xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    AI Marketing Intelligence
                  </motion.h1>
                  <motion.p 
                    className="text-blue-200 text-sm font-medium"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    Advanced Analytics & Predictive Insights
                  </motion.p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-6"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              {lastUpdated && (
                <motion.div 
                  className="flex items-center space-x-2 text-blue-200"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Eye className="w-4 h-4" />
                  <p className="text-sm">
                    Live • {lastUpdated.toLocaleTimeString()}
                  </p>
                </motion.div>
              )}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={() => fetchDashboardData(true)}
                  disabled={refreshing}
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm transition-all duration-300"
                  data-testid="refresh-button"
                >
                  <motion.div
                    animate={refreshing ? { rotate: 360 } : {}}
                    transition={refreshing ? { duration: 1, repeat: Infinity, ease: "linear" } : {}}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                  </motion.div>
                  {refreshing ? 'Syncing...' : 'Refresh'}
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <AnimatePresence mode="wait" key={animationKey}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* KPI Cards Grid */}
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6"
              variants={containerVariants}
            >
              <KPICard
                title="Customer Retention"
                value={formatPercentage(kpis.customer_retention_rate)}
                icon={Users}
                gradient={COLORS.gradientSuccess}
                trend={{ direction: kpis.customer_retention_rate > 80 ? 'up' : 'down', value: '+2.3%' }}
                delay={0.1}
              />
              <KPICard
                title="Churn Risk"
                value={formatPercentage(kpis.churn_rate)}
                icon={ChurnIcon}
                gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
                trend={{ direction: kpis.churn_rate < 15 ? 'up' : 'down', value: '-0.8%' }}
                delay={0.2}
              />
              <KPICard
                title="Revenue Growth"
                value={formatCurrency(kpis.total_revenue)}
                icon={DollarSign}
                gradient={COLORS.gradientTertiary}
                trend={{ direction: 'up', value: '+12.5%' }}
                delay={0.3}
              />
              <KPICard
                title="Active Campaigns"
                value={formatNumber(kpis.active_campaigns)}
                icon={Target}
                gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                trend={{ direction: 'up', value: '+3 new' }}
                delay={0.4}
              />
              <KPICard
                title="Conversion Rate"
                value={formatPercentage(kpis.conversion_rate)}
                icon={TrendingUp}
                gradient="linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)"
                trend={{ direction: kpis.conversion_rate > 3 ? 'up' : 'down', value: '+0.7%' }}
                delay={0.5}
              />
              <KPICard
                title="Customer LTV"
                value={formatCurrency(kpis.customer_lifetime_value)}
                icon={Sparkles}
                gradient="linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
                trend={{ direction: 'up', value: '+15.2%' }}
                delay={0.6}
              />
            </motion.div>

            {/* AI Insights Section */}
            <motion.div variants={itemVariants}>
              <Card className="bg-gradient-to-br from-white/95 to-blue-50/90 backdrop-blur-sm border-0 shadow-2xl overflow-hidden relative group" data-testid="ai-insights-section">
                {/* Animated background elements */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <motion.div
                  className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                
                <CardHeader className="relative z-10">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                  >
                    <CardTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                      <motion.div 
                        className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
                        whileHover={{ 
                          rotate: [0, -10, 10, -10, 0],
                          scale: 1.1
                        }}
                        transition={{ duration: 0.8 }}
                      >
                        <Zap className="w-5 h-5 text-white" />
                      </motion.div>
                      AI-Powered Strategic Insights
                    </CardTitle>
                    <CardDescription className="text-slate-600 mt-2">
                      Real-time analysis and predictive recommendations powered by advanced machine learning
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="space-y-4 relative z-10">
                  <AnimatePresence>
                    {insights.map((insight, index) => (
                      <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, x: -50, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50, scale: 0.95 }}
                        transition={{ 
                          delay: 0.8 + (index * 0.1),
                          type: "spring",
                          stiffness: 100
                        }}
                        whileHover={{ 
                          scale: 1.02,
                          x: 5
                        }}
                      >
                        <Alert 
                          className="border-l-4 bg-white/70 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 group/alert" 
                          style={{ borderLeftColor: getPriorityColor(insight.priority) }}
                          data-testid={`ai-insight-${index}`}
                        >
                          <motion.div
                            animate={{ 
                              rotate: [0, 10, -10, 0],
                              scale: [1, 1.1, 1]
                            }}
                            transition={{ 
                              duration: 2,
                              repeat: Infinity,
                              repeatDelay: 5
                            }}
                          >
                            <AlertTriangle className="h-5 w-5" style={{ color: getPriorityColor(insight.priority) }} />
                          </motion.div>
                          <div className="flex items-start justify-between ml-2">
                            <div className="flex-1">
                              <AlertDescription className="text-sm font-semibold text-slate-800 mb-2">
                                {insight.insight_title}
                              </AlertDescription>
                              <AlertDescription className="text-slate-700 leading-relaxed">
                                {insight.insight_content}
                              </AlertDescription>
                            </div>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              className="ml-4"
                            >
                              <Badge 
                                variant="outline" 
                                className="font-medium px-3 py-1" 
                                style={{ 
                                  color: getPriorityColor(insight.priority), 
                                  borderColor: getPriorityColor(insight.priority),
                                  backgroundColor: `${getPriorityColor(insight.priority)}10`
                                }}
                              >
                                {insight.priority.toUpperCase()}
                              </Badge>
                            </motion.div>
                          </div>
                        </Alert>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>

            {/* Charts Grid */}
            <motion.div 
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              variants={containerVariants}
            >
              {/* Customer Segments Chart */}
              <AnimatedChart
                title="Customer Intelligence"
                description="Behavioral segmentation with churn probability analysis"
                delay={1.0}
              >
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={segmentChartData}>
                    <defs>
                      <linearGradient id="customerGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      </linearGradient>
                      <linearGradient id="churnGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                        backdropFilter: 'blur(10px)'
                      }}
                    />
                    <Legend />
                    <Bar 
                      dataKey="customers" 
                      fill="url(#customerGradient)" 
                      name="Customers" 
                      radius={[4, 4, 0, 0]}
                      animationDuration={1500}
                    />
                    <Bar 
                      dataKey="churnRisk" 
                      fill="url(#churnGradient)" 
                      name="Churn Risk %" 
                      radius={[4, 4, 0, 0]}
                      animationDuration={1500}
                      animationDelay={300}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </AnimatedChart>

              {/* Campaign Performance Chart */}
              <AnimatedChart
                title="Campaign Performance Matrix"
                description="ROI optimization and conversion analytics"
                delay={1.2}
              >
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={campaignChartData}>
                    <defs>
                      <linearGradient id="roasGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="conversionGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                        backdropFilter: 'blur(10px)'
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="roas" 
                      stackId="1" 
                      stroke="#06b6d4" 
                      fill="url(#roasGradient)"
                      name="ROAS"
                      animationDuration={1500}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="conversions" 
                      stackId="2" 
                      stroke="#8b5cf6" 
                      fill="url(#conversionGradient)"
                      name="Conversions"
                      animationDuration={1500}
                      animationDelay={400}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </AnimatedChart>
            </motion.div>

            {/* Revenue Distribution */}
            <AnimatedChart
              title="Revenue Intelligence Dashboard"
              description="Strategic revenue distribution analysis with predictive modeling"
              delay={1.4}
            >
              <ResponsiveContainer width="100%" height={450}>
                <PieChart>
                  <defs>
                    {segmentChartData.map((entry, index) => (
                      <linearGradient key={`gradient-${index}`} id={`pieGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity={0.8}/>
                        <stop offset="100%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity={0.6}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <Pie
                    data={segmentChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={140}
                    innerRadius={60}
                    paddingAngle={2}
                    dataKey="revenue"
                    animationDuration={2000}
                    label={({ name, value }) => `${name}: ${value}%`}
                    labelLine={false}
                  >
                    {segmentChartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={`url(#pieGradient-${index})`}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                      backdropFilter: 'blur(10px)'
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            </AnimatedChart>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
