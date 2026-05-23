import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWorkers, createWorker, updateWorker, toggleWorkerStatus } from './workerSlice';
import { UserPlus, Phone, Briefcase, UserCheck, UserX, X, Edit2, Loader2, ArrowRight } from 'lucide-react';

const WorkerListView = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: workers, loading, error } = useSelector((state) => state.workers);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    speciality: 'stitching',
    isActive: true
  });

  useEffect(() => {
    dispatch(fetchWorkers());
  }, [dispatch]);

  const openCreateModal = () => {
    setEditingWorker(null);
    setFormData({ name: '', phone: '', speciality: 'stitching', isActive: true });
    setIsModalOpen(true);
  };

  const openEditModal = (worker) => {
    setEditingWorker(worker);
    setFormData({
      name: worker.name,
      phone: worker.phone || '',
      speciality: worker.speciality,
      isActive: worker.isActive
    });
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (worker) => {
    await dispatch(toggleWorkerStatus(worker._id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingWorker) {
      await dispatch(updateWorker({ id: editingWorker._id, workerData: formData }));
    } else {
      await dispatch(createWorker(formData));
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">Karigar & Workers Registry</h1>
          <p className="text-sm text-slate-500 mt-1">Manage workshop tailoring staff, roles, and attendance status flags.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/10 hover:bg-brand-600 transition-all active:scale-98"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add New Karigar</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workers.map((worker) => (
            <div 
              key={worker._id} 
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/workers/${worker._id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/workers/${worker._id}`)}
              className={`relative rounded-2xl border bg-white p-5 shadow-sm transition-all hover:shadow-md ${
                !worker.isActive ? 'border-slate-200 bg-slate-50/60 opacity-75' : 'border-slate-200'
              }`}
            >
              <div className="absolute top-4 right-4 flex items-center gap-1">
                <button
                  onClick={() => openEditModal(worker)}
                  className="text-slate-400 hover:text-brand-500 p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Edit Master Registry"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleToggleStatus(worker)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    worker.isActive ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                  }`}
                  title={worker.isActive ? "Mark Inactive / Off-duty" : "Mark Active / On-duty"}
                >
                  {worker.isActive ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                </button>
              </div>

              <div className="space-y-1 pr-16">
                <h3 className="font-bold text-slate-900 text-lg truncate">{worker.name}</h3>
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                  worker.speciality === 'cutting' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                  worker.speciality === 'stitching' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                  'bg-purple-50 text-purple-700 border border-purple-100'
                }`}>
                  {worker.speciality === 'both' ? 'Cutting & Stitching' : `${worker.speciality} expert`}
                </span>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{worker.phone || 'No phone recorded'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="text-xs font-medium">
                    Status: <span className={worker.isActive ? 'text-emerald-600 font-bold' : 'text-slate-500 font-medium'}>
                      {worker.isActive ? 'Active (On Duty)' : 'Inactive (Off Duty)'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-brand-600">
                <span>Open worker profile</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-over Registration Panel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-md bg-white p-6 shadow-2xl flex flex-col animate-slide-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {editingWorker ? 'Update Karigar Profile' : 'Register New Karigar'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-5 mt-6">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name *</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10" 
                  placeholder="e.g., Ramesh Kumar"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Mobile Number</label>
                <input 
                  type="text" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10" 
                  placeholder="10-digit number"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Operational Speciality</label>
                <select 
                  value={formData.speciality} 
                  onChange={e => setFormData({...formData, speciality: e.target.value})} 
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-white text-sm outline-none focus:border-brand-500"
                >
                  <option value="stitching">Stitching (Karigar)</option>
                  <option value="cutting">Cutting (Master)</option>
                  <option value="both">Both (All-Rounder)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Available for Assignments</span>
                <input 
                  type="checkbox" 
                  checked={formData.isActive} 
                  onChange={e => setFormData({...formData, isActive: e.target.checked})} 
                  className="h-4 w-4 accent-brand-500 rounded cursor-pointer"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-auto">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 shadow-md shadow-brand-500/10">
                  Save Karigar Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerListView;