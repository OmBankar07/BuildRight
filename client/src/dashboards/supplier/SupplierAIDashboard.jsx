import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, AlertCircle, Zap, BarChart3, Eye, RefreshCw, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

/**
 * Real analytics computed from this supplier's actual products and order
 * history (see GET /api/supplier/ai-insights) — category price comparison,
 * sales-velocity stockout projection, revenue ranking. "AI" here means
 * deterministic, rule-based analysis (the same honesty framing as the AI
 * Cost Estimator elsewhere in the app), not a trained model — but every
 * number on this page is real, not a fixed demo dataset.
 */
export default function SupplierAIDashboard() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const loadInsights = useCallback(() => {
    setLoading(true);
    api.get('/supplier/ai-insights')
      .then(({ data }) => setInsights(data.data))
      .catch(() => toast.error('Could not load AI insights'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadInsights(); }, [loadInsights]);

  const getRecommendationColor = (rec) => {
    if (rec === 'INCREASE') return 'text-emerald-600 bg-emerald-50';
    if (rec === 'DECREASE') return 'text-blue-600 bg-blue-50';
    return 'text-navy-600 bg-navy-50';
  };

  const getStatusColor = (status) => {
    if (status === 'CRITICAL' || status === 'OUT_OF_STOCK') return 'bg-red-100 text-red-700 border border-red-300';
    if (status === 'WARNING') return 'bg-amber-100 text-amber-700 border border-amber-300';
    return 'bg-emerald-100 text-emerald-700 border border-emerald-300';
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-900">AI Supplier Assistant</h1>
          <p className="text-sm text-navy-500 mt-1">Analyzing your products and order history...</p>
        </div>
        <div className="bg-white rounded-xl2 shadow-card p-12 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-100 mb-4 animate-pulse">
            <Zap className="w-6 h-6 text-accent-500" />
          </div>
          <p className="text-navy-600 font-semibold">Crunching your real sales data...</p>
        </div>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-display font-bold text-navy-900">AI Supplier Assistant</h1>
        <div className="bg-white rounded-xl2 shadow-card p-12 text-center">
          <Sparkles className="w-10 h-10 text-navy-300 mx-auto mb-3" />
          <p className="font-display font-semibold text-navy-900">Add your first product to unlock insights</p>
          <p className="text-sm text-navy-400 mt-1">Pricing comparisons, stock alerts, and revenue ranking will appear here once you have listings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-900">AI Supplier Assistant</h1>
          <p className="text-sm text-navy-500 mt-1">Real insights from your {insights.marketInsights.productCount} product(s) and order history</p>
        </div>
        <button onClick={loadInsights} className="btn-secondary flex items-center gap-2 !shadow-none text-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-white rounded-xl2 shadow-card border border-emerald-200 p-5">
          <p className="text-xs text-emerald-600 font-semibold">Revenue (Last 8 Weeks)</p>
          <p className="text-3xl font-bold text-emerald-700 mt-2">₹{(insights.marketInsights.totalRevenue8wk / 1000).toFixed(1)}K</p>
          <p className="text-xs text-emerald-600 mt-2">From delivered &amp; in-progress orders</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl2 shadow-card border border-blue-200 p-5">
          <p className="text-xs text-blue-600 font-semibold">Best Category</p>
          <p className="text-2xl font-bold text-blue-700 mt-2">{insights.marketInsights.bestCategory}</p>
          <p className="text-xs text-blue-600 mt-2">Your highest-revenue category</p>
        </div>
        <div className="bg-gradient-to-br from-accent-50 to-white rounded-xl2 shadow-card border border-accent-200 p-5">
          <p className="text-xs text-accent-600 font-semibold">Products Tracked</p>
          <p className="text-2xl font-bold text-accent-700 mt-2">{insights.marketInsights.productCount}</p>
          <p className="text-xs text-accent-600 mt-2">Active &amp; out-of-stock listings</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-navy-200">
        {['overview', 'pricing', 'inventory', 'products'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === tab ? 'border-accent-500 text-accent-600' : 'border-transparent text-navy-600 hover:text-navy-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="bg-white rounded-xl2 shadow-card p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-blue-900 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Top Opportunity
            </p>
            <p className="text-sm text-blue-700 mt-2">{insights.marketInsights.topOpportunity}</p>
          </div>
          <div>
            <h3 className="font-semibold text-navy-900 mb-3">What&apos;s driving this</h3>
            <div className="space-y-2 text-sm text-navy-700">
              <p>✓ <strong>{insights.topProducts[0]?.name || 'No sales yet'}</strong> is your top earner over the last 8 weeks</p>
              <p>✓ {insights.inventoryAlerts.filter((a) => a.status === 'CRITICAL' || a.status === 'OUT_OF_STOCK').length} product(s) need restocking soon</p>
              <p>✓ {insights.priceOptimization.filter((p) => p.recommendation !== 'MAINTAIN').length} product(s) are priced notably off the category average</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pricing' && (
        <div className="bg-white rounded-xl2 shadow-card p-6">
          <h2 className="font-semibold text-navy-900 mb-1 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent-500" /> Price Positioning
          </h2>
          <p className="text-sm text-navy-600 mb-4">Compared against the average active price for each category, platform-wide.</p>
          <div className="space-y-3">
            {insights.priceOptimization.map((product) => (
              <div key={product.id} className="border border-navy-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-navy-900">{product.name}</p>
                    <p className="text-xs text-navy-500">{product.category}</p>
                  </div>
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${getRecommendationColor(product.recommendation)}`}>
                    {product.recommendation}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-navy-500 mb-1">Your Price</p>
                    <p className="text-lg font-bold text-navy-900">₹{product.currentPrice.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-navy-500 mb-1">Category Average</p>
                    <p className="text-lg font-bold text-navy-500">₹{product.categoryAvgPrice.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-navy-500 mb-1">vs Category</p>
                    <p className={`text-lg font-bold ${product.percentageVsCategory > 0 ? 'text-blue-600' : 'text-emerald-600'}`}>
                      {product.percentageVsCategory > 0 ? '+' : ''}{product.percentageVsCategory}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="bg-white rounded-xl2 shadow-card p-6">
          <h2 className="font-semibold text-navy-900 mb-1 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" /> Inventory Health
          </h2>
          <p className="text-sm text-navy-600 mb-4">Stockout timing projected from your real sales velocity over the last 8 weeks.</p>
          <div className="space-y-3">
            {insights.inventoryAlerts.map((product) => (
              <div key={product.id} className="border border-navy-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-navy-900">{product.name}</p>
                    <p className="text-xs text-navy-500">Avg weekly sales: {product.avgWeeklySale} {product.unit}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(product.status)}`}>
                    {product.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-navy-500 mb-1">Current Stock</p>
                    <p className="text-lg font-bold text-navy-900">{product.currentStock}</p>
                  </div>
                  <div>
                    <p className="text-xs text-navy-500 mb-1">Weeks Until Stockout</p>
                    <p className={`text-lg font-bold ${product.status === 'CRITICAL' || product.status === 'OUT_OF_STOCK' ? 'text-red-600' : product.status === 'WARNING' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {product.weeksUntilStockout === null ? 'No sales yet' : `${product.weeksUntilStockout} weeks`}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-navy-500 mb-1">Suggested Reorder</p>
                    <p className="text-lg font-bold text-blue-600">{product.suggestedReorder ?? '—'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-xl2 shadow-card p-6">
          <h2 className="font-semibold text-navy-900 mb-1 flex items-center gap-2">
            <Eye className="w-5 h-5 text-accent-500" /> Top Products by Revenue
          </h2>
          <p className="text-sm text-navy-600 mb-4">Based on the last 8 weeks of actual orders.</p>
          {insights.topProducts.every((p) => p.revenue === 0) ? (
            <p className="text-sm text-navy-400 text-center py-8">No sales in the last 8 weeks yet.</p>
          ) : (
            <div className="space-y-3">
              {insights.topProducts.map((product, idx) => (
                <div key={product.id} className="border border-navy-100 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center font-bold text-accent-600">#{idx + 1}</div>
                    <div>
                      <p className="font-semibold text-navy-900">{product.name}</p>
                      <p className="text-xs text-navy-500">{product.category}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-navy-500 mb-1">Revenue (8 weeks)</p>
                      <p className="text-lg font-bold text-emerald-600">₹{product.revenue.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-navy-500 mb-1">Units Sold</p>
                      <p className="text-lg font-bold text-navy-900 flex items-center gap-1"><TrendingUp className="w-4 h-4 text-navy-400" /> {product.unitsSold}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
