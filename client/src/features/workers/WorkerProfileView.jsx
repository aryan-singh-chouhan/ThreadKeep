import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import { markOrderSubmitted } from '../orders/orderSlice';
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Loader2, Phone, ShieldCheck, UserCircle2 } from 'lucide-react';

const WorkerProfileView = () => {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [error, setError] = useState('');
  const [worker, setWorker] = useState(null);
  const [assignedOrders, setAssignedOrders] = useState([]);

  const pendingOrders = assignedOrders.filter((order) => !order.workerSubmittedAt && order.status !== 'delivered');
  const submittedOrders = assignedOrders.filter((order) => order.workerSubmittedAt || order.status === 'delivered');

  useEffect(() => {
    let isMounted = true;

    const loadWorker = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(`/workers/${workerId}`);
        if (!isMounted) return;

        setWorker(response.data.worker);
        setAssignedOrders(response.data.assignedOrders || []);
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

    loadWorker();

    return () => {
      isMounted = false;
    };
  }, [workerId]);

  const refreshWorker = async () => {
    const response = await api.get(`/workers/${workerId}`);
    setWorker(response.data.worker);
    setAssignedOrders(response.data.assignedOrders || []);
  };

  const formatDate = (value) => {
    if (!value) return 'N/A';
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleMarkSubmitted = async (orderId) => {
    try {
      setSavingId(orderId);
      setSubmitError('');
      await dispatch(markOrderSubmitted({ id: orderId })).unwrap();
      await refreshWorker();
    } catch (err) {
      setSubmitError(err.message || 'Failed to mark as submitted. Please try again.');
    } finally {
      setSavingId('');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>;
  }

  if (error || !worker) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        <div className="font-semibold">Worker profile could not be loaded.</div>
        <div className="mt-1 text-sm">{error || 'No worker record found.'}</div>
        <button onClick={() => navigate('/workers')} className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
          Back to workers
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/workers')} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Back to workers
      </button>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-brand-700 px-6 py-7 text-white md:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-white/60">Worker profile</div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{worker.name}</h1>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-white/80">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><Phone className="h-4 w-4" />{worker.phone || 'No phone recorded'}</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><UserCircle2 className="h-4 w-4" />{worker.speciality === 'both' ? 'Cutting & Stitching' : `${worker.speciality} expert`}</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5"><ShieldCheck className="h-4 w-4" />{worker.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 px-6 py-6 md:grid-cols-3 md:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><Clock3 className="h-4 w-4" />Created</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{formatDate(worker.createdAt)}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><CalendarDays className="h-4 w-4" />Assigned Orders</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{assignedOrders.length}</div>
            <div className="text-sm text-slate-500">All orders tied to this worker</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><CheckCircle2 className="h-4 w-4" />Submission status</div>
            <div className="mt-2 text-lg font-bold text-slate-900">Manage pending submissions</div>
            <div className="text-sm text-slate-500">Mark stitched orders as submitted here</div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Not submitted</h2>
            <p className="text-sm text-slate-500">Orders that still need worker submission.</p>
          </div>

          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          <div className="mt-5 space-y-3">
            {pendingOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No pending submissions for this worker.
              </div>
            ) : pendingOrders.map((order) => (
              <div key={order._id} className="rounded-2xl border border-slate-200 p-4 shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-bold text-slate-900">Bill #{order.billNo}</div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">{order.status}</span>
                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">Worker submit pending</span>
                    </div>
                    <div className="mt-2 text-sm text-slate-600">
                      Customer: {order.customerId?.name || 'Unknown'}{order.customerId?.phone ? ` · ${order.customerId.phone}` : ''}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      Submit deadline: {order.workerSubmitDate ? formatDate(order.workerSubmitDate) : 'N/A'}
                    </div>
                  </div>

                  <button
                    onClick={() => handleMarkSubmitted(order._id)}
                    disabled={savingId === order._id}
                    className="rounded-xl bg-brand-500 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {savingId === order._id ? 'Saving...' : 'Mark submitted'}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                  {(order.items || []).map((item, index) => (
                    <span key={index} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                      {item.qty}x {item.type}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Submitted</h2>
            <p className="text-sm text-slate-500">Orders already returned by the worker.</p>
          </div>

          <div className="mt-5 space-y-3">
            {submittedOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No submitted orders yet.
              </div>
            ) : submittedOrders.map((order) => (
              <div key={order._id} className="rounded-2xl border border-slate-200 p-4 shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-bold text-slate-900">Bill #{order.billNo}</div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">{order.status}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Worker submitted</span>
                    </div>
                    <div className="mt-2 text-sm text-slate-600">
                      Customer: {order.customerId?.name || 'Unknown'}{order.customerId?.phone ? ` · ${order.customerId.phone}` : ''}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      Submitted at: {order.workerSubmittedAt ? formatDate(order.workerSubmittedAt) : 'N/A'}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-xl bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-500"
                  >
                    Submitted
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                  {(order.items || []).map((item, index) => (
                    <span key={index} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                      {item.qty}x {item.type}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default WorkerProfileView;