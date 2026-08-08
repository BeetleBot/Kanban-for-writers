import React, { useState } from 'react';
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Palette,
  Copy,
  Trash2,
  Layers,
} from 'lucide-react';
import { Subsection, SceneCard, DraggedItem, DropTarget } from '../types';
import { InlineEdit } from './InlineEdit';
import { SceneCardComponent } from './SceneCard';
import { DropIndicator } from './DropIndicator';

interface SubsectionBlockProps {
  subsection: Subsection;
  sectionId: string;
  onUpdateHeading: (newHeading: string) => void;
  onUpdateDescription: (newDesc: string) => void;
  onUpdateColor: (color: string) => void;
  onToggleCollapse: () => void;
  onAddCard: () => void;
  onDuplicate: () => void;
  onDelete: () => void;

  // Card Level Callbacks
  onUpdateCardHeading: (cardId: string, newHeading: string) => void;
  onUpdateCardDescription: (cardId: string, newDesc: string) => void;
  onToggleCardComplete: (cardId: string) => void;
  onOpenCardDetails: (card: SceneCard) => void;
  onDuplicateCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCardToSectionDirect: (cardId: string) => void;

  // Drag State
  draggedItem: DraggedItem | null;
  dropTarget: DropTarget | null;

  // Drag Event Handlers
  onSubsectionDragStart: (e: React.DragEvent) => void;
  onSubsectionDragEnd: (e: React.DragEvent) => void;
  onCardDragStart: (e: React.DragEvent, card: SceneCard) => void;
  onCardDragEnd: (e: React.DragEvent) => void;
  onDragOverSubsection: (e: React.DragEvent, targetIndex: number, position?: 'inside' | 'before' | 'after') => void;
  onDragOverCardSlot: (e: React.DragEvent, cardIndex: number) => void;
}

const SUBSECTION_COLORS = [
  { name: 'Blue', key: 'blue', border: 'border-blue-300 dark:border-blue-800', bg: 'bg-blue-50/50 dark:bg-blue-950/20', headerBg: 'bg-blue-100/70 dark:bg-blue-900/40 text-blue-900 dark:text-blue-100' },
  { name: 'Violet', key: 'violet', border: 'border-violet-300 dark:border-violet-800', bg: 'bg-violet-50/50 dark:bg-violet-950/20', headerBg: 'bg-violet-100/70 dark:bg-violet-900/40 text-violet-900 dark:text-violet-100' },
  { name: 'Emerald', key: 'emerald', border: 'border-emerald-300 dark:border-emerald-800', bg: 'bg-emerald-50/50 dark:bg-emerald-950/20', headerBg: 'bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-100' },
  { name: 'Rose', key: 'rose', border: 'border-rose-300 dark:border-rose-800', bg: 'bg-rose-50/50 dark:bg-rose-950/20', headerBg: 'bg-rose-100/70 dark:bg-rose-900/40 text-rose-900 dark:text-rose-100' },
  { name: 'Amber', key: 'amber', border: 'border-amber-300 dark:border-amber-800', bg: 'bg-amber-50/50 dark:bg-amber-950/20', headerBg: 'bg-amber-100/70 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100' },
  { name: 'Sky', key: 'sky', border: 'border-sky-300 dark:border-sky-800', bg: 'bg-sky-50/50 dark:bg-sky-950/20', headerBg: 'bg-sky-100/70 dark:bg-sky-900/40 text-sky-900 dark:text-sky-100' },
];

export const SubsectionBlock: React.FC<SubsectionBlockProps> = ({
  subsection,
  sectionId,
  onUpdateHeading,
  onUpdateDescription,
  onUpdateColor,
  onToggleCollapse,
  onAddCard,
  onDuplicate,
  onDelete,
  onUpdateCardHeading,
  onUpdateCardDescription,
  onToggleCardComplete,
  onOpenCardDetails,
  onDuplicateCard,
  onDeleteCard,
  onMoveCardToSectionDirect,
  draggedItem,
  dropTarget,
  onSubsectionDragStart,
  onSubsectionDragEnd,
  onCardDragStart,
  onCardDragEnd,
  onDragOverSubsection,
  onDragOverCardSlot,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const currentColorConfig =
    SUBSECTION_COLORS.find((c) => c.key === subsection.color) || SUBSECTION_COLORS[0];

  const isDraggingThisSubsection =
    draggedItem?.type === 'SUBSECTION' && draggedItem.id === subsection.id;

  const isCardDropTargetHere =
    dropTarget?.sectionId === sectionId &&
    dropTarget?.subsectionId === subsection.id &&
    draggedItem?.type === 'CARD';

  return (
    <div
      draggable
      onDragStart={onSubsectionDragStart}
      onDragEnd={onSubsectionDragEnd}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDragOverSubsection(e, subsection.cards.length, 'inside');
      }}
      className={`relative my-3 rounded-xl border ${currentColorConfig.border} ${currentColorConfig.bg} transition-all duration-150 ${
        isDraggingThisSubsection ? 'opacity-40 ring-2 ring-indigo-500 shadow-lg' : 'shadow-xs'
      }`}
    >
      {/* Subsection Header */}
      <div
        className={`flex items-center justify-between p-2 rounded-t-xl ${currentColorConfig.headerBg} border-b border-slate-200/50 dark:border-slate-800/50 gap-2`}
      >
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {/* Subsection Drag Handle */}
          <div
            className="cursor-grab active:cursor-grabbing p-0.5 text-slate-400 hover:text-indigo-600 rounded transition-colors shrink-0"
            title="Drag to reorder Subsection"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </div>

          {/* Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-0.5 text-slate-600 dark:text-slate-300 hover:bg-black/5 rounded shrink-0"
          >
            {subsection.isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Double-Click Editable Subsection Heading */}
          <div className="flex-1 min-w-0">
            <InlineEdit
              value={subsection.heading}
              onSave={onUpdateHeading}
              placeholder="Subsection Heading (double click)"
              type="heading"
              textClassName="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate"
            />
          </div>

          {/* Card Count Badge */}
          <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 shrink-0">
            {subsection.cards.length}
          </span>
        </div>

        {/* Action Options */}
        <div className="relative flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onAddCard}
            className="p-1 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/60 rounded flex items-center gap-1 text-[11px] font-medium"
            title="Add Card to Subsection"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Card</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-slate-600 hover:bg-white/60 dark:hover:bg-slate-800/60 rounded"
            title="Subsection options"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-7 z-40 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Palette className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Change Theme Color</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showColorPicker && (
                  <div className="p-2 border-y border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 grid grid-cols-3 gap-1.5">
                    {SUBSECTION_COLORS.map((col) => (
                      <button
                        key={col.key}
                        type="button"
                        onClick={() => {
                          onUpdateColor(col.key);
                          setShowColorPicker(false);
                          setShowMenu(false);
                        }}
                        className={`px-2 py-1 text-[10px] rounded font-semibold text-center border ${col.border} ${col.headerBg}`}
                      >
                        {col.name}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onDuplicate();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Duplicate Subsection</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onDelete();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Subsection</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Subsection Description (Double Click Editable) */}
      {!subsection.isCollapsed && (
        <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/30">
          <InlineEdit
            value={subsection.description}
            onSave={onUpdateDescription}
            placeholder="Subsection Description (double click)"
            multiline
            type="description"
            textClassName="text-[11px] text-slate-600 dark:text-slate-300 leading-normal"
          />
        </div>
      )}

      {/* Cards List in Subsection */}
      {!subsection.isCollapsed && (
        <div className="p-2.5 space-y-2.5 min-h-[50px]">
          {/* Top Drop Indicator inside subsection */}
          {isCardDropTargetHere && dropTarget.index === 0 && (
            <DropIndicator
              isActive={true}
              type="CARD"
              label={`Insert at top of ${subsection.heading || 'Subsection'}`}
            />
          )}

          {subsection.cards.map((card, idx) => {
            const isCardDragging =
              draggedItem?.type === 'CARD' && draggedItem.id === card.id;

            return (
              <React.Fragment key={card.id}>
                <SceneCardComponent
                  card={card}
                  sectionId={sectionId}
                  subsectionId={subsection.id}
                  onUpdateHeading={(h) => onUpdateCardHeading(card.id, h)}
                  onUpdateDescription={(d) => onUpdateCardDescription(card.id, d)}
                  onToggleComplete={() => onToggleCardComplete(card.id)}
                  onOpenDetails={() => onOpenCardDetails(card)}
                  onDuplicate={() => onDuplicateCard(card.id)}
                  onDelete={() => onDeleteCard(card.id)}
                  onMoveToSectionDirect={() => onMoveCardToSectionDirect(card.id)}
                  onDragStart={(e) => onCardDragStart(e, card)}
                  onDragEnd={onCardDragEnd}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDragOverCardSlot(e, idx);
                  }}
                  isDragging={isCardDragging}
                />

                {/* Drop Indicator after card idx */}
                {isCardDropTargetHere && dropTarget.index === idx + 1 && (
                  <DropIndicator
                    isActive={true}
                    type="CARD"
                    label={`Insert card here in ${subsection.heading || 'Subsection'}`}
                  />
                )}
              </React.Fragment>
            );
          })}

          {/* Empty state or drag target prompt */}
          {subsection.cards.length === 0 && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDragOverSubsection(e, 0, 'inside');
              }}
              onClick={onAddCard}
              className={`p-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-lg text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all ${
                isCardDropTargetHere ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60' : ''
              }`}
            >
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {isCardDropTargetHere
                  ? `Drop Scene Card into ${subsection.heading || 'Subsection'}`
                  : 'No scene cards in this subsection yet.'}
              </span>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 inline-block font-semibold">
                + Add Scene Card to Subsection
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
