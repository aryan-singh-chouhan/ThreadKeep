import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers, createCustomer } from './customerSlice';
import { fetchOrders } from '../orders/orderSlice';
import { Search, UserPlus, Phone, MapPin, Mail, Ruler, X, Loader2, CalendarDays, ClipboardList, BadgeCheck, CircleDashed } from 'lucide-react';

const CustomerListView = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: customers, loading, error } = useSelector((state) => state.customers);
  const { list: orders } = useSelector((state) => state.orders);

  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [customDate, setCustomDate] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State structured to match MongoDB Customer Model validation
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', address: '',
    measurements: {
      SHIRT: { chest: '', waist: '', stomach: '', hips: '', shoulder: '', sleeveLength: '', neck: '', shirtLength: '', armhole: '' },
      TROUSER: { trouserWaist: '', trouserHips: '', thigh: '', knee: '', mori: '', inseam: '', leg: '', trouserLength: '' }
    }
  });

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      dispatch(fetchCustomers(searchTerm));
    }, 350); // Optimized debouncing rate to mitigate network flooding
    return () => clearTimeout(delayDebounce);
  }, [searchTerm, dispatch]);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const openCreateModal = () => {
    setFormData({
      name: '', phone: '', email: '', address: '',
      measurements: {
        SHIRT: { chest: '', waist: '', stomach: '', hips: '', shoulder: '', sleeveLength: '', neck: '', shirtLength: '', armhole: '' },
        TROUSER: { trouserWaist: '', trouserHips: '', thigh: '', knee: '', mori: '', inseam: '', leg: '', trouserLength: '' }
      }
    });
    setIsModalOpen(true);
  };

  const handleMeasurementChange = (garment, field, val) => {
    setFormData(prev => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [garment]: {
          ...prev.measurements[garment],
          [field]: val === '' ? '' : Number(val)
        }
      }
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setSubmitError('');
      await dispatch(createCustomer(formData)).unwrap();
      setIsModalOpen(false);
    } catch (error) {
      setSubmitError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ordersByCustomerId = useMemo(() => {
    return orders.reduce((acc, order) => {
      const customerId = order.customerId?._id || order.customerId;
      if (!customerId) return acc;

      if (!acc[customerId]) {
        acc[customerId] = [];
      }

      acc[customerId].push(order);
      return acc;
    }, {});
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const now = new Date();
    const startOfDay = (date) => {
      const copy = new Date(date);
      copy.setHours(0, 0, 0, 0);
      return copy;
    };
    const endOfDay = (date) => {
      const copy = new Date(date);
      copy.setHours(23, 59, 59, 999);
      return copy;
    };

    return customers.filter((customer) => {
      if (dateFilter === 'all') return true;

      const createdAt = new Date(customer.createdAt);

      if (dateFilter === 'today') {
        return createdAt >= startOfDay(now) && createdAt <= endOfDay(now);
      }

      if (dateFilter === 'yesterday') {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        return createdAt >= startOfDay(yesterday) && createdAt <= endOfDay(yesterday);
      }

      if (dateFilter === 'custom' && customDate) {
        const selected = new Date(customDate);
        return createdAt >= startOfDay(selected) && createdAt <= endOfDay(selected);
      }

      return true;
    });
  }, [customers, dateFilter, customDate]);

  const customerCards = useMemo(() => {
    return filteredCustomers.map((customer) => {
      const customerOrders = ordersByCustomerId[customer._id] || [];
      const latestOrder = customerOrders[0] || null;
      const assignedOrders = customerOrders.filter((order) => order.workerId).length;

      return {
        ...customer,
        customerOrders,
        latestOrder,
        assignedOrders,
      };
    });
  }, [filteredCustomers, ordersByCustomerId]);

  const formatDate = (value) => {
    if (!value) return 'N/A';
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">Customer Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Create customer profiles, review order history, and manage tailoring details.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-500 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 ring-1 ring-white/30 transition hover:translate-y-[-1px] hover:shadow-xl sm:w-auto sm:px-7"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative max-w-md">
        <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search customers by name or mobile number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDateFilter('all')}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${dateFilter === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setDateFilter('today')}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${dateFilter === 'today' ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          Today
        </button>
        <button
          type="button"
          onClick={() => setDateFilter('yesterday')}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${dateFilter === 'yesterday' ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          Yesterday
        </button>
        <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <span>Custom</span>
          <input
            type="date"
            value={customDate}
            onChange={(e) => {
              setCustomDate(e.target.value);
              setDateFilter(e.target.value ? 'custom' : 'all');
            }}
            className="border-0 bg-transparent p-0 text-sm outline-none focus:ring-0"
          />
        </label>
      </div>

      {/* Main Grid Render */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customerCards.map((customer) => (
            <div
              key={customer._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/customers/${customer._id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/customers/${customer._id}`)}
              className="group relative cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/customers/${customer._id}`);
                }}
                className="absolute top-4 right-4 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-brand-500"
                title="Open customer profile"
              >
                <ClipboardList className="h-4 w-4" />
              </button>
              
              <h3 className="pr-8 text-lg font-bold text-slate-900 transition group-hover:text-brand-600 truncate">{customer.name}</h3>
              
              <div className="mt-4 space-y-2.5 text-sm text-slate-600">
                <div className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-slate-400 shrink-0" /><span>{customer.phone}</span></div>
                {customer.email && <div className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-slate-400 shrink-0" /><span className="truncate">{customer.email}</span></div>}
                {customer.address && <div className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-slate-400 shrink-0" /><span className="truncate">{customer.address}</span></div>}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600">
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wide text-slate-400">Orders</div>
                  <div className="mt-0.5 text-sm text-slate-900">{customer.customerOrders.length}</div>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <div className="text-[10px] uppercase tracking-wide text-slate-400">Assigned</div>
                  <div className="mt-0.5 text-sm text-slate-900">{customer.assignedOrders > 0 ? `${customer.assignedOrders} yes` : 'No'}</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {customer.latestOrder ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
                    <CalendarDays className="h-3 w-3" />
                    Delivery {formatDate(customer.latestOrder.deliveryDate)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    <CircleDashed className="h-3 w-3" />
                    No orders yet
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${customer.assignedOrders > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  <BadgeCheck className="h-3 w-3" />
                  {customer.assignedOrders > 0 ? 'Worker assigned' : 'Waiting for assignment'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Unified Creative/Update Modal Panel Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-2xl bg-white p-6 shadow-2xl overflow-y-auto custom-scrollbar flex flex-col animate-slide-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">Register New Client Profile</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 space-y-6 mt-6 pb-12">
              {submitError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {submitError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Phone Number *</label>
                  <input type="text" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Email Address</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Workshop Delivery Address</label>
                  <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" />
                </div>
              </div>

              {/* Garment Measurements Entry Arrays */}
              <div className="border-t border-slate-100 pt-6">
                <div className="flex items-center gap-2 mb-4 text-brand-500 font-bold"><Ruler className="h-4 w-4" /><span>Shirt Specification Blueprints (Inches)</span></div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.keys(formData.measurements.SHIRT).map((field) => (
                    <div key={field}>
                      <label className="block text-[11px] capitalize text-slate-500 font-medium mb-0.5">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input type="number" step="0.1" value={formData.measurements.SHIRT[field]} onChange={e => handleMeasurementChange('SHIRT', field, e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-center text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold"><Ruler className="h-4 w-4" /><span>Trouser Specification Blueprints (Inches)</span></div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.keys(formData.measurements.TROUSER).map((field) => (
                    <div key={field}>
                      <label className="block text-[11px] capitalize text-slate-500 font-medium mb-0.5">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input type="number" step="0.1" value={formData.measurements.TROUSER[field]} onChange={e => handleMeasurementChange('TROUSER', field, e.target.value)} className="w-full rounded-lg border border-slate-200 p-2 text-center text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 justify-end border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70">
                  {isSubmitting ? 'Saving...' : 'Save Customer Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerListView;