import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../utils/api';
import { Users, ShoppingBag, AlertCircle, Sparkles, Clock, CheckCircle } from 'lucide-react';
import { fetchDashboardStats, fetchCompleteOrders } from './dashboardSlice';
import { fetchCustomers } from '../customers/customerSlice';

const DashboardView = () => {
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingCustomerDetail, setLoadingCustomerDetail] = useState(false);
  const [workers, setWorkers] = useState([]);
  const [assignForm, setAssignForm] = useState({ orderId: null, workerId: '', deliveryDate: '' });
  const dispatch = useDispatch();
  const { stats, completeNotDeliveredCount, loading, error } = useSelector((state) => state.dashboard);
  const { list: recentCustomers, loading: loadingCustomers } = useSelector((state) => state.customers);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchCompleteOrders());
    dispatch(fetchCustomers());
  }, [dispatch]);

  const openCustomer = async (c) => {
    setLoadingCustomerDetail(true);
    try {
      const custRes = await api.get(`/customers/${c._id}`);
      const ordersRes = await api.get(`/customers/${c._id}/orders`);
      setSelectedCustomer(custRes.data || custRes);
      setCustomerOrders(Array.isArray(ordersRes) ? ordersRes : ordersRes.data || []);
      // fetch workers for assign dropdown
      try {
        const w = await api.get('/workers');
        setWorkers(Array.isArray(w) ? w : w.data || []);
      } catch (e) {
        setWorkers([]);
      }
    } catch (err) {
      // ignore
    } finally {
      setLoadingCustomerDetail(false);
    }
  };

  const submitAssign = async () => {
    const { orderId, workerId, deliveryDate } = assignForm;
    if (!orderId || !workerId || !deliveryDate) return;
    try {
      const res = await api.put(`/orders/${orderId}/assign`, { workerId, deliveryDate });
      const updated = res.data || res;
      setCustomerOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      setAssignForm({ orderId: null, workerId: '', deliveryDate: '' });
    } catch (err) {
      // handle error (could show toast) — keep simple
      console.error('Assign failed', err.message || err);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="h-32 rounded-2xl border border-slate-200 bg-white p-6"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
        {error}
      </div>
    );
  }

  // Cards mapper optimizing layout elements
  const cards = [
    { label: 'Total Customers', value: stats?.totalCustomers ?? '—', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? '—', icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    { label: 'Complete (not delivered)', value: completeNotDeliveredCount ?? '—', icon: AlertCircle, color: 'text-rose-600 bg-rose-50 border-rose-100' },
    { label: 'Delivered Orders', value: stats?.deliveredOrders ?? '—', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">Workshop Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">High-level workshop metrics and delivery status.</p>
      </div>

      {/* Grid Allocation Blocks */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-500">{card.label}</span>
                <p className="text-3xl font-bold tracking-tight text-slate-900">{card.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Internal Management Indicators */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
            <Sparkles className="h-5 w-5 text-brand-500" />
            <h3 className="font-bold text-slate-900">Today's Deliveries</h3>
          </div>
          <p className="text-4xl font-extrabold text-brand-500">{stats?.todayDeliveries ?? '—'}</p>
          <p className="text-xs text-slate-400 mt-2">Orders scheduled for delivery today.</p>
        </div>

        {/* Unassigned Orders card removed per request */}
      </div>

      {/* Recent customers list */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <h3 className="font-bold text-slate-900">Recent Customers</h3>
        </div>
        {loadingCustomers ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : recentCustomers.length === 0 ? (
          <p className="text-sm text-slate-400">No customers yet.</p>
        ) : (
          <ul className="space-y-3">
            {recentCustomers.slice(0, 6).map((c) => (
              <li key={c._id} className="flex items-center justify-between cursor-pointer" onClick={() => openCustomer(c)}>
                <div>
                  <div className="font-medium text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-400">{c.phone} · {c.email || '—'}</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); openCustomer(c); }} className="text-sm text-brand-600 hover:underline">View</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Customer detail drawer/modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setSelectedCustomer(null); setCustomerOrders([]); }} />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold">{selectedCustomer.name}</h3>
                <div className="text-sm text-slate-500">{selectedCustomer.phone} · {selectedCustomer.email || '—'}</div>
              </div>
              <button onClick={() => { setSelectedCustomer(null); setCustomerOrders([]); }} className="text-slate-400">Close</button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-medium">Address</h4>
                <p className="text-sm text-slate-600">{selectedCustomer.address || '—'}</p>

                <h4 className="mt-3 font-medium">Measurements</h4>
                {selectedCustomer.measurements ? (
                  <div className="text-sm text-slate-600 space-y-2">
                    {Object.entries(selectedCustomer.measurements).map(([k, v]) => (
                      <div key={k}>
                        <div className="font-medium">{k}</div>
                        {v && typeof v === 'object' ? (
                          <ul className="ml-3 text-sm text-slate-600 space-y-1">
                            {Object.entries(v).map(([subK, subV]) => (
                              <li key={subK}>{subK}: {String(subV)}</li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-sm text-slate-600">{String(v)}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No measurements recorded.</p>
                )}
              </div>

              <div>
                <h4 className="font-medium">Orders</h4>
                {loadingCustomerDetail ? (
                  <p className="text-sm text-slate-400">Loading orders...</p>
                ) : customerOrders.length === 0 ? (
                  <p className="text-sm text-slate-400">No orders for this customer.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {customerOrders.map((o) => (
                      <li key={o._id} className="border rounded p-3 bg-white">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium">{o.billNo || o._id.slice(-6)}</div>
                            <div className="text-xs text-slate-500">{o.items?.length || 0} items · {o.totalAmount ? `₹${o.totalAmount}` : ''}</div>
                            <div className="mt-2 text-sm">
                              <span className="inline-block mr-2 text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">{o.status}</span>
                              <span className="inline-block text-xs text-slate-500">Delivery: {o.deliveryDate ? new Date(o.deliveryDate).toLocaleDateString() : '—'}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            {o.workerId ? (
                              <div className="text-sm text-slate-700">{o.workerId.name}</div>
                            ) : (
                              <div className="text-sm text-rose-600">Unassigned</div>
                            )}
                            <div className="mt-2">
                              {o.workerId ? (
                                <div className="text-xs text-slate-500">{o.workerId.phone || '—'}</div>
                              ) : (
                                <button
                                  onClick={() => setAssignForm({ orderId: o._id, workerId: '', deliveryDate: o.deliveryDate ? new Date(o.deliveryDate).toISOString().slice(0,10) : '' })}
                                  className="text-sm bg-brand-600 text-white px-3 py-1 rounded-md"
                                >
                                  Assign
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {assignForm.orderId === o._id && (
                          <div className="mt-3 flex items-center gap-2">
                            <select
                              value={assignForm.workerId}
                              onChange={(e) => setAssignForm((s) => ({ ...s, workerId: e.target.value }))}
                              className="border rounded px-2 py-1 text-sm"
                            >
                              <option value="">Select worker</option>
                              {workers.map((w) => (
                                <option key={w._id} value={w._id}>{w.name} {w.phone ? `(${w.phone})` : ''}</option>
                              ))}
                            </select>
                            <input
                              type="date"
                              value={assignForm.deliveryDate}
                              onChange={(e) => setAssignForm((s) => ({ ...s, deliveryDate: e.target.value }))}
                              className="border rounded px-2 py-1 text-sm"
                            />
                            <button onClick={submitAssign} className="bg-emerald-600 text-white px-3 py-1 rounded-md text-sm">Save</button>
                            <button onClick={() => setAssignForm({ orderId: null, workerId: '', deliveryDate: '' })} className="text-sm text-slate-500">Cancel</button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;