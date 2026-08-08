import React from 'react';
import {
  Kanban,
  Plus,
  Undo2,
  Redo2,
  RotateCcw,
  Search,
  Download,
  Upload,
  Layout,
  Filter,
  Layers,
  Sparkles,
} from 'lucide-react';
import { TEMPLATES } from '../data/initialData';

interface HeaderProps {
  boardTitle: string;
  boardDescription: string;
  totalSections: number;
  totalSubsections: number;
  totalCards: number;
  completedCards: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterPriority: string;
  onFilterPriorityChange: (priority: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAddSection: () => void;
  onSelectTemplate: (templateId: string) => void;
  onResetBoard: () => void;
  onExportJSON: () => void;
  onImportJSON: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  boardTitle,
  boardDescription,
  totalSections,
  totalSubsections,
  totalCards,
  completedCards,
  searchQuery,
  onSearchChange,
  filterPriority,
  onFilterPriorityChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddSection,
  onSelectTemplate,
  onResetBoard,
  onExportJSON,
  onImportJSON,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-2xs transition-colors">
      <div className="max-w-full px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Branding & Board Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Kanban className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                {boardTitle}
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md border border-indigo-200 dark:border-indigo-800 uppercase tracking-wide">
                2-Tier Kanban
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl truncate">
              {boardDescription}
            </p>
          </div>
        </div>

        {/* Center: Quick Stats Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs">
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>
              <strong>{totalSections}</strong> Tier-1 Sections
            </span>
          </div>
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5 shrink-0">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span>
              <strong>{totalSubsections}</strong> Subsections
            </span>
          </div>
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5 shrink-0">
            <span>
              <strong>{totalCards}</strong> Scene Cards ({completedCards} done)
            </span>
          </div>
        </div>

        {/* Right: Actions, Search, Templates & History Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search cards..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg w-36 sm:w-44 focus:w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-1" />
            <select
              value={filterPriority}
              onChange={(e) => onFilterPriorityChange(e.target.value)}
              className="bg-transparent border-0 text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent Only</option>
              <option value="high">High / Urgent</option>
              <option value="incomplete">Incomplete Only</option>
            </select>
          </div>

          {/* Template Switcher */}
          <div className="relative flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/60 p-1 rounded-lg border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
            <Layout className="w-3.5 h-3.5 text-indigo-500 ml-1" />
            <select
              onChange={(e) => {
                if (e.target.value) {
                  onSelectTemplate(e.target.value);
                  e.target.value = '';
                }
              }}
              className="bg-transparent border-0 text-xs text-indigo-900 dark:text-indigo-200 font-bold focus:outline-none cursor-pointer pr-1"
              defaultValue=""
            >
              <option value="" disabled>
                Presets / Templates
              </option>
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Undo / Redo */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-700 rounded transition-colors"
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-700 rounded transition-colors"
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Export / Import / Reset */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onExportJSON}
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
              title="Export Board as JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
              title="Import Board from JSON"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={onImportJSON}
              className="hidden"
            />

            <button
              type="button"
              onClick={onResetBoard}
              className="p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
              title="Reset Board to Default Sample"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Action: Add Section */}
          <button
            type="button"
            onClick={onAddSection}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Section</span>
          </button>
        </div>
      </div>
    </header>
  );
};
