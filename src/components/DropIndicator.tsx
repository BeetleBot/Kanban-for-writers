import React from 'react';
import { ArrowDown, Layers, MoveRight, PlusCircle } from 'lucide-react';
import { DragObjectType } from '../types';

interface DropIndicatorProps {
  isActive: boolean;
  type: DragObjectType;
  label?: string;
  variant?: 'line' | 'zone' | 'column';
  className?: string;
}

export const DropIndicator: React.FC<DropIndicatorProps> = ({
  isActive,
  type,
  label,
  variant = 'line',
  className = '',
}) => {
  if (!isActive) return null;

  if (variant === 'column') {
    return (
      <div className={`flex flex-col items-center justify-center p-6 border-2 border-dashed border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 rounded-2xl min-w-[320px] h-[500px] animate-pulse transition-all shadow-lg ${className}`}>
        <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center mb-3 shadow-md">
          <MoveRight className="w-6 h-6 animate-bounce" />
        </div>
        <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
          {label || 'Move Section Here'}
        </span>
        <span className="text-xs text-indigo-500 dark:text-indigo-400 mt-1">
          Drop column to reorder Tier-1 Sections
        </span>
      </div>
    );
  }

  if (variant === 'zone') {
    return (
      <div className={`p-3 my-1.5 border-2 border-dashed border-indigo-400 dark:border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 rounded-xl flex items-center justify-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold text-xs shadow-xs transition-all animate-pulse ${className}`}>
        {type === 'SUBSECTION' ? (
          <Layers className="w-4 h-4 text-indigo-600" />
        ) : (
          <PlusCircle className="w-4 h-4 text-indigo-600" />
        )}
        <span>{label || 'Drop Item Into This Target'}</span>
      </div>
    );
  }

  // Standard drop line indicator
  return (
    <div className={`relative my-1.5 py-1 z-20 ${className}`}>
      <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-full shadow-md animate-pulse relative flex items-center justify-center">
        <div className="absolute -left-1 w-3 h-3 bg-indigo-600 rounded-full border-2 border-white dark:border-slate-900 shadow-xs" />
        <div className="absolute -right-1 w-3 h-3 bg-purple-600 rounded-full border-2 border-white dark:border-slate-900 shadow-xs" />
        {label && (
          <span className="px-2.5 py-0.5 text-[10px] font-bold text-white bg-indigo-600 rounded-full shadow-md flex items-center gap-1 border border-indigo-400 whitespace-nowrap">
            <ArrowDown className="w-3 h-3 animate-bounce" />
            {label}
          </span>
        )}
      </div>
    </div>
  );
};
