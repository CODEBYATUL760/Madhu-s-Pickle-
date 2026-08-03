import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit3, Trash2 } from 'lucide-react';
import { Category } from '../../types/index';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

export const CategoriesModule: React.FC = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Category>>({ name: '', code: '', description: '' });

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => setCategories(data))
      .catch((e) => console.error(e));
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-7 h-7 text-amber-500" /> Pickle Categories
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Organize products into Vegetarian, Non-Vegetarian, Powders & Chutney categories.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">{cat.code}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {cat.productCount} SKUs
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{cat.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{cat.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
