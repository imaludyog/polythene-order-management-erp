import { useEffect, useState, useContext } from "react";
import api from "./services/api";
import { AuthContext } from "./AuthProvider";

export default function Orders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({});
  const [viewMode, setViewMode] = useState("cards");

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      calculateStats();
    }
  }, [orders, isAdmin]);

  async function fetchOrders() {
    try {
      setLoading(true);
      const res = await api.get('/orders');
      const payload = res.data.data || res.data;
      setOrders(Array.isArray(payload) ? payload : []);
    } catch (err) {
      console.error('Fetch orders error:', err);
      alert('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId, status) {
    try {
      await api.put(`/orders/${orderId}`, { status });
      fetchOrders();
    } catch (err) {
      console.error('Update status error:', err);
      alert('Failed to update order status');
    }
  }

  async function deleteOrder(orderId) {
    if (!confirm("Are you sure you want to delete this order? This action cannot be undone.")) {
      return;
    }
    
    try {
      await api.delete(`/orders/${orderId}`);
      fetchOrders();
      alert("Order deleted successfully");
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete order');
    }
  }

  const calculateStats = () => {
    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      in_production: orders.filter(o => o.status === 'in_production').length,
      completed: orders.filter(o => o.status === 'completed').length,
      totalRevenue: orders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0)
    };
    setStats(stats);
  };

  // Status configuration
  const statusConfig = {
    pending: { 
      label: "Pending", 
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      icon: "⏳"
    },
    processing: { 
      label: "Processing", 
      color: "bg-blue-100 text-blue-800 border-blue-200",
      icon: "⚙️"
    },
    in_production: { 
      label: "In Production", 
      color: "bg-purple-100 text-purple-800 border-purple-200",
      icon: "🏭"
    },
    completed: { 
      label: "Completed", 
      color: "bg-green-100 text-green-800 border-green-200",
      icon: "✅"
    },
    cancelled: { 
      label: "Cancelled", 
      color: "bg-red-100 text-red-800 border-red-200",
      icon: "❌"
    }
  };

  // Filter and search orders
  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === "all" || order.status === filterStatus;
    const matchesSearch = !searchTerm || 
                         order.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (isAdmin && order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         order.contact_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.city?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className={`min-h-screen py-8 ${isAdmin ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-50 to-blue-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-lg text-gray-600">Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  // =============================================
  // CUSTOMER LAYOUT - MODERN & SIMPLE
  // =============================================
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Customer Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">My Orders</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Track your polythene bag orders and stay updated on production progress
            </p>
          </div>

          {/* Simple Controls */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/50">
              <div className="flex flex-col sm:flex-row gap-4">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Orders</option>
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
                
                <button
                  onClick={fetchOrders}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium flex items-center justify-center space-x-2"
                >
                  <span>🔄</span>
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Customer Orders Grid */}
          {filteredOrders.length === 0 ? (
            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="text-8xl mb-6">📦</div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">No orders yet</h3>
                <p className="text-gray-600 text-lg mb-8">
                  Ready to create your first polythene bag order? 
                </p>
                <button
                  onClick={() => window.location.hash = '#calculator'}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl"
                >
                  Create Your First Order
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-6xl mx-auto grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredOrders.map(order => {
                const status = statusConfig[order.status] || statusConfig.pending;
                
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden group"
                  >
                    {/* Order Header */}
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                            {order.code}
                          </h3>
                          <p className="text-gray-500 text-sm mt-1">
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${status.color} border`}>
                          <span className="mr-2 text-base">{status.icon}</span>
                          {status.label}
                        </span>
                      </div>
                      
                      {/* ✅ ADDED: Delivery Info Preview */}
                      {(order.contact_name || order.city) && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                          <div className="flex items-start space-x-2 text-sm text-blue-800">
                            <span>🚚</span>
                            <div>
                              {order.contact_name && <div className="font-medium">{order.contact_name}</div>}
                              {order.city && order.state && (
                                <div className="text-blue-600">{order.city}, {order.state}</div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Order Details */}
                    <div className="p-6">
                      {/* Quick Specs */}
                      {order.specs && (
                        <div className="mb-4 p-4 bg-blue-50 rounded-xl">
                          <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                            <span className="mr-2">📐</span>
                            Order Details
                          </h4>
                          <div className="space-y-2 text-sm text-blue-800">
                            {order.specs.width_mm && order.specs.length_mm && (
                              <div>Size: <span className="font-semibold">{order.specs.width_mm}mm × {order.specs.length_mm}mm</span></div>
                            )}
                            {order.specs.thickness_um && (
                              <div>Thickness: <span className="font-semibold">{order.specs.thickness_um}µm</span></div>
                            )}
                            {order.specs.bag_quantity && (
                              <div>Quantity: <span className="font-semibold">{order.specs.bag_quantity} bags</span></div>
                            )}
                            {order.specs.total_weight_kg && (
                              <div>Total Weight: <span className="font-semibold">{order.specs.total_weight_kg} kg</span></div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Items Summary */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-600">Items</span>
                          <span className="font-semibold text-gray-900">{order.items?.length || 0} materials</span>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                          <span className="text-green-700">Total Amount</span>
                          <span className="text-xl font-bold text-green-700">{formatCurrency(order.total)}</span>
                        </div>
                      </div>

                      {/* View Details Button */}
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl hover:from-gray-900 hover:to-black transition-all duration-200 font-semibold flex items-center justify-center space-x-2"
                      >
                        <span>👁️</span>
                        <span>View Order Details</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Details Modal for Customer */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
                    <p className="text-blue-600 font-mono">{selectedOrder.code}</p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-400 hover:text-gray-600 text-2xl bg-white rounded-full p-1 hover:bg-gray-100"
                  >
                    ×
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Status Overview */}
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-sm text-gray-600 mb-2">Current Status</div>
                  <div className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-semibold ${statusConfig[selectedOrder.status]?.color} border`}>
                    <span className="mr-2 text-xl">{statusConfig[selectedOrder.status]?.icon}</span>
                    {statusConfig[selectedOrder.status]?.label}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Order placed on {formatDate(selectedOrder.created_at)}
                  </p>
                </div>

                {/* ✅ ADDED: Delivery Information Section */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                    <span className="mr-2">🚚</span>
                    Delivery Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-blue-700 font-medium">Contact Name</div>
                      <div className="text-blue-900">{selectedOrder.contact_name || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">Contact Number</div>
                      <div className="text-blue-900">{selectedOrder.contact_number || 'Not provided'}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-blue-700 font-medium">Delivery Address</div>
                      <div className="text-blue-900">{selectedOrder.delivery_address || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">City</div>
                      <div className="text-blue-900">{selectedOrder.city || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">State</div>
                      <div className="text-blue-900">{selectedOrder.state || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">Postal Code</div>
                      <div className="text-blue-900">{selectedOrder.postal_code || 'Not provided'}</div>
                    </div>
                    {selectedOrder.delivery_notes && (
                      <div className="md:col-span-2">
                        <div className="text-blue-700 font-medium">Delivery Notes</div>
                        <div className="text-blue-900 bg-blue-100 p-2 rounded-lg mt-1">
                          {selectedOrder.delivery_notes}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Specifications */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="mr-2">📦</span>
                      Order Specifications
                    </h3>
                    {selectedOrder.specs ? (
                      <div className="space-y-2 text-sm">
                        {Object.entries(selectedOrder.specs).map(([key, value]) => (
                          value && (
                            <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                              <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                              <span className="font-medium text-gray-900">{value}</span>
                            </div>
                          )
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">No specifications provided</p>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="mr-2">💰</span>
                      Order Summary
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="text-blue-700">Total Amount</span>
                        <span className="text-xl font-bold text-blue-700">{formatCurrency(selectedOrder.total)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                        <span className="text-green-700">Items Count</span>
                        <span className="font-semibold text-green-700">{selectedOrder.items?.length || 0} materials</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="mr-2">📋</span>
                    Order Items
                  </h3>
                  <div className="space-y-3">
                    {selectedOrder.items?.map(item => (
                      <div key={item.id} className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-gray-900">{item.material?.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">Quantity: {item.qty} kg</p>
                            {item.note && (
                              <p className="text-sm text-gray-500 mt-2 bg-gray-50 p-2 rounded-lg">
                                Note: {item.note}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-semibold text-green-600">{formatCurrency(item.line_total)}</div>
                            <div className="text-sm text-gray-500">${item.unit_price || '0.00'}/kg</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =============================================
  // ADMIN LAYOUT - PROFESSIONAL & DATA-RICH
  // =============================================
  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Header with Stats */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Orders Management</h1>
              <p className="mt-2 text-gray-600">Manage and track all customer orders</p>
            </div>
            
            {/* Quick Stats */}
            <div className="mt-4 lg:mt-0 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200 text-center shadow-sm">
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Orders</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 text-center shadow-sm">
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 text-center shadow-sm">
                <div className="text-2xl font-bold text-blue-600">{stats.processing}</div>
                <div className="text-sm text-gray-600">Processing</div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 text-center shadow-sm">
                <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalRevenue)}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Controls Bar */}
        <div className="mb-6 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search orders, customers, or delivery info..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-400">🔍</span>
                </div>
              </div>

              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-4">
              {/* View Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("cards")}
                  className={`px-3 py-1 rounded-md text-sm font-medium ${
                    viewMode === "cards" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1 rounded-md text-sm font-medium ${
                    viewMode === "table" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
                  }`}
                >
                  Table
                </button>
              </div>

              <button
                onClick={fetchOrders}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <span>🔄</span>
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Admin Orders Content */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center shadow-sm">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">
                {searchTerm || filterStatus !== "all" 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'No orders have been created yet.'
                }
              </p>
            </div>
          </div>
        ) : viewMode === "cards" ? (
          /* Admin Cards View */
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredOrders.map(order => {
              const status = statusConfig[order.status] || statusConfig.pending;
              
              return (
                <div key={order.id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{order.code}</h3>
                        <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </div>
                    
                    {order.customer && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">{order.customer.name}</span>
                        {order.customer.email && (
                          <span className="text-gray-500 ml-2">({order.customer.email})</span>
                        )}
                      </div>
                    )}
                    
                    {/* ✅ ADDED: Delivery Preview for Admin */}
                    {(order.contact_name || order.city) && (
                      <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                        <div className="text-gray-600">
                          {order.contact_name && <span>👤 {order.contact_name}</span>}
                          {order.city && <span className="ml-2">📍 {order.city}</span>}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    {/* Quick Specs */}
                    {order.specs && (
                      <div className="mb-3 text-sm text-gray-600 space-y-1">
                        {order.specs.bag_quantity && (
                          <div>Quantity: <span className="font-medium">{order.specs.bag_quantity} bags</span></div>
                        )}
                        {order.specs.total_weight_kg && (
                          <div>Weight: <span className="font-medium">{order.specs.total_weight_kg} kg</span></div>
                        )}
                      </div>
                    )}

                    {/* Items Summary */}
                    <div className="mb-4 text-sm">
                      <div className="text-gray-600">Items: <span className="font-medium">{order.items?.length || 0}</span></div>
                      <div className="text-gray-900 font-semibold text-lg">{formatCurrency(order.total)}</div>
                    </div>

                    {/* Admin Actions */}
                    <div className="flex flex-col space-y-2">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="px-3 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Object.entries(statusConfig).map(([key, config]) => (
                          <option key={key} value={key}>{config.label}</option>
                        ))}
                      </select>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="flex-1 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => deleteOrder(order.id)}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Admin Table View */
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivery</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.map(order => {
                  const status = statusConfig[order.status] || statusConfig.pending;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{order.code}</div>
                        <div className="text-sm text-gray-500">{formatDate(order.created_at)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{order.customer?.name || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{order.customer?.email || ''}</div>
                      </td>
                      {/* ✅ ADDED: Delivery Info Column */}
                      <td className="px-4 py-3">
                        <div className="text-sm text-gray-900">
                          {order.contact_name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.city || ''}{order.city && order.state ? `, ${order.state}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-gray-900">
                          {order.specs?.bag_quantity && `${order.specs.bag_quantity} bags`}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.items?.length} items
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                          >
                            View
                          </button>
                          <select
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            {Object.entries(statusConfig).map(([key, config]) => (
                              <option key={key} value={key}>{config.label}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => deleteOrder(order.id)}
                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Admin Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Order Details - {selectedOrder.code}</h2>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Order Information */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Order Information</h3>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-gray-600">Status:</span> <span className={`px-2 py-1 rounded-full text-xs ${statusConfig[selectedOrder.status]?.color}`}>{statusConfig[selectedOrder.status]?.label}</span></div>
                      <div><span className="text-gray-600">Customer:</span> {selectedOrder.customer?.name || 'N/A'}</div>
                      <div><span className="text-gray-600">Email:</span> {selectedOrder.customer?.email || 'N/A'}</div>
                      <div><span className="text-gray-600">Created:</span> {formatDate(selectedOrder.created_at)}</div>
                      <div><span className="text-gray-600">Total Amount:</span> <span className="font-semibold">{formatCurrency(selectedOrder.total)}</span></div>
                    </div>
                  </div>

                  {/* Specifications */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Specifications</h3>
                    {selectedOrder.specs ? (
                      <div className="text-sm space-y-2">
                        {Object.entries(selectedOrder.specs).map(([key, value]) => (
                          value && <div key={key}><span className="text-gray-600">{key.replace(/_/g, ' ')}:</span> <span className="font-medium">{value}</span></div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No specifications provided</p>
                    )}
                  </div>
                </div>

                {/* ✅ ADDED: Delivery Information for Admin */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-3">Delivery Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-blue-700 font-medium">Contact Name</div>
                      <div className="text-blue-900">{selectedOrder.contact_name || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">Contact Number</div>
                      <div className="text-blue-900">{selectedOrder.contact_number || 'Not provided'}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-blue-700 font-medium">Delivery Address</div>
                      <div className="text-blue-900">{selectedOrder.delivery_address || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">City</div>
                      <div className="text-blue-900">{selectedOrder.city || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">State</div>
                      <div className="text-blue-900">{selectedOrder.state || 'Not provided'}</div>
                    </div>
                    <div>
                      <div className="text-blue-700 font-medium">Postal Code</div>
                      <div className="text-blue-900">{selectedOrder.postal_code || 'Not provided'}</div>
                    </div>
                    {selectedOrder.delivery_notes && (
                      <div className="md:col-span-2">
                        <div className="text-blue-700 font-medium">Delivery Notes</div>
                        <div className="text-blue-900 bg-blue-100 p-2 rounded-lg mt-1">
                          {selectedOrder.delivery_notes}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
                  <div className="space-y-3">
                    {selectedOrder.items?.map(item => (
                      <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{item.material?.name}</h4>
                            <p className="text-sm text-gray-600">Code: {item.material?.code}</p>
                            {item.note && <p className="text-sm text-gray-500 mt-1">Note: {item.note}</p>}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{item.qty} kg</p>
                            <p className="text-sm text-gray-600">${item.unit_price || '0.00'}/kg</p>
                            <p className="font-semibold text-green-600">{formatCurrency(item.line_total)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Remarks */}
                {selectedOrder.remarks && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Remarks</h3>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{selectedOrder.remarks}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}