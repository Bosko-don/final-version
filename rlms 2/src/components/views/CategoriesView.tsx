import React, { useState } from 'react';
import { FolderKanban, Plus, BookOpen, Edit2, X } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const CategoriesView: React.FC = () => {
  const { categories, addCategory, books, currentUser } = useLibrary();
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    color: '#0B4F8C',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) return;
    addCategory(formData);
    setModalOpen(false);
    setFormData({ name: '', code: '', description: '', color: '#0B4F8C' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-[#0B4F8C]" />
            Book Categories & Classification
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Organize catalog inventory across academic subjects and domain departments
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Grid / Empty State */}
      {categories.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#0B4F8C] flex items-center justify-center mx-auto">
            <FolderKanban className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">No Categories Created</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No classification categories exist yet. Add a category to organize books by academic subject.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Category</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
          const bookCount = books.filter((b) => b.category === cat.name).reduce((acc, b) => acc + b.totalCopies, 0);
          return (
            <div
              key={cat.id}
              className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm shadow-md"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.code}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">{cat.name}</h3>
                    <p className="text-[10px] text-slate-400 font-mono">Code: {cat.code}</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-700">
                  {bookCount} Copies
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed min-h-[36px]">{cat.description}</p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  {books.filter((b) => b.category === cat.name).length} Titles
                </span>
                <span className="w-3 h-3 rounded-full border border-slate-200" style={{ backgroundColor: cat.color }} />
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Add Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-[#0B4F8C] text-white flex items-center justify-between">
              <h2 className="text-sm font-bold">Add New Book Category</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Biological Sciences"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Code *</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. BIO"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold uppercase outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Theme Badge Color</label>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 rounded-xl cursor-pointer border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief summary of domain topics covered..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-[#0B4F8C] text-white text-xs font-bold shadow-md">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
