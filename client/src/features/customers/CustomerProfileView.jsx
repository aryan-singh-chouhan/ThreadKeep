import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import { createOrder, assignOrderWorker, updateOrderStatus } from '../orders/orderSlice';
import { fetchWorkers } from '../workers/workerSlice';
import { updateCustomer } from './customerSlice';
import { ArrowLeft, CalendarDays, ClipboardList, Edit3, Loader2, MapPin, Phone, Mail, Plus, Users, Clock3, BadgeCheck, X, Ruler } from 'lucide-react';

const emptyMeasurements = () => ({
  SHIRT: { chest: '', waist: '', stomach: '', hips: '', shoulder: '', sleeveLength: '', neck: '', shirtLength: '', armhole: '' },
  TROUSER: { trouserWaist: '', trouserHips: '', thigh: '', knee: '', mori: '', inseam: '', leg: '', trouserLength: '' },
});

const createOrderForm = () => ({
  items: [{ type: 'shirt', qty: 1, fabricDetails: '', notes: '', price: 0 }],
  advancePaid: 0,
  remarks: '',
  deliveryDate: '',
});

const statusFlow = ['received', 'cutting', 'assigned', 'stitching', 'complete', 'delivered'];

const CustomerProfileView = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { list: workers } = useSelector((state) => state.workers);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const [basicForm, setBasicForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    measurements: emptyMeasurements(),
  });

  const [orderForm, setOrderForm] = useState(createOrderForm());
  const [assignForm, setAssignForm] = useState({ workerId: '', deliveryDate: '', workerSubmitDate: '' });

  useEffect(() => {
    let isMounted = true;

    const loadCustomer = async () => {
      try {
        setLoading(true);
        setError('');

        const [customerResponse, ordersResponse] = await Promise.all([
          api.get(`/customers/${customerId}`),
          api.get(`/customers/${customerId}/orders`),
        ]);

        if (!isMounted) return;

        setCustomer(customerResponse.data);
        setOrders(ordersResponse.data || []);
        setBasicForm({
          name: customerResponse.data.name || '',
          phone: customerResponse.data.phone || '',
          email: customerResponse.data.email || '',
          address: customerResponse.data.address || '',
          measurements: {
            SHIRT: { ...emptyMeasurements().SHIRT, ...(customerResponse.data.measurements?.SHIRT || {}) },
            TROUSER: { ...emptyMeasurements().TROUSER, ...(customerResponse.data.measurements?.TROUSER || {}) },
          },
        });
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCustomer();
    dispatch(fetchWorkers());

    return () => {
      isMounted = false;
    };
  }, [customerId, dispatch]);

  const refreshOrders = async () => {
    const response = await api.get(`/customers/${customerId}/orders`);
    setOrders(response.data || []);
  };

  const totalOrders = orders.length;
  const assignedOrders = orders.filter((order) => order.workerId).length;
  const latestOrder = useMemo(() => orders[0] || null, [orders]);

  const handleMeasurementChange = (group, field, value) => {
    setBasicForm((prev) => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [group]: {
          ...prev.measurements[group],
          [field]: value === '' ? '' : Number(value),
        },
      },
    }));
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      const response = await dispatch(updateCustomer({ id: customerId, customerData: basicForm })).unwrap();
      setCustomer(response);
      setEditOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleOrderChange = (index, field, value) => {
    setOrderForm((prev) => {
      const items = [...prev.items];
      items[index] = {
        ...items[index],
        [field]: field === 'qty' || field === 'price' ? Number(value) : value,
      };
      return { ...prev, items };
    });
  };

  const handleOrderSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      await dispatch(createOrder({ ...orderForm, customerId })).unwrap();
      await refreshOrders();
      setOrderOpen(false);
      setOrderForm(createOrderForm());
    } finally {
      setSaving(false);
    }
  };

  const openAssignModal = (order) => {
    setActiveOrder(order);
    setAssignForm({
      workerId: order.workerId?._id || '',
      deliveryDate: order.deliveryDate ? new Date(order.deliveryDate).toISOString().split('T')[0] : '',
      workerSubmitDate: order.workerSubmitDate ? new Date(order.workerSubmitDate).toISOString().split('T')[0] : '',
    });
    setAssignOpen(true);
  };

  const handleAssignSubmit = async (event) => {
    event.preventDefault();
    if (!activeOrder || !assignForm.workerId || !assignForm.deliveryDate) return;

    try {
      setSaving(true);
      await dispatch(assignOrderWorker({ id: activeOrder._id, workerId: assignForm.workerId, deliveryDate: assignForm.deliveryDate, workerSubmitDate: assignForm.workerSubmitDate })).unwrap();
      await refreshOrders();
      setAssignOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const advanceOrder = async (order) => {
    const currentIndex = statusFlow.indexOf(order.status);
    if (currentIndex < 0 || currentIndex >= statusFlow.length - 1) return;

    const nextStatus = statusFlow[currentIndex + 1];
    if (order.status === 'stitching' && nextStatus === 'complete' && !order.workerSubmittedAt) {
      return;
    }

    try {
      await dispatch(updateOrderStatus({ id: order._id, status: nextStatus })).unwrap();
      await refreshOrders();
    } catch (err) {
      // optionally show error
    }
  };

  const formatDate = (value) => {
    if (!value) return 'N/A';
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>;
  }

  if (error || !customer) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        <div className="font-semibold">Customer profile could not be loaded.</div>
        <div className="mt-1 text-sm">{error || 'No customer record found.'}</div>
        <button onClick={() => navigate('/customers')} className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
          Back to customers
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/customers')} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Back to customer list
      </button>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-brand-700 px-6 py-7 text-white md:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-white/60">Customer profile</div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{customer.name}</h1>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-white/80">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><Phone className="h-4 w-4" />{customer.phone}</span>
                {customer.email && <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><Mail className="h-4 w-4" />{customer.email}</span>}
                {customer.address && <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><MapPin className="h-4 w-4" />{customer.address}</span>}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100">
                <Edit3 className="h-4 w-4" />
                Edit basic details
              </button>
              <button onClick={() => setOrderOpen(true)} className="inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-600">
                <Plus className="h-4 w-4" />
                Add order
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 px-6 py-6 md:grid-cols-3 md:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><Clock3 className="h-4 w-4" />Created</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{formatDate(customer.createdAt)}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><ClipboardList className="h-4 w-4" />Orders</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{totalOrders}</div>
            <div className="text-sm text-slate-500">{assignedOrders} assigned to workers</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><CalendarDays className="h-4 w-4" />Latest delivery</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{formatDate(latestOrder?.deliveryDate)}</div>
            <div className="text-sm text-slate-500">{latestOrder?.workerId ? 'Worker assigned' : 'No worker assigned'}</div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Measurements</h2>
              <p className="text-sm text-slate-500">Quick reference for shirt and trouser tailoring.</p>
            </div>
            <button onClick={() => setEditOpen(true)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Edit measurements</button>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-600"><Ruler className="h-4 w-4" />Shirt</div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Object.entries(customer.measurements?.SHIRT || {}).map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{value || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-600"><Ruler className="h-4 w-4" />Trouser</div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Object.entries(customer.measurements?.TROUSER || {}).map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{value || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Order history</h2>
              <p className="text-sm text-slate-500">Assign workers and move order progress from here.</p>
            </div>
            <button onClick={() => setOrderOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-600">
              <Plus className="h-4 w-4" />
              New order
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No orders found for this customer.
              </div>
            ) : orders.map((order) => {
              const workerAssigned = Boolean(order.workerId);
              const currentIndex = statusFlow.indexOf(order.status);
              const canAdvance = currentIndex >= 0 && currentIndex < statusFlow.length - 1;

              return (
                <div key={order._id} className="rounded-2xl border border-slate-200 p-4 shadow-sm transition hover:shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="font-bold text-slate-900">Bill #{order.billNo}</div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">{order.status}</span>
                        {order.deliveryDate && <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700"><CalendarDays className="h-3 w-3" />{formatDate(order.deliveryDate)}</span>}
                      </div>
                      <div className="mt-2 text-sm text-slate-600">
                        {order.items?.length || 0} item(s) booked
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => openAssignModal(order)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        {workerAssigned ? 'Reassign worker' : 'Assign worker'}
                      </button>
                      {canAdvance && (
                        <button
                          onClick={() => advanceOrder(order)}
                          disabled={order.status === 'stitching' && !order.workerSubmittedAt}
                          className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                            order.status === 'stitching' && !order.workerSubmittedAt
                              ? 'cursor-not-allowed bg-slate-300 text-slate-600'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {order.status === 'stitching' && !order.workerSubmittedAt ? 'Await worker submit' : 'Advance progress'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${workerAssigned ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      <Users className="h-3 w-3" />
                      {workerAssigned ? `${order.workerId?.name || 'Worker'} assigned` : 'No worker assigned'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 font-semibold text-slate-600">
                      <BadgeCheck className="h-3 w-3" />
                      {canAdvance ? `Next: ${statusFlow[currentIndex + 1]}` : 'Progress complete'}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.items?.map((item, index) => (
                      <span key={index} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
                        {item.qty}x {item.type}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">Edit customer profile</h2>
              <button onClick={() => setEditOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-6 space-y-6 pb-10">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Full Name *</label>
                  <input value={basicForm.name} onChange={(e) => setBasicForm({ ...basicForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Phone Number *</label>
                  <input value={basicForm.phone} onChange={(e) => setBasicForm({ ...basicForm, phone: e.target.value })} required className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Email Address</label>
                  <input value={basicForm.email} onChange={(e) => setBasicForm({ ...basicForm, email: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Address</label>
                  <input value={basicForm.address} onChange={(e) => setBasicForm({ ...basicForm, address: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <div className="mb-4 flex items-center gap-2 font-bold text-brand-500"><Ruler className="h-4 w-4" />Shirt measurements</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {Object.keys(basicForm.measurements.SHIRT).map((field) => (
                    <div key={field}>
                      <label className="mb-1 block text-[11px] font-medium capitalize text-slate-500">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input type="number" step="0.1" value={basicForm.measurements.SHIRT[field]} onChange={(e) => handleMeasurementChange('SHIRT', field, e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-sm text-center" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <div className="mb-4 flex items-center gap-2 font-bold text-indigo-600"><Ruler className="h-4 w-4" />Trouser measurements</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {Object.keys(basicForm.measurements.TROUSER).map((field) => (
                    <div key={field}>
                      <label className="mb-1 block text-[11px] font-medium capitalize text-slate-500">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input type="number" step="0.1" value={basicForm.measurements.TROUSER[field]} onChange={(e) => handleMeasurementChange('TROUSER', field, e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-sm text-center" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setEditOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-70">
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {orderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">Create new order</h2>
              <button onClick={() => setOrderOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleOrderSubmit} className="mt-6 space-y-5 pb-10">
              <div className="space-y-3">
                {orderForm.items.map((item, index) => (
                  <div key={index} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400">Type</label>
                        <select value={item.type} onChange={(e) => handleOrderChange(index, 'type', e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs">
                          <option value="shirt">Shirt</option>
                          <option value="trouser">Trouser</option>
                          <option value="kurta">Kurta</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400">Qty</label>
                        <input type="number" min="1" value={item.qty} onChange={(e) => handleOrderChange(index, 'qty', e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-center text-xs" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400">Rate</label>
                        <input type="number" value={item.price} onChange={(e) => handleOrderChange(index, 'price', e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-center text-xs" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={item.fabricDetails} onChange={(e) => handleOrderChange(index, 'fabricDetails', e.target.value)} placeholder="Fabric details" className="rounded-lg border border-slate-200 bg-white p-2 text-xs" />
                      <input value={item.notes} onChange={(e) => handleOrderChange(index, 'notes', e.target.value)} placeholder="Notes" className="rounded-lg border border-slate-200 bg-white p-2 text-xs" />
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" onClick={() => setOrderForm((prev) => ({ ...prev, items: [...prev.items, { type: 'shirt', qty: 1, fabricDetails: '', notes: '', price: 0 }] }))} className="text-sm font-semibold text-brand-600 hover:underline">
                + Add another item
              </button>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Advance Paid</label>
                  <input type="number" min="0" value={orderForm.advancePaid} onChange={(e) => setOrderForm({ ...orderForm, advancePaid: Number(e.target.value) })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">Delivery Date</label>
                  <input type="date" value={orderForm.deliveryDate} onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Remarks</label>
                <textarea value={orderForm.remarks} onChange={(e) => setOrderForm({ ...orderForm, remarks: e.target.value })} rows="4" className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setOrderOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-70">
                  {saving ? 'Saving...' : 'Create order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assignOpen && activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">Assign worker</h2>
              <button onClick={() => setAssignOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleAssignSubmit} className="mt-6 space-y-5 pb-10">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Bill #{activeOrder.billNo} will be set to assigned when saved.
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Worker</label>
                <select value={assignForm.workerId} onChange={(e) => setAssignForm({ ...assignForm, workerId: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm">
                  <option value="">Select worker</option>
                  {workers.map((worker) => (
                    <option key={worker._id} value={worker._id}>{worker.name} ({worker.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Delivery date</label>
                <input type="date" value={assignForm.deliveryDate} onChange={(e) => setAssignForm({ ...assignForm, deliveryDate: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Worker submit date (expected)</label>
                <input type="date" value={assignForm.workerSubmitDate} onChange={(e) => setAssignForm({ ...assignForm, workerSubmitDate: e.target.value })} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setAssignOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-70">
                  {saving ? 'Saving...' : 'Assign worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProfileView;