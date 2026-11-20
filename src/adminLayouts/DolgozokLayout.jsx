import React from 'react';
import { useWorkers } from '../hooks/useWorkers';
import WorkerModal from './WorkerModal';
import {
  Search,
  UserPlus,
  RefreshCw,
  Users,
  Shield,
  Briefcase,
  Pencil,
  Trash2,
} from 'lucide-react';

export default function DolgozokLayout({ session }) {
  const {
    workers,
    totalCount,
    roles,
    loading,
    saving,
    error,
    searchQuery,
    setSearchQuery,
    selectedRole,
    setSelectedRole,
    isModalOpen,
    editingWorker,
    openModal,
    closeModal,
    saveWorker,
    deleteWorker,
    refreshWorkers,
  } = useWorkers(session);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
        
        {/* Fix felső vezérlő sáv (shrink-0 gondoskodik róla, hogy ne nyomódjon össze) */}
        <div className="mb-4 flex shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Dolgozók kezelése</h2>
            <p className="text-xs text-gray-500">Összesen {totalCount} regisztrált kolléga</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Keresés név alapján..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Minden csapat / beosztás</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <button
              onClick={refreshWorkers}
              title="Lista frissítése"
              className="rounded-xl border border-gray-200 bg-white p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin text-blue-600' : ''} />
            </button>

            <button
              type="button"
              onClick={() => openModal(null)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700"
            >
              <UserPlus size={17} />
              <span>Új dolgozó</span>
            </button>
          </div>
        </div>

        {/* Hibaüzenet */}
        {error && (
          <div className="mb-4 shrink-0 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* Görgethető lista ablak (flex-1 min-h-0 overflow-y-auto) */}
        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : workers.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center p-6 text-center">
              <Users size={32} className="mb-2 text-gray-300" />
              <p className="text-sm font-medium text-gray-500">Nincs a keresésnek megfelelő dolgozó.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200/80">
              {workers.map((worker) => {
                const isAdmin = worker.displayRole?.toLowerCase() === 'admin';
                return (
                  <div
                    key={worker.id}
                    className={`flex items-center justify-between px-5 py-3.5 transition ${worker.theme.row}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${worker.theme.avatar} ${
                          worker.isDagasztó ? 'ring-2 ring-gray-400/40 ring-offset-1' : ''
                        }`}
                      >
                        {worker.nev.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className={`text-gray-800 ${worker.isDagasztó ? 'font-bold' : 'font-medium'}`}>
                          {worker.nev}
                        </p>
                        <p className="text-xs text-gray-500">
                          PIN kód: <span className="font-mono font-semibold text-gray-700">{worker.pin_kod || 'Nincs'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          isAdmin
                            ? 'border border-blue-200 bg-white text-blue-600'
                            : 'border border-gray-200/80 bg-white/80 text-gray-600'
                        }`}
                      >
                        {isAdmin ? <Shield size={13} /> : <Briefcase size={13} />}
                        {worker.displayRole}
                      </span>

                      <div className="flex items-center gap-1 border-l border-gray-200/70 pl-2">
                        <button
                          onClick={() => openModal(worker)}
                          title="Szerkesztés"
                          className="rounded-lg p-1.5 text-gray-400 transition hover:bg-white hover:text-blue-600"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteWorker(worker.id, worker.nev)}
                          title="Törlés"
                          className="rounded-lg p-1.5 text-gray-400 transition hover:bg-white hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <WorkerModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={saveWorker}
        worker={editingWorker}
        saving={saving}
      />
    </div>
  );
}
