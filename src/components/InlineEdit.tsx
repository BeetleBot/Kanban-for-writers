import React, { useState, useEffect, useRef } from 'react';
import { Pencil, Check, X } from 'lucide-react';

interface InlineEditProps {
  value: string;
  onSave: (newValue: string) => void;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  textClassName?: string;
  label?: string;
  type?: 'heading' | 'description';
}

export const InlineEdit: React.FC<InlineEditProps> = ({
  value,
  onSave,
  placeholder = 'Double click to edit...',
  multiline = false,
  className = '',
  textClassName = '',
  label,
  type = 'heading',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if ('select' in inputRef.current) {
        inputRef.current.select();
      }
    }
  }, [isEditing]);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onSave(trimmed || placeholder);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleCancel();
    } else if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Enter' && multiline && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  if (isEditing) {
    return (
      <div
        className={`relative group border border-indigo-400 dark:border-indigo-500 rounded-md p-1.5 bg-white dark:bg-slate-900 shadow-sm transition-all ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={3}
            className="w-full text-xs text-slate-800 dark:text-slate-100 bg-transparent border-0 focus:outline-none focus:ring-0 resize-y"
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-slate-800 dark:text-slate-100 ${textClassName}`}
          />
        )}
        <div className="flex items-center justify-between gap-1 mt-1 pt-1 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">
          <span>
            {multiline ? 'Ctrl+Enter to save • Esc to cancel' : 'Enter to save • Esc to cancel'}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCancel}
              className="p-1 text-slate-500 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Cancel (Esc)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-2 py-0.5 bg-indigo-600 text-white rounded font-medium flex items-center gap-1 hover:bg-indigo-700 shadow-xs"
              title="Save"
            >
              <Check className="w-3 h-3" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDoubleClick={handleStartEdit}
      title="Double click to edit heading/description"
      className={`group/edit relative cursor-pointer rounded transition-all hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 p-1 -m-1 flex items-start justify-between gap-1.5 ${className}`}
    >
      <div className="flex-1 min-w-0">
        {value ? (
          <span className={`block break-words ${textClassName}`}>
            {value}
          </span>
        ) : (
          <span className="italic text-slate-400 dark:text-slate-500 text-xs">
            {placeholder}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={handleStartEdit}
        className="opacity-0 group-hover/edit:opacity-100 transition-opacity p-1 text-slate-400 hover:text-indigo-600 rounded"
        title="Double-click or click to edit"
      >
        <Pencil className="w-3 h-3" />
      </button>
    </div>
  );
};
