import React, { useState } from 'react';
import {
  GripHorizontal,
  ChevronDown,
  ChevronRight,
  Plus,
  MoreVertical,
  Layers,
  Palette,
  Copy,
  Trash2,
  ArrowLeft,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { Section, Subsection, SceneCard, DraggedItem, DropTarget } from '../types';
import { InlineEdit } from './InlineEdit';
import { SceneCardComponent } from './SceneCard';
import { SubsectionBlock } from './SubsectionBlock';
import { DropIndicator } from './DropIndicator';

interface SectionColumnProps {
  section: Section;
  sectionIndex: number;
  totalSections: number;
  onUpdateHeading: (newHeading: string) => void;
  onUpdateDescription: (newDesc: string) => void;
  onUpdateColor: (color: string) => void;
  onToggleCollapse: () => void;
  onAddDirectCard: () => void;
  onAddSubsection: () => void;
  onMoveSectionLeft: () => void;
  onMoveSectionRight: () => void;
  onDuplicateSection: () => void;
  onDeleteSection: () => void;

  // Subsection Callbacks
  onUpdateSubsectionHeading: (subId: string, newHeading: string) => void;
  onUpdateSubsectionDescription: (subId: string, newDesc: string) => void;
  onUpdateSubsectionColor: (subId: string, color: string) => void;
  onToggleSubsectionCollapse: (subId: string) => void;
  onAddCardToSubsection: (subId: string) => void;
  onDuplicateSubsection: (subId: string) => void;
  onDeleteSubsection: (subId: string) => void;

  // Card Callbacks
  onUpdateCardHeading: (cardId: string, newHeading: string, subId?: string) => void;
  onUpdateCardDescription: (cardId: string, newDesc: string, subId?: string) => void;
  onToggleCardComplete: (cardId: string, subId?: string) => void;
  onOpenCardDetails: (card: SceneCard) => void;
  onDuplicateCard: (cardId: string, subId?: string) => void;
  onDeleteCard: (cardId: string, subId?: string) => void;
  onMoveCardToSectionDirect: (cardId: string, subId: string) => void;

  // Drag State
  draggedItem: DraggedItem | null;
  dropTarget: DropTarget | null;

  // Drag Event Handlers
  onSectionDragStart: (e: React.DragEvent) => void;
  onSectionDragEnd: (e: React.DragEvent) => void;
  onSubsectionDragStart: (e: React.DragEvent, sub: Subsection) => void;
  onSubsectionDragEnd: (e: React.DragEvent) => void;
  onCardDragStart: (e: React.DragEvent, card: SceneCard, subId?: string) => void;
  onCardDragEnd: (e: React.DragEvent) => void;

  // Drag Over Handlers
  onDragOverSectionHeader: (e: React.DragEvent) => void;
  onDragOverDirectCardsArea: (e: React.DragEvent, index: number) => void;
  onDragOverSubsectionSlot: (e: React.DragEvent, subId: string, index: number, position?: 'inside' | 'before' | 'after') => void;
  onDragOverBetweenSubsectionsSlot: (e: React.DragEvent, index: number) => void;
}

const SECTION_COLOR_SCHEMES: Record<
  string,
  { bg: string; border: string; headerBg: string; text: string; pill: string }
> = {
  indigo: { bg: 'bg-indigo-50/30 dark:bg-slate-900/80', border: 'border-indigo-200 dark:border-indigo-900/60', headerBg: 'bg-indigo-600 text-white', text: 'text-indigo-950 dark:text-indigo-100', pill: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200' },
  emerald: { bg: 'bg-emerald-50/30 dark:bg-slate-900/80', border: 'border-emerald-200 dark:border-emerald-900/60', headerBg: 'bg-emerald-600 text-white', text: 'text-emerald-950 dark:text-emerald-100', pill: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200' },
  amber: { bg: 'bg-amber-50/30 dark:bg-slate-900/80', border: 'border-amber-200 dark:border-amber-900/60', headerBg: 'bg-amber-600 text-white', text: 'text-amber-950 dark:text-amber-100', pill: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200' },
  rose: { bg: 'bg-rose-50/30 dark:bg-slate-900/80', border: 'border-rose-200 dark:border-rose-900/60', headerBg: 'bg-rose-600 text-white', text: 'text-rose-950 dark:text-rose-100', pill: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200' },
  sky: { bg: 'bg-sky-50/30 dark:bg-slate-900/80', border: 'border-sky-200 dark:border-sky-900/60', headerBg: 'bg-sky-600 text-white', text: 'text-sky-950 dark:text-sky-100', pill: 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-200' },
  purple: { bg: 'bg-purple-50/30 dark:bg-slate-900/80', border: 'border-purple-200 dark:border-purple-900/60', headerBg: 'bg-purple-600 text-white', text: 'text-purple-950 dark:text-purple-100', pill: 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200' },
};

export const SectionColumn: React.FC<SectionColumnProps> = ({
  section,
  sectionIndex,
  totalSections,
  onUpdateHeading,
  onUpdateDescription,
  onUpdateColor,
  onToggleCollapse,
  onAddDirectCard,
  onAddSubsection,
  onMoveSectionLeft,
  onMoveSectionRight,
  onDuplicateSection,
  onDeleteSection,
  onUpdateSubsectionHeading,
  onUpdateSubsectionDescription,
  onUpdateSubsectionColor,
  onToggleSubsectionCollapse,
  onAddCardToSubsection,
  onDuplicateSubsection,
  onDeleteSubsection,
  onUpdateCardHeading,
  onUpdateCardDescription,
  onToggleCardComplete,
  onOpenCardDetails,
  onDuplicateCard,
  onDeleteCard,
  onMoveCardToSectionDirect,
  draggedItem,
  dropTarget,
  onSectionDragStart,
  onSectionDragEnd,
  onSubsectionDragStart,
  onSubsectionDragEnd,
  onCardDragStart,
  onCardDragEnd,
  onDragOverSectionHeader,
  onDragOverDirectCardsArea,
  onDragOverSubsectionSlot,
  onDragOverBetweenSubsectionsSlot,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const scheme = SECTION_COLOR_SCHEMES[section.color || 'indigo'] || SECTION_COLOR_SCHEMES.indigo;

  const isDraggingThisSection =
    draggedItem?.type === 'SECTION' && draggedItem.id === section.id;

  const totalCardsInSection =
    section.directCards.length +
    section.subsections.reduce((sum, s) => sum + s.cards.length, 0);

  const isDirectCardDropTarget =
    dropTarget?.sectionId === section.id &&
    dropTarget?.subsectionId === undefined &&
    draggedItem?.type === 'CARD';

  return (
    <div
      className={`flex flex-col w-[340px] min-w-[340px] max-w-[360px] rounded-2xl border ${scheme.border} ${scheme.bg} shadow-sm transition-all duration-150 relative ${
        isDraggingThisSection ? 'opacity-30 scale-[0.98] ring-2 ring-indigo-500' : ''
      }`}
    >
      {/* Section Header */}
      <div
        draggable
        onDragStart={onSectionDragStart}
        onDragEnd={onSectionDragEnd}
        onDragOver={onDragOverSectionHeader}
        className={`p-3 rounded-t-2xl ${scheme.headerBg} flex flex-col gap-1.5 shadow-xs select-none`}
      >
        {/* Top Handle & Toolbar */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            {/* Section Drag Handle */}
            <div
              className="cursor-grab active:cursor-grabbing p-1 bg-white/20 hover:bg-white/30 rounded text-white transition-colors"
              title="Drag section"
            >
              <GripHorizontal className="w-3.5 h-3.5" />
            </div>

            {/* Collapse Toggle */}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1 hover:bg-white/20 rounded text-white"
            >
              {section.isCollapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="relative flex items-center gap-1">
            <span className="px-2 py-0.5 text-[11px] font-bold bg-white/25 text-white rounded-full">
              {totalCardsInSection} {totalCardsInSection === 1 ? 'card' : 'cards'}
            </span>

            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-white hover:bg-white/20 rounded"
              title="Section Menu"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Section Options Dropdown */}
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-8 z-40 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs text-slate-800 dark:text-slate-100">
                  <button
                    type="button"
                    onClick={() => onAddDirectCard()}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Add Direct Scene Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddSubsection()}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Add Tier-2 Subsection</span>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                  <button
                    type="button"
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Palette className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Section Accent Color</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showColorPicker && (
                    <div className="p-2 bg-slate-50 dark:bg-slate-900 border-y border-slate-100 dark:border-slate-700 grid grid-cols-3 gap-1">
                      {Object.keys(SECTION_COLOR_SCHEMES).map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            onUpdateColor(col);
                            setShowColorPicker(false);
                            setShowMenu(false);
                          }}
                          className={`px-2 py-1 text-[10px] rounded font-bold capitalize text-white ${
                            SECTION_COLOR_SCHEMES[col].headerBg
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                  {sectionIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onMoveSectionLeft();
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                      <span>Move Section Left</span>
                    </button>
                  )}

                  {sectionIndex < totalSections - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onMoveSectionRight();
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      <span>Move Section Right</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      onDuplicateSection();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Duplicate Section</span>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      onDeleteSection();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Section</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Double-Click Editable Heading */}
        <InlineEdit
          value={section.heading}
          onSave={onUpdateHeading}
          placeholder="Section Heading (double click)"
          type="heading"
          textClassName="font-extrabold text-base tracking-tight text-white drop-shadow-xs"
        />

        {/* Double-Click Editable Description */}
        <InlineEdit
          value={section.description}
          onSave={onUpdateDescription}
          placeholder="Section Description (double click)"
          multiline
          type="description"
          textClassName="text-xs text-white/90 leading-normal"
        />
      </div>

      {/* Main Section Body */}
      {!section.isCollapsed && (
        <div className="p-3 flex-1 flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-220px)] scrollbar-thin">
          {/* AREA 1: DIRECT SCENE CARDS (Cards placed directly in section before any subsection) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDragOverDirectCardsArea(e, section.directCards.length);
            }}
            className="rounded-xl p-2.5 bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-indigo-500" />
                Direct Section Cards ({section.directCards.length})
              </span>
              <button
                type="button"
                onClick={onAddDirectCard}
                className="p-1 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded text-[11px] font-semibold flex items-center gap-1"
                title="Add card directly under Section"
              >
                <Plus className="w-3 h-3" />
                <span>Add Card</span>
              </button>
            </div>

            {/* Drop Indicator at top of direct cards */}
            {isDirectCardDropTarget && dropTarget.index === 0 && (
              <DropIndicator
                isActive={true}
                type="CARD"
                label={`Drop as Direct Card in ${section.heading}`}
              />
            )}

            {/* Direct Cards List */}
            <div className="space-y-2 min-h-[40px]">
              {section.directCards.map((card, idx) => {
                const isCardDragging =
                  draggedItem?.type === 'CARD' && draggedItem.id === card.id;

                return (
                  <React.Fragment key={card.id}>
                    <SceneCardComponent
                      card={card}
                      sectionId={section.id}
                      onUpdateHeading={(h) => onUpdateCardHeading(card.id, h)}
                      onUpdateDescription={(d) => onUpdateCardDescription(card.id, d)}
                      onToggleComplete={() => onToggleCardComplete(card.id)}
                      onOpenDetails={() => onOpenCardDetails(card)}
                      onDuplicate={() => onDuplicateCard(card.id)}
                      onDelete={() => onDeleteCard(card.id)}
                      onDragStart={(e) => onCardDragStart(e, card)}
                      onDragEnd={onCardDragEnd}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDragOverDirectCardsArea(e, idx);
                      }}
                      isDragging={isCardDragging}
                    />

                    {/* Drop Indicator after direct card idx */}
                    {isDirectCardDropTarget && dropTarget.index === idx + 1 && (
                      <DropIndicator
                        isActive={true}
                        type="CARD"
                        label={`Drop card into Direct Cards of ${section.heading}`}
                      />
                    )}
                  </React.Fragment>
                );
              })}

              {section.directCards.length === 0 && (
                <div
                  onClick={onAddDirectCard}
                  className={`p-3 border border-dashed border-slate-300 dark:border-slate-800 rounded-lg text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 transition-all ${
                    isDirectCardDropTarget ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60' : ''
                  }`}
                >
                  <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">
                    {isDirectCardDropTarget
                      ? 'Drop Card directly into Section Root'
                      : 'No direct cards. Click or drag to add.'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* AREA 2: SUBSECTIONS (Tier-2 Mini-Sections) */}
          <div className="mt-1 space-y-1">
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                Subsections ({section.subsections.length})
              </span>
              <button
                type="button"
                onClick={onAddSubsection}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Subsection</span>
              </button>
            </div>

            {/* Drop Indicator between top and first subsection */}
            {draggedItem?.type === 'SUBSECTION' &&
              dropTarget?.sectionId === section.id &&
              dropTarget?.index === 0 && (
                <DropIndicator
                  isActive={true}
                  type="SUBSECTION"
                  label={`Place Subsection at top of ${section.heading}`}
                />
              )}

            {section.subsections.map((sub, sIdx) => {
              const isBetweenSubDropTarget =
                dropTarget?.sectionId === section.id &&
                dropTarget?.index === sIdx + 1 &&
                draggedItem?.type === 'SUBSECTION';

              return (
                <React.Fragment key={sub.id}>
                  <SubsectionBlock
                    subsection={sub}
                    sectionId={section.id}
                    onUpdateHeading={(h) => onUpdateSubsectionHeading(sub.id, h)}
                    onUpdateDescription={(d) => onUpdateSubsectionDescription(sub.id, d)}
                    onUpdateColor={(c) => onUpdateSubsectionColor(sub.id, c)}
                    onToggleCollapse={() => onToggleSubsectionCollapse(sub.id)}
                    onAddCard={() => onAddCardToSubsection(sub.id)}
                    onDuplicate={() => onDuplicateSubsection(sub.id)}
                    onDelete={() => onDeleteSubsection(sub.id)}
                    onUpdateCardHeading={(cId, h) => onUpdateCardHeading(cId, h, sub.id)}
                    onUpdateCardDescription={(cId, d) => onUpdateCardDescription(cId, d, sub.id)}
                    onToggleCardComplete={(cId) => onToggleCardComplete(cId, sub.id)}
                    onOpenCardDetails={onOpenCardDetails}
                    onDuplicateCard={(cId) => onDuplicateCard(cId, sub.id)}
                    onDeleteCard={(cId) => onDeleteCard(cId, sub.id)}
                    onMoveCardToSectionDirect={(cId) => onMoveCardToSectionDirect(cId, sub.id)}
                    draggedItem={draggedItem}
                    dropTarget={dropTarget}
                    onSubsectionDragStart={(e) => onSubsectionDragStart(e, sub)}
                    onSubsectionDragEnd={onSubsectionDragEnd}
                    onCardDragStart={(e, card) => onCardDragStart(e, card, sub.id)}
                    onCardDragEnd={onCardDragEnd}
                    onDragOverSubsection={(e, tIndex, pos) =>
                      onDragOverSubsectionSlot(e, sub.id, tIndex, pos)
                    }
                    onDragOverCardSlot={(e, cIndex) =>
                      onDragOverSubsectionSlot(e, sub.id, cIndex)
                    }
                  />

                  {/* Drop Indicator between Subsections */}
                  {isBetweenSubDropTarget && (
                    <DropIndicator
                      isActive={true}
                      type="SUBSECTION"
                      label={`Move Subsection after ${sub.heading || 'Subsection'}`}
                    />
                  )}
                </React.Fragment>
              );
            })}

            {section.subsections.length === 0 && (
              <button
                type="button"
                onClick={onAddSubsection}
                className="w-full p-3 my-2 border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-center text-xs text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Layers className="w-4 h-4 text-indigo-500" />
                <span>+ Create First Subsection inside {section.heading}</span>
              </button>
            )}
          </div>

          {/* Bottom Add Subsection Button */}
          <button
            type="button"
            onClick={onAddSubsection}
            className="w-full py-2.5 px-3 mt-auto bg-white/80 dark:bg-slate-800/80 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Subsection to {section.heading}</span>
          </button>
        </div>
      )}
    </div>
  );
};
