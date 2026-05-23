// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { fetchOrders, assignOrderWorker, updateOrderStatus } from './orderSlice';
// import { fetchWorkers } from '../workers/workerSlice';
// import { Calendar, Loader2, Search, X } from 'lucide-react';

// const OrderListView = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { list: orders, loading, error } = useSelector((state) => state.orders);
//   const { list: workers } = useSelector((state) => state.workers);

//   const [activeStatusFilter, setActiveStatusFilter] = useState('');
//   const [activeDateFilter, setActiveDateFilter] = useState('');
//   const [customDateFilter, setCustomDateFilter] = useState('');
//   const [searchTerm, setSearchTerm] = useState('');
  
//   const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [assignWorkerId, setAssignWorkerId] = useState('');
//   const [assignDeliveryDate, setAssignDeliveryDate] = useState('');
//   const [assignSubmitDate, setAssignSubmitDate] = useState('');

//   useEffect(() => {
//     const filters = {};

//     if (activeStatusFilter) {
//       filters.status = activeStatusFilter;
//     }

//     if (activeDateFilter === 'today' || activeDateFilter === 'yesterday' || activeDateFilter === 'tomorrow') {
//       const targetDate = new Date();

//       if (activeDateFilter === 'yesterday') {
//         targetDate.setDate(targetDate.getDate() - 1);
//       }

//       if (activeDateFilter === 'tomorrow') {
//         targetDate.setDate(targetDate.getDate() + 1);
//       }

//       filters.deliveryDate = targetDate.toISOString().slice(0, 10);
//     }

//     if (customDateFilter) {
//       filters.deliveryDate = customDateFilter;
//     }

//     // (submitPending and not-assigned quick toggles removed)

//     dispatch(fetchOrders(filters));
//     dispatch(fetchWorkers());
//   }, [dispatch, activeStatusFilter, activeDateFilter, customDateFilter]);

//   const handleStatusChange = (id, currentStatus) => {
//     const statusSequence = ['received', 'cutting', 'assigned', 'stitching', 'complete', 'delivered'];
//     const nextIdx = statusSequence.indexOf(currentStatus) + 1;

//     if (nextIdx < statusSequence.length) {
//       dispatch(updateOrderStatus({ id, status: statusSequence[nextIdx] }));
//     }
//   };

//   const openAssignModal = (order) => {
//     setSelectedOrder(order);
//     setAssignWorkerId(order.workerId?._id || '');
//     setAssignDeliveryDate(order.deliveryDate ? new Date(order.deliveryDate).toISOString().split('T')[0] : '');
//     setAssignSubmitDate(order.workerSubmitDate ? new Date(order.workerSubmitDate).toISOString().split('T')[0] : '');
//     setIsAssignModalOpen(true);
//   };

//   const handleAssignSubmit = async (e) => {
//     e.preventDefault();

//     if (!assignWorkerId || !assignDeliveryDate) return;

//     await dispatch(assignOrderWorker({
//       id: selectedOrder._id,
//       workerId: assignWorkerId,
//       deliveryDate: assignDeliveryDate,
//       workerSubmitDate: assignSubmitDate || undefined,
//     }));

//     setIsAssignModalOpen(false);
//   };

//   const filteredOrders = orders.filter((order) => {
//     const searchValue = searchTerm.trim().toLowerCase();

//     if (!searchValue) {
//       return true;
//     }

//     const customerName = order.customerId?.name || '';
//     const customerPhone = order.customerId?.phone || '';
//     const billNumber = `bill ${order.billNo || ''}`;
//     const searchableItems = (order.items || [])
//       .map((item) => `${item.type || ''} ${item.fabricDetails || ''} ${item.notes || ''}`)
//       .join(' ');

//     return [customerName, customerPhone, billNumber, searchableItems]
//       .join(' ')
//       .toLowerCase()
//       .includes(searchValue);
//   });

//   const dateFilters = [
//     { key: '', label: 'All Dates' },
//     { key: 'today', label: 'Today' },
//     { key: 'yesterday', label: 'Yesterday' },
//     { key: 'tomorrow', label: 'Tomorrow Delivery' },
//   ];

//   const statusFilters = ['', 'received', 'cutting', 'assigned', 'stitching', 'complete', 'delivered'];

//   const getStatusStyle = (status) => {
//     switch (status) {
//       case 'received': return 'bg-slate-100 text-slate-700 border-slate-300';
//       case 'cutting': return 'bg-amber-100 text-amber-800 border-amber-300';
//       case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-300';
//       case 'stitching': return 'bg-indigo-100 text-indigo-800 border-indigo-300';
//       case 'complete': return 'bg-purple-100 text-purple-800 border-purple-300';
//       case 'delivered': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
//       default: return 'bg-slate-100 text-slate-700 border-slate-200';
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">All Orders</h1>
//           <p className="mt-1 text-sm text-slate-500">Track job tickets, delivery dates, and payment status in one place.</p>
//         </div>
//       </div>

//       <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
//         <div className="space-y-3">
//           <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
//             <div className="min-w-0 flex-1">
//               <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Search orders</label>
//               <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-brand-500">
//                 <Search className="h-4 w-4 text-slate-400" />
//                 <input
//                   type="text"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   placeholder="Search bill number, customer name, phone, or item"
//                   className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
//                 />
//               </div>
//             </div>

//             <div className="flex min-w-0 flex-1 flex-wrap items-end gap-2 xl:justify-end">
//               <div className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Quick dates</div>
//               {dateFilters.map((option) => (
//                 <button
//                   key={option.key || 'all-dates'}
//                   type="button"
//                   onClick={() => {
//                     setCustomDateFilter('');
//                     setActiveDateFilter(option.key);
//                   }}
//                   className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
//                     activeDateFilter === option.key
//                       ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-sm'
//                       : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
//                   }`}
//                 >
//                   {option.label}
//                 </button>
//               ))}
//               <div className="flex min-w-[185px] flex-col gap-1.5">
//                 <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pick a date</label>
//                 <input
//                   type="date"
//                   value={customDateFilter}
//                   onChange={(e) => {
//                     setCustomDateFilter(e.target.value);
//                     setActiveDateFilter(e.target.value ? 'custom' : '');
//                   }}
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
//                 />
//               </div>
//             </div>
//           </div>

//             <div>
//               <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
//               <div className="flex gap-2 overflow-x-auto pb-1">
//                {statusFilters.map((status) => {
//                 const isActive = activeStatusFilter === status;
//                 const statusTone = (() => {
//                   if (status === '') return isActive ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-100 text-slate-700';
//                   if (status === 'received') return isActive ? 'border-slate-700 bg-slate-700 text-white' : 'border-slate-200 bg-slate-100 text-slate-700';
//                   if (status === 'cutting') return isActive ? 'border-amber-700 bg-amber-600 text-white' : 'border-amber-200 bg-amber-50 text-amber-800';
//                   if (status === 'assigned') return isActive ? 'border-blue-700 bg-blue-600 text-white' : 'border-blue-200 bg-blue-50 text-blue-800';
//                   if (status === 'stitching') return isActive ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-indigo-200 bg-indigo-50 text-indigo-800';
//                   if (status === 'complete') return isActive ? 'border-purple-700 bg-purple-600 text-white' : 'border-purple-200 bg-purple-50 text-purple-800';
//                   if (status === 'delivered') return isActive ? 'border-emerald-700 bg-emerald-600 text-white' : 'border-emerald-200 bg-emerald-50 text-emerald-800';
//                   return 'border-slate-200 bg-white text-slate-600';
//                 })();

//                 return (
//                   <button
//                     key={status || 'all-orders'}
//                     type="button"
//                     onClick={() => {
//                       setActiveStatusFilter(status);
//                     }}
//                     className={`shrink-0 rounded-full border px-3 py-2 text-sm font-semibold capitalize transition-all ${statusTone}`}
//                   >
//                     {status === '' ? 'All Orders' : status}
//                   </button>
//                 );
//               })}
              
//               {/* quick toggles for not-assigned and submit-pending removed */}
              
//             </div>
//           </div>
//         </div>
//       </div>

//       {loading ? (
//         <div className="flex justify-center py-12">
//           <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {filteredOrders.map((order) => {
//             const pendingBalance = (order.totalAmount || 0) - (order.advancePaid || 0);

//             return (
//               <div
//                 key={order._id}
//                 role="button"
//                 tabIndex={0}
//                 onClick={() => navigate(`/customers/${order.customerId?._id}`)}
//                 onKeyDown={(event) => event.key === 'Enter' && navigate(`/customers/${order.customerId?._id}`)}
//                 className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:flex-row md:items-center"
//               >
//                 <div className="flex-1 space-y-2">
//                   <div className="flex flex-wrap items-center justify-between gap-2">
//                     <span className="text-base font-bold text-slate-900">{order.customerId?.name || 'Unknown Customer'}</span>
//                     <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white">
//                       Bill #{order.billNo}
//                     </span>
//                   </div>

//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.18em] ${getStatusStyle(order.status)}`}>
//                       {order.status}
//                     </span>
//                     {order.deliveryDate && (
//                       <span className="flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
//                         <Calendar className="h-3 w-3" />
//                         Delivery: {new Date(order.deliveryDate).toLocaleDateString('en-IN')}
//                       </span>
//                     )}
//                   </div>

//                   <div className="text-sm text-slate-600">
//                     <span className="font-semibold text-slate-800">Client:</span> {order.customerId?.phone || 'No phone available'}
//                   </div>

//                   <div className="flex flex-wrap gap-2 pt-1">
//                     {order.items.map((item, idx) => (
//                       <span key={idx} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
//                         {item.qty}x <span className="capitalize">{item.type}</span> {item.fabricDetails ? `[${item.fabricDetails}]` : ''}
//                       </span>
//                     ))}
//                   </div>
//                 </div>

//                 <div className="flex flex-row gap-3 border-t border-slate-100 pt-3 md:flex-col md:border-t-0 md:pt-0 md:items-end md:justify-center">
//                   <div className="text-right space-y-0.5">
//                     <p className="text-xs font-medium text-slate-400">Payment Ledger</p>
//                     <p className="text-sm font-medium text-slate-700">Total: <span className="font-bold text-slate-900">₹{order.totalAmount}</span></p>
//                     <p className={`text-xs font-bold ${pendingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
//                       {pendingBalance > 0 ? `Bal: ₹${pendingBalance}` : 'Settled ✓'}
//                     </p>
//                   </div>

//                   <div className="flex items-center gap-2">
//                     {order.status === 'cutting' && (
//                       <button
//                         onClick={(event) => {
//                           event.stopPropagation();
//                           openAssignModal(order);
//                         }}
//                         className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
//                       >
//                         Assign Karigar
//                       </button>
//                     )}

//                     {order.status !== 'delivered' && (
//                       <button
//                         onClick={(event) => {
//                           event.stopPropagation();
//                           handleStatusChange(order._id, order.status);
//                         }}
//                         className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-slate-900"
//                       >
//                         Update Order Status
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {isAssignModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
//           <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-scale-up">
//             <div className="mb-4 flex items-center justify-between border-b pb-3">
//               <h3 className="text-lg font-bold text-slate-900">Workshop Assignment Allocation</h3>
//               <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
//             </div>
//             <form onSubmit={handleAssignSubmit} className="space-y-4">
//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-500">Assign Stitching Karigar</label>
//                 <select
//                   required
//                   value={assignWorkerId}
//                   onChange={(e) => setAssignWorkerId(e.target.value)}
//                   className="w-full rounded-xl border bg-white p-2.5 text-sm"
//                 >
//                   <option value="">-- Choose Active Worker --</option>
//                   {workers.filter((worker) => worker.isActive).map((worker) => (
//                     <option key={worker._id} value={worker._id}>{worker.name} ({worker.speciality})</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-500">Target Delivery Deadline Date</label>
//                 <input
//                   type="date"
//                   required
//                   value={assignDeliveryDate}
//                   onChange={(e) => setAssignDeliveryDate(e.target.value)}
//                   className="w-full rounded-xl border p-2 text-sm"
//                 />
//               </div>

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-500">Worker submit date (expected)</label>
//                 <input
//                   type="date"
//                   value={assignSubmitDate}
//                   onChange={(e) => setAssignSubmitDate(e.target.value)}
//                   className="w-full rounded-xl border p-2 text-sm"
//                 />
//               </div>

//               <div className="flex justify-end gap-2 pt-2">
//                 <button type="button" onClick={() => setIsAssignModalOpen(false)} className="rounded-xl border px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
//                 <button type="submit" className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-md">Deploy Assignment</button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default OrderListView;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, assignOrderWorker, updateOrderStatus } from './orderSlice';
import { fetchWorkers } from '../workers/workerSlice';
import { Calendar, Clock, Loader2, Search, X, UserX, AlertTriangle, CheckCircle2 } from 'lucide-react';

const OrderListView = () => {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { list: orders, loading, error } = useSelector((state) => state.orders);
  const { list: workers }                = useSelector((state) => state.workers);

  const [activeStatusFilter,  setActiveStatusFilter]  = useState('');
  const [activeDateFilter,    setActiveDateFilter]    = useState('');
  const [customDateFilter,    setCustomDateFilter]    = useState('');
  const [searchTerm,          setSearchTerm]          = useState('');
  const [actionMessage,       setActionMessage]       = useState('');

  // ── New filter toggles ─────────────────────────────────────────────────────
  const [showNotAssigned,    setShowNotAssigned]    = useState(false);
  const [showSubmitPending,  setShowSubmitPending]  = useState(false);

  const [isAssignModalOpen,  setIsAssignModalOpen]  = useState(false);
  const [selectedOrder,      setSelectedOrder]      = useState(null);
  const [assignWorkerId,     setAssignWorkerId]     = useState('');
  const [assignDeliveryDate, setAssignDeliveryDate] = useState('');
  const [assignSubmitDate,   setAssignSubmitDate]   = useState('');

  // ── Fetch orders whenever any filter changes ───────────────────────────────
  useEffect(() => {
    const filters = {};

    if (activeStatusFilter) {
      filters.status = activeStatusFilter;
    }

    if (activeDateFilter === 'today' || activeDateFilter === 'yesterday' || activeDateFilter === 'tomorrow') {
      const targetDate = new Date();
      if (activeDateFilter === 'yesterday') targetDate.setDate(targetDate.getDate() - 1);
      if (activeDateFilter === 'tomorrow')  targetDate.setDate(targetDate.getDate() + 1);
      if (activeDateFilter === 'tomorrow') {
        filters.deliveryDate = targetDate.toISOString().slice(0, 10);
      } else {
        filters.createdDate = targetDate.toISOString().slice(0, 10);
      }
    }

    if (customDateFilter) {
      filters.createdDate = customDateFilter;
    }

    // Not Assigned: backend supports ?unassigned=true
    if (showNotAssigned) {
      filters.unassigned = 'true';
    }

    // Worker Submit Pending: backend supports ?submitPending=true
    if (showSubmitPending) {
      filters.submitPending = 'true';
    }

    dispatch(fetchOrders(filters));
    dispatch(fetchWorkers());
  }, [dispatch, activeStatusFilter, activeDateFilter, customDateFilter, showNotAssigned, showSubmitPending]);

  // ── Toggle helpers — mutually exclusive with each other ───────────────────
  const toggleNotAssigned = () => {
    setShowNotAssigned((prev) => {
      if (!prev) setShowSubmitPending(false); // turn off the other one
      return !prev;
    });
  };

  const toggleSubmitPending = () => {
    setShowSubmitPending((prev) => {
      if (!prev) setShowNotAssigned(false); // turn off the other one
      return !prev;
    });
  };

  // ── Status update ─────────────────────────────────────────────────────────
  const handleStatusChange = (id, currentStatus) => {
    const statusSequence = ['received', 'cutting', 'assigned', 'stitching', 'complete', 'delivered'];
    const nextIdx = statusSequence.indexOf(currentStatus) + 1;
    if (nextIdx < statusSequence.length) {
      const nextStatus = statusSequence[nextIdx];
      const order = orders.find((item) => item._id === id);
      if (currentStatus === 'stitching' && nextStatus === 'complete' && !order?.workerSubmittedAt) {
        return;
      }
      dispatch(updateOrderStatus({ id, status: nextStatus }));
      setActionMessage('Order status updated successfully.');
      setTimeout(() => setActionMessage(''), 3000);
    }
  };

  // ── Assign modal ──────────────────────────────────────────────────────────
  const openAssignModal = (order) => {
    setSelectedOrder(order);
    setAssignWorkerId(order.workerId?._id || '');
    setAssignDeliveryDate(order.deliveryDate ? new Date(order.deliveryDate).toISOString().split('T')[0] : '');
    setAssignSubmitDate(order.workerSubmitDate ? new Date(order.workerSubmitDate).toISOString().split('T')[0] : '');
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignWorkerId || !assignDeliveryDate) return;
    await dispatch(assignOrderWorker({
      id:               selectedOrder._id,
      workerId:         assignWorkerId,
      deliveryDate:     assignDeliveryDate,
      workerSubmitDate: assignSubmitDate || undefined,
    }));
    setIsAssignModalOpen(false);
    setActionMessage('Worker assigned successfully.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  // ── Client-side search (on top of server filters) ────────────────────────
  const filteredOrders = orders.filter((order) => {
    const searchValue = searchTerm.trim().toLowerCase();
    if (!searchValue) return true;

    const customerName   = order.customerId?.name  || '';
    const customerPhone  = order.customerId?.phone || '';
    const billNumber     = `bill ${order.billNo || ''}`;
    const searchableItems = (order.items || [])
      .map((item) => `${item.type || ''} ${item.fabricDetails || ''} ${item.notes || ''}`)
      .join(' ');

    return [customerName, customerPhone, billNumber, searchableItems]
      .join(' ')
      .toLowerCase()
      .includes(searchValue);
  });

  // ── Helpers ───────────────────────────────────────────────────────────────
  const isWorkerSubmitLate = (workerSubmitDate, workerSubmittedAt) => {
    if (!workerSubmitDate || workerSubmittedAt) return false;
    return new Date(workerSubmitDate) <= new Date(new Date().toDateString());
  };

  const daysLate = (workerSubmitDate) => {
    if (!workerSubmitDate) return 0;
    return Math.floor(
      (new Date(new Date().toDateString()) - new Date(workerSubmitDate)) / (1000 * 60 * 60 * 24)
    );
  };

  const dateFilters = [
    { key: '',          label: 'All Dates'         },
    { key: 'today',     label: 'Today'             },
    { key: 'yesterday', label: 'Yesterday'         },
    { key: 'tomorrow',  label: 'Tomorrow Delivery' },
  ];

  const statusFilters = ['', 'received', 'cutting', 'assigned', 'stitching', 'complete', 'delivered'];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'received':  return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'cutting':   return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'assigned':  return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'stitching': return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'complete':  return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'delivered': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      default:          return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">All Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track job tickets, delivery dates, and payment status in one place.
          </p>
        </div>
      </div>

      {actionMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {actionMessage}
        </div>
      )}

      {/* ── Submit Pending info banner — shown only when that toggle is on ── */}
      {showSubmitPending && (
        <div className="flex items-start gap-3 rounded-xl border-l-4 border-orange-400 bg-orange-50 px-4 py-3">
          <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-orange-500" />
          <div>
            <p className="text-sm font-semibold text-orange-800">Worker Submit Pending</p>
            <p className="mt-0.5 text-xs text-orange-600">
              These orders were assigned to workers whose submission deadline has passed or is today,
              but the stitched item has not been returned to the shop yet.
            </p>
          </div>
        </div>
      )}

      {/* ── Filters card ──────────────────────────────────────────────────── */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="space-y-3">

          {/* Search + date filters row */}
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0 flex-1">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Search orders
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-brand-500">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search bill number, customer name, phone, or item"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-wrap items-end gap-2 xl:justify-end">
              <div className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Quick dates</div>
              {dateFilters.map((option) => (
                <button
                  key={option.key || 'all-dates'}
                  type="button"
                  onClick={() => {
                    setCustomDateFilter('');
                    setActiveDateFilter(option.key);
                  }}
                  className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
                    activeDateFilter === option.key
                      ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
              <div className="flex min-w-[185px] flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pick a date</label>
                <input
                  type="date"
                  value={customDateFilter}
                  onChange={(e) => {
                    setCustomDateFilter(e.target.value);
                    setActiveDateFilter(e.target.value ? 'custom' : '');
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Status filters row */}
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
            <div className="flex flex-wrap gap-2 pb-1">

              {/* Standard status filter buttons */}
              {statusFilters.map((status) => {
                const isActive = activeStatusFilter === status && !showNotAssigned && !showSubmitPending;
                const statusTone = (() => {
                  if (status === '')          return isActive ? 'border-slate-900 bg-slate-900 text-white'       : 'border-slate-200 bg-slate-100 text-slate-700';
                  if (status === 'received')  return isActive ? 'border-slate-700 bg-slate-700 text-white'       : 'border-slate-200 bg-slate-100 text-slate-700';
                  if (status === 'cutting')   return isActive ? 'border-amber-700 bg-amber-600 text-white'       : 'border-amber-200 bg-amber-50 text-amber-800';
                  if (status === 'assigned')  return isActive ? 'border-blue-700 bg-blue-600 text-white'         : 'border-blue-200 bg-blue-50 text-blue-800';
                  if (status === 'stitching') return isActive ? 'border-indigo-700 bg-indigo-600 text-white'     : 'border-indigo-200 bg-indigo-50 text-indigo-800';
                  if (status === 'complete')  return isActive ? 'border-purple-700 bg-purple-600 text-white'     : 'border-purple-200 bg-purple-50 text-purple-800';
                  if (status === 'delivered') return isActive ? 'border-emerald-700 bg-emerald-600 text-white'   : 'border-emerald-200 bg-emerald-50 text-emerald-800';
                  return 'border-slate-200 bg-white text-slate-600';
                })();

                return (
                  <button
                    key={status || 'all-orders'}
                    type="button"
                    onClick={() => {
                      setActiveStatusFilter(status);
                      // Clear special toggles when a status filter is picked
                      setShowNotAssigned(false);
                      setShowSubmitPending(false);
                    }}
                    className={`shrink-0 rounded-full border px-3 py-2 text-sm font-semibold capitalize transition-all ${statusTone}`}
                  >
                    {status === '' ? 'All Orders' : status}
                  </button>
                );
              })}

              {/* ── Divider ── */}
              <div className="w-px self-stretch bg-slate-200 mx-1" />

              {/* Not Assigned toggle */}
              <button
                type="button"
                onClick={toggleNotAssigned}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold transition-all ${
                  showNotAssigned
                    ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
                    : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                <UserX className="h-3.5 w-3.5" />
                Not Assigned
              </button>

              {/* Worker Submit Pending toggle */}
              <button
                type="button"
                onClick={toggleSubmitPending}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold transition-all ${
                  showSubmitPending
                    ? 'border-orange-600 bg-orange-500 text-white shadow-sm'
                    : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Worker Submit Pending
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* ── Orders list ───────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-400 shadow-sm">
          {showSubmitPending
            ? 'No pending worker submissions. All workers are on track ✓'
            : showNotAssigned
            ? 'No unassigned orders right now.'
            : 'No orders match the current filter.'
          }
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const pendingBalance  = (order.totalAmount  || 0) - (order.advancePaid || 0);
            const submitLate      = isWorkerSubmitLate(order.workerSubmitDate, order.workerSubmittedAt);
            const late            = daysLate(order.workerSubmitDate);

            // Row border/bg highlight
            const cardHighlight = submitLate
              ? 'border-orange-300 bg-orange-50'
              : 'border-slate-200 bg-white';

            return (
              <div
                key={order._id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/customers/${order.customerId?._id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/customers/${order.customerId?._id}`)}
                className={`flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md md:flex-row md:items-center ${cardHighlight}`}
              >
                <div className="flex-1 space-y-2">

                  {/* Name + Bill No */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {order.customerId?.name || 'Unknown Customer'}
                    </span>
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white">
                      Bill #{order.billNo}
                    </span>
                  </div>

                  {/* Status + Delivery date */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.18em] ${getStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                    {order.deliveryDate && (
                      <span className="flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                        <Calendar className="h-3 w-3" />
                        Delivery: {new Date(order.deliveryDate).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">Client:</span>{' '}
                    {order.customerId?.phone || 'No phone available'}
                  </div>

                  {/* Items */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600"
                      >
                        {item.qty}x <span className="capitalize">{item.type}</span>
                        {item.fabricDetails ? ` [${item.fabricDetails}]` : ''}
                      </span>
                    ))}
                  </div>

                  {/* ── Worker Submit Pending details ─────────────────────── */}
                  {submitLate && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-orange-200 bg-white px-3 py-2">
                      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-orange-500" />
                      <div className="text-sm">
                        <span className="font-semibold text-orange-700">Worker submit overdue — </span>
                        <span className="text-orange-600">
                          {order.workerId?.name || 'Unknown worker'}
                          {order.workerId?.phone ? ` · ${order.workerId.phone}` : ''}
                        </span>
                      </div>
                      <span className="ml-auto rounded-full border border-orange-200 bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                        {late === 0
                          ? 'Due today'
                          : `${late} day${late !== 1 ? 's' : ''} late`
                        }
                      </span>
                      <div className="w-full text-xs text-slate-500">
                        Submit deadline:{' '}
                        <span className="font-semibold text-red-600">
                          {new Date(order.workerSubmitDate).toLocaleDateString('en-IN')}
                        </span>
                        {' · '}
                        Customer delivery:{' '}
                        <span className="font-medium">
                          {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString('en-IN') : '—'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: payment + action buttons */}
                <div className="flex flex-row gap-3 border-t border-slate-100 pt-3 md:flex-col md:border-t-0 md:pt-0 md:items-end md:justify-center">
                  <div className="text-right space-y-0.5">
                    <p className="text-xs font-medium text-slate-400">Payment Ledger</p>
                    <p className="text-sm font-medium text-slate-700">
                      Total: <span className="font-bold text-slate-900">₹{order.totalAmount}</span>
                    </p>
                    <p className={`text-xs font-bold ${pendingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {pendingBalance > 0 ? `Bal: ₹${pendingBalance}` : 'Settled ✓'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status === 'cutting' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); openAssignModal(order); }}
                        className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                      >
                        Assign Karigar
                      </button>
                    )}
                    {order.status !== 'delivered' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStatusChange(order._id, order.status); }}
                        disabled={order.status === 'stitching' && !order.workerSubmittedAt}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm ${
                          order.status === 'stitching' && !order.workerSubmittedAt
                            ? 'cursor-not-allowed bg-slate-300 text-slate-600'
                            : 'bg-slate-800 text-white hover:bg-slate-900'
                        }`}
                      >
                        {order.status === 'stitching' && !order.workerSubmittedAt ? 'Await worker submit' : 'Update Order Status'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Assign Modal ──────────────────────────────────────────────────── */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900">Workshop Assignment Allocation</h3>
              <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              {/* Worker */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Assign Stitching Karigar
                </label>
                <select
                  required
                  value={assignWorkerId}
                  onChange={(e) => setAssignWorkerId(e.target.value)}
                  className="w-full rounded-xl border bg-white p-2.5 text-sm"
                >
                  <option value="">-- Choose Active Worker --</option>
                  {workers.filter((w) => w.isActive).map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name} ({w.speciality})
                    </option>
                  ))}
                </select>
              </div>

              {/* Worker Submit Date */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Worker Submit Date <span className="font-normal text-slate-400">(deadline to return stitched item)</span>
                </label>
                <input
                  type="date"
                  value={assignSubmitDate}
                  onChange={(e) => setAssignSubmitDate(e.target.value)}
                  className="w-full rounded-xl border p-2 text-sm"
                />
              </div>

              {/* Customer Delivery Date */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Target Delivery Deadline Date <span className="font-normal text-slate-400">(customer delivery)</span>
                </label>
                <input
                  type="date"
                  required
                  min={assignSubmitDate || undefined}
                  value={assignDeliveryDate}
                  onChange={(e) => setAssignDeliveryDate(e.target.value)}
                  className="w-full rounded-xl border p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="rounded-xl border px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-md"
                >
                  Deploy Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderListView;