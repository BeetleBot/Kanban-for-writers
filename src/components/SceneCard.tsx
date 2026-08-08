import React from 'react';
import {
  GripVertical,
  CheckCircle2,
  Circle,
  MoreVertical,
  Maximize2,
  Copy,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { SceneCard as SceneCardType } from '../types';
import { InlineEdit } from './InlineEdit';

interface SceneCardProps {
  card: SceneCardType;
  sectionId: string;
  subsectionId?: string; // undefined if in section directCards
  onUpdateHeading: (newHeading: string) => void;
  onUpdateDescription: (newDesc: string) => void;
  onToggleComplete: () => void;
  onOpenDetails: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveToSectionDirect?: () => void;
  // Drag handlers
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  isDragging?: boolean;
}

export const SceneCardComponent: React.FC<SceneCardProps> = ({
  card,
  sectionId,
  subsectionId,
  onUpdateHeading,
  onUpdateDescription,
  onToggleComplete,
  onOpenDetails,
  onDuplicate,
  onDelete,
  onMoveToSectionDirect,
  onDragStart,
  onDragEnd,
  onDragOver,
  isDragging = false,
}) => {
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      className={`group relative bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-lg p-2.5 shadow-xs transition-all duration-150 ${
        isDragging ? 'opacity-40 scale-[0.98] ring-2 ring-indigo-500' : ''
      } ${card.completed ? 'bg-slate-50/80 dark:bg-slate-900/60 opacity-75' : ''}`}
    >
      {/* Header Bar: Drag Handle, Completion Checkbox, Card Actions */}
      <div className="flex items-center justify-between gap-1 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Drag Handle */}
          <div
            className="cursor-grab active:cursor-grabbing p-0.5 text-slate-300 dark:text-slate-600 hover:text-indigo-600 rounded transition-colors"
            title="Drag card"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </div>

          {/* Complete Toggle Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete();
            }}
            className="text-slate-400 hover:text-emerald-600 dark:text-slate-500 dark:hover:text-emerald-400 transition-colors"
            title={card.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            {card.completed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
            ) : (
              <Circle className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Card Actions Menu */}
        <div className="relative flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails();
            }}
            className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            title="Open details"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            title="Options"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                }}
              />
              <div className="absolute right-0 top-7 z-40 w-44 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 py-1 text-xs text-slate-700 dark:text-slate-200">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onOpenDetails();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Card Details</span>
                </button>

                {subsectionId && onMoveToSectionDirect && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      onMoveToSectionDirect();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 text-indigo-600 dark:text-indigo-400"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Move to Section Root</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onDuplicate();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Duplicate Card</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onDelete();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Card</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Double-Click Editable Heading */}
      <div className="mb-1">
        <InlineEdit
          value={card.heading}
          onSave={onUpdateHeading}
          placeholder="Card Heading (double click)"
          type="heading"
          textClassName={`font-medium text-xs leading-snug text-slate-900 dark:text-slate-100 ${
            card.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
          }`}
        />
      </div>

      {/* Double-Click Editable Description */}
      <div>
        <InlineEdit
          value={card.description}
          onSave={onUpdateDescription}
          placeholder="Card Description (double click)"
          multiline
          type="description"
          textClassName="text-[11px] text-slate-500 dark:text-slate-400 leading-snug"
        />
      </div>
    </div>
  );
};
