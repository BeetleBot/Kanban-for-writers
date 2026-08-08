import React, { useState, useEffect } from 'react';
import { Plus, Info, MoveRight, Layers, MousePointer2 } from 'lucide-react';
import {
  KanbanBoardData,
  Section,
  Subsection,
  SceneCard,
  DraggedItem,
  DropTarget,
} from '../types';
import { FILM_PRODUCTION_TEMPLATE, TEMPLATES } from '../data/initialData';
import { Header } from './Header';
import { SectionColumn } from './SectionColumn';
import { DropIndicator } from './DropIndicator';
import { CardDetailModal } from './CardDetailModal';

const LOCAL_STORAGE_KEY = 'kanban_2tier_board_v1';

export const KanbanBoard: React.FC = () => {
  // 1. Board State with History (Undo/Redo)
  const [boardHistory, setBoardHistory] = useState<KanbanBoardData[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.sections)) {
          return [parsed];
        }
      }
    } catch (e) {
      console.warn('Failed to parse local storage board:', e);
    }
    return [FILM_PRODUCTION_TEMPLATE];
  });

  const [historyIndex, setHistoryIndex] = useState(0);

  const currentBoard = boardHistory[historyIndex] || FILM_PRODUCTION_TEMPLATE;

  // Persist current board to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(currentBoard));
    } catch (e) {
      console.warn('Failed to save to local storage:', e);
    }
  }, [currentBoard]);

  // Helper to push new state into history
  const pushNewState = (newBoard: KanbanBoardData) => {
    const updatedHistory = boardHistory.slice(0, historyIndex + 1);
    updatedHistory.push(newBoard);
    // Limit history stack size to 30
    if (updatedHistory.length > 30) {
      updatedHistory.shift();
    }
    setBoardHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < boardHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  // 2. Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');

  // 3. Card Detail Modal State
  const [activeModalCard, setActiveModalCard] = useState<SceneCard | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 4. Drag and Drop Engine State
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  // -------------------------------------------------------------
  // BOARD EDITING HANDLERS
  // -------------------------------------------------------------

  // Add Section
  const handleAddSection = () => {
    const newSecId = `sec-${Date.now()}`;
    const colors = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'purple'];
    const color = colors[currentBoard.sections.length % colors.length];

    const newSection: Section = {
      id: newSecId,
      heading: `Section ${currentBoard.sections.length + 1}`,
      description: 'Double click to edit section description',
      color,
      isCollapsed: false,
      directCards: [],
      subsections: [],
    };

    pushNewState({
      ...currentBoard,
      sections: [...currentBoard.sections, newSection],
    });
  };

  // Update Section Heading/Description/Color
  const handleUpdateSectionHeading = (secId: string, newHeading: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId ? { ...s, heading: newHeading } : s
      ),
    });
  };

  const handleUpdateSectionDescription = (secId: string, newDesc: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId ? { ...s, description: newDesc } : s
      ),
    });
  };

  const handleUpdateSectionColor = (secId: string, color: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId ? { ...s, color } : s
      ),
    });
  };

  const handleToggleSectionCollapse = (secId: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId ? { ...s, isCollapsed: !s.isCollapsed } : s
      ),
    });
  };

  const handleMoveSection = (index: number, direction: 'left' | 'right') => {
    const newSections = [...currentBoard.sections];
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx >= 0 && targetIdx < newSections.length) {
      const [moved] = newSections.splice(index, 1);
      newSections.splice(targetIdx, 0, moved);
      pushNewState({
        ...currentBoard,
        sections: newSections,
      });
    }
  };

  const handleDuplicateSection = (secId: string) => {
    const sec = currentBoard.sections.find((s) => s.id === secId);
    if (!sec) return;

    const dupSec: Section = {
      ...sec,
      id: `sec-${Date.now()}`,
      heading: `${sec.heading} (Copy)`,
      directCards: sec.directCards.map((c) => ({
        ...c,
        id: `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      })),
      subsections: sec.subsections.map((sub) => ({
        ...sub,
        id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        cards: sub.cards.map((c) => ({
          ...c,
          id: `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        })),
      })),
    };

    const idx = currentBoard.sections.findIndex((s) => s.id === secId);
    const newSecs = [...currentBoard.sections];
    newSecs.splice(idx + 1, 0, dupSec);

    pushNewState({
      ...currentBoard,
      sections: newSecs,
    });
  };

  const handleDeleteSection = (secId: string) => {
    if (
      currentBoard.sections.length > 1 &&
      !window.confirm('Delete this section and all its contents?')
    ) {
      return;
    }
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.filter((s) => s.id !== secId),
    });
  };

  // Add Direct Scene Card to Section
  const handleAddDirectCard = (secId: string) => {
    const newCard: SceneCard = {
      id: `card-${Date.now()}`,
      heading: 'New Scene Card',
      description: 'Double click to edit description.',
      priority: 'medium',
      completed: false,
      createdAt: Date.now(),
    };

    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId
          ? { ...s, directCards: [...s.directCards, newCard] }
          : s
      ),
    });
  };

  // Add Subsection
  const handleAddSubsection = (secId: string) => {
    const newSub: Subsection = {
      id: `sub-${Date.now()}`,
      heading: 'New Subsection',
      description: 'Double click to edit subsection description',
      color: 'blue',
      cards: [],
    };

    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId
          ? { ...s, subsections: [...s.subsections, newSub] }
          : s
      ),
    });
  };

  // Subsection Level Updates
  const handleUpdateSubsectionHeading = (
    secId: string,
    subId: string,
    newHeading: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              subsections: sec.subsections.map((sub) =>
                sub.id === subId ? { ...sub, heading: newHeading } : sub
              ),
            }
          : sec
      ),
    });
  };

  const handleUpdateSubsectionDescription = (
    secId: string,
    subId: string,
    newDesc: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              subsections: sec.subsections.map((sub) =>
                sub.id === subId ? { ...sub, description: newDesc } : sub
              ),
            }
          : sec
      ),
    });
  };

  const handleUpdateSubsectionColor = (
    secId: string,
    subId: string,
    color: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              subsections: sec.subsections.map((sub) =>
                sub.id === subId ? { ...sub, color } : sub
              ),
            }
          : sec
      ),
    });
  };

  const handleToggleSubsectionCollapse = (secId: string, subId: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              subsections: sec.subsections.map((sub) =>
                sub.id === subId ? { ...sub, isCollapsed: !sub.isCollapsed } : sub
              ),
            }
          : sec
      ),
    });
  };

  const handleAddCardToSubsection = (secId: string, subId: string) => {
    const newCard: SceneCard = {
      id: `card-${Date.now()}`,
      heading: 'New Scene Card',
      description: 'Double click to edit card description.',
      priority: 'medium',
      completed: false,
      createdAt: Date.now(),
    };

    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) =>
        sec.id === secId
          ? {
              ...sec,
              subsections: sec.subsections.map((sub) =>
                sub.id === subId
                  ? { ...sub, cards: [...sub.cards, newCard] }
                  : sub
              ),
            }
          : sec
      ),
    });
  };

  const handleDuplicateSubsection = (secId: string, subId: string) => {
    const sec = currentBoard.sections.find((s) => s.id === secId);
    if (!sec) return;
    const sub = sec.subsections.find((s) => s.id === subId);
    if (!sub) return;

    const dupSub: Subsection = {
      ...sub,
      id: `sub-${Date.now()}`,
      heading: `${sub.heading} (Copy)`,
      cards: sub.cards.map((c) => ({
        ...c,
        id: `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      })),
    };

    const sIdx = sec.subsections.findIndex((s) => s.id === subId);
    const newSubs = [...sec.subsections];
    newSubs.splice(sIdx + 1, 0, dupSub);

    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId ? { ...s, subsections: newSubs } : s
      ),
    });
  };

  const handleDeleteSubsection = (secId: string, subId: string) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              subsections: s.subsections.filter((sub) => sub.id !== subId),
            }
          : s
      ),
    });
  };

  // Card Level Updates
  const handleUpdateCardHeading = (
    cardId: string,
    newHeading: string,
    secId: string,
    subId?: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => {
        if (sec.id !== secId) return sec;
        if (!subId) {
          return {
            ...sec,
            directCards: sec.directCards.map((c) =>
              c.id === cardId ? { ...c, heading: newHeading } : c
            ),
          };
        }
        return {
          ...sec,
          subsections: sec.subsections.map((sub) =>
            sub.id === subId
              ? {
                  ...sub,
                  cards: sub.cards.map((c) =>
                    c.id === cardId ? { ...c, heading: newHeading } : c
                  ),
                }
              : sub
          ),
        };
      }),
    });
  };

  const handleUpdateCardDescription = (
    cardId: string,
    newDesc: string,
    secId: string,
    subId?: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => {
        if (sec.id !== secId) return sec;
        if (!subId) {
          return {
            ...sec,
            directCards: sec.directCards.map((c) =>
              c.id === cardId ? { ...c, description: newDesc } : c
            ),
          };
        }
        return {
          ...sec,
          subsections: sec.subsections.map((sub) =>
            sub.id === subId
              ? {
                  ...sub,
                  cards: sub.cards.map((c) =>
                    c.id === cardId ? { ...c, description: newDesc } : c
                  ),
                }
              : sub
          ),
        };
      }),
    });
  };

  const handleToggleCardComplete = (
    cardId: string,
    secId: string,
    subId?: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => {
        if (sec.id !== secId) return sec;
        if (!subId) {
          return {
            ...sec,
            directCards: sec.directCards.map((c) =>
              c.id === cardId ? { ...c, completed: !c.completed } : c
            ),
          };
        }
        return {
          ...sec,
          subsections: sec.subsections.map((sub) =>
            sub.id === subId
              ? {
                  ...sub,
                  cards: sub.cards.map((c) =>
                    c.id === cardId ? { ...c, completed: !c.completed } : c
                  ),
                }
              : sub
          ),
        };
      }),
    });
  };

  const handleDuplicateCard = (
    cardId: string,
    secId: string,
    subId?: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => {
        if (sec.id !== secId) return sec;
        if (!subId) {
          const idx = sec.directCards.findIndex((c) => c.id === cardId);
          if (idx === -1) return sec;
          const card = sec.directCards[idx];
          const dup = {
            ...card,
            id: `card-${Date.now()}`,
            heading: `${card.heading} (Copy)`,
          };
          const newDirect = [...sec.directCards];
          newDirect.splice(idx + 1, 0, dup);
          return { ...sec, directCards: newDirect };
        }
        return {
          ...sec,
          subsections: sec.subsections.map((sub) => {
            if (sub.id !== subId) return sub;
            const idx = sub.cards.findIndex((c) => c.id === cardId);
            if (idx === -1) return sub;
            const card = sub.cards[idx];
            const dup = {
              ...card,
              id: `card-${Date.now()}`,
              heading: `${card.heading} (Copy)`,
            };
            const newCards = [...sub.cards];
            newCards.splice(idx + 1, 0, dup);
            return { ...sub, cards: newCards };
          }),
        };
      }),
    });
  };

  const handleDeleteCard = (
    cardId: string,
    secId: string,
    subId?: string
  ) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => {
        if (sec.id !== secId) return sec;
        if (!subId) {
          return {
            ...sec,
            directCards: sec.directCards.filter((c) => c.id !== cardId),
          };
        }
        return {
          ...sec,
          subsections: sec.subsections.map((sub) =>
            sub.id === subId
              ? {
                  ...sub,
                  cards: sub.cards.filter((c) => c.id !== cardId),
                }
              : sub
          ),
        };
      }),
    });
  };

  const handleMoveCardToSectionDirect = (
    cardId: string,
    secId: string,
    subId: string
  ) => {
    // Moves a card from a subsection back into the parent section directCards
    let extractedCard: SceneCard | null = null;

    const newSections = currentBoard.sections.map((sec) => {
      if (sec.id !== secId) return sec;

      const newSubs = sec.subsections.map((sub) => {
        if (sub.id !== subId) return sub;
        const cardToMove = sub.cards.find((c) => c.id === cardId);
        if (cardToMove) extractedCard = cardToMove;
        return {
          ...sub,
          cards: sub.cards.filter((c) => c.id !== cardId),
        };
      });

      if (extractedCard) {
        return {
          ...sec,
          subsections: newSubs,
          directCards: [...sec.directCards, extractedCard],
        };
      }
      return sec;
    });

    pushNewState({
      ...currentBoard,
      sections: newSections,
    });
  };

  const handleSaveModalCard = (updatedCard: SceneCard) => {
    pushNewState({
      ...currentBoard,
      sections: currentBoard.sections.map((sec) => ({
        ...sec,
        directCards: sec.directCards.map((c) =>
          c.id === updatedCard.id ? updatedCard : c
        ),
        subsections: sec.subsections.map((sub) => ({
          ...sub,
          cards: sub.cards.map((c) =>
            c.id === updatedCard.id ? updatedCard : c
          ),
        })),
      })),
    });
  };

  // -------------------------------------------------------------
  // DRAG AND DROP EXECUTION LOGIC
  // -------------------------------------------------------------

  const handleDragStartSection = (e: React.DragEvent, sec: Section) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggedItem({
      type: 'SECTION',
      id: sec.id,
      data: sec,
    });
  };

  const handleDragStartSubsection = (
    e: React.DragEvent,
    secId: string,
    sub: Subsection
  ) => {
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'move';
    setDraggedItem({
      type: 'SUBSECTION',
      id: sub.id,
      sourceSectionId: secId,
      data: sub,
    });
  };

  const handleDragStartCard = (
    e: React.DragEvent,
    secId: string,
    card: SceneCard,
    subId?: string
  ) => {
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'move';
    setDraggedItem({
      type: 'CARD',
      id: card.id,
      sourceSectionId: secId,
      sourceSubsectionId: subId,
      data: card,
    });
  };

  const handleDragEnd = () => {
    // Perform Drop if valid target exists
    if (draggedItem && dropTarget) {
      executeDrop(draggedItem, dropTarget);
    }
    setDraggedItem(null);
    setDropTarget(null);
  };

  const executeDrop = (item: DraggedItem, target: DropTarget) => {
    // 1. REORDER SECTIONS
    if (item.type === 'SECTION') {
      const sourceIndex = currentBoard.sections.findIndex((s) => s.id === item.id);
      const targetIndex = target.index;
      if (sourceIndex !== -1 && sourceIndex !== targetIndex) {
        const newSections = [...currentBoard.sections];
        const [movedSec] = newSections.splice(sourceIndex, 1);
        const insertAt = targetIndex > sourceIndex ? targetIndex - 1 : targetIndex;
        newSections.splice(Math.max(0, insertAt), 0, movedSec);
        pushNewState({ ...currentBoard, sections: newSections });
      }
      return;
    }

    // 2. MOVE / REORDER SUBSECTION
    if (item.type === 'SUBSECTION' && item.sourceSectionId) {
      let movedSub: Subsection | null = null;

      // Extract subsection
      const sectionsAfterExtract = currentBoard.sections.map((sec) => {
        if (sec.id === item.sourceSectionId) {
          const targetSub = sec.subsections.find((s) => s.id === item.id);
          if (targetSub) movedSub = targetSub;
          return {
            ...sec,
            subsections: sec.subsections.filter((s) => s.id !== item.id),
          };
        }
        return sec;
      });

      if (!movedSub) return;

      // Insert subsection into target section at target.index
      const finalSections = sectionsAfterExtract.map((sec) => {
        if (sec.id === target.sectionId) {
          const newSubs = [...sec.subsections];
          const clampedIdx = Math.min(target.index, newSubs.length);
          newSubs.splice(clampedIdx, 0, movedSub!);
          return { ...sec, subsections: newSubs };
        }
        return sec;
      });

      pushNewState({ ...currentBoard, sections: finalSections });
      return;
    }

    // 3. MOVE / REORDER CARD (Between Direct Area and Subsections)
    if (item.type === 'CARD' && item.sourceSectionId) {
      let movedCard: SceneCard | null = null;

      // Remove card from source
      const sectionsAfterExtract = currentBoard.sections.map((sec) => {
        if (sec.id !== item.sourceSectionId) return sec;

        if (!item.sourceSubsectionId) {
          // Was in directCards
          const c = sec.directCards.find((card) => card.id === item.id);
          if (c) movedCard = c;
          return {
            ...sec,
            directCards: sec.directCards.filter((card) => card.id !== item.id),
          };
        } else {
          // Was in subsection
          return {
            ...sec,
            subsections: sec.subsections.map((sub) => {
              if (sub.id !== item.sourceSubsectionId) return sub;
              const c = sub.cards.find((card) => card.id === item.id);
              if (c) movedCard = c;
              return {
                ...sub,
                cards: sub.cards.filter((card) => card.id !== item.id),
              };
            }),
          };
        }
      });

      if (!movedCard) return;

      // Insert card into target position
      const finalSections = sectionsAfterExtract.map((sec) => {
        if (sec.id !== target.sectionId) return sec;

        if (!target.subsectionId) {
          // Drop into section directCards
          const newDirect = [...sec.directCards];
          const clampedIdx = Math.min(target.index, newDirect.length);
          newDirect.splice(clampedIdx, 0, movedCard!);
          return { ...sec, directCards: newDirect };
        } else {
          // Drop into target subsection
          return {
            ...sec,
            subsections: sec.subsections.map((sub) => {
              if (sub.id !== target.subsectionId) return sub;
              const newCards = [...sub.cards];
              const clampedIdx = Math.min(target.index, newCards.length);
              newCards.splice(clampedIdx, 0, movedCard!);
              return { ...sub, cards: newCards };
            }),
          };
        }
      });

      pushNewState({ ...currentBoard, sections: finalSections });
    }
  };

  // Filtered Sections and Cards calculation for rendering
  const filterCard = (card: SceneCard): boolean => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchHead = card.heading.toLowerCase().includes(q);
      const matchDesc = card.description.toLowerCase().includes(q);
      const matchTag = card.tags?.some((t) => t.toLowerCase().includes(q));
      const matchLoc = card.location?.toLowerCase().includes(q);
      if (!matchHead && !matchDesc && !matchTag && !matchLoc) return false;
    }

    if (filterPriority === 'urgent') return card.priority === 'urgent';
    if (filterPriority === 'high')
      return card.priority === 'high' || card.priority === 'urgent';
    if (filterPriority === 'incomplete') return !card.completed;

    return true;
  };

  const processedSections = currentBoard.sections.map((sec) => ({
    ...sec,
    directCards: sec.directCards.filter(filterCard),
    subsections: sec.subsections.map((sub) => ({
      ...sub,
      cards: sub.cards.filter(filterCard),
    })),
  }));

  // Statistics calculation
  const totalSections = currentBoard.sections.length;
  const totalSubsections = currentBoard.sections.reduce(
    (acc, s) => acc + s.subsections.length,
    0
  );
  let totalCards = 0;
  let completedCards = 0;

  currentBoard.sections.forEach((s) => {
    s.directCards.forEach((c) => {
      totalCards++;
      if (c.completed) completedCards++;
    });
    s.subsections.forEach((sub) => {
      sub.cards.forEach((c) => {
        totalCards++;
        if (c.completed) completedCards++;
      });
    });
  });

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Application Header */}
      <Header
        boardTitle={currentBoard.title}
        boardDescription={currentBoard.description}
        totalSections={totalSections}
        totalSubsections={totalSubsections}
        totalCards={totalCards}
        completedCards={completedCards}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterPriority={filterPriority}
        onFilterPriorityChange={setFilterPriority}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < boardHistory.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onAddSection={handleAddSection}
        onSelectTemplate={(templateId) => {
          const t = TEMPLATES.find((tmpl) => tmpl.id === templateId);
          if (t) pushNewState(t.data);
        }}
        onResetBoard={() => {
          if (window.confirm('Reset board to default sample data?')) {
            pushNewState(FILM_PRODUCTION_TEMPLATE);
          }
        }}
        onExportJSON={() => {
          const jsonStr = JSON.stringify(currentBoard, null, 2);
          const blob = new Blob([jsonStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${currentBoard.title
            .toLowerCase()
            .replace(/\s+/g, '-')}-kanban.json`;
          a.click();
        }}
        onImportJSON={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              const parsed = JSON.parse(event.target?.result as string);
              if (parsed && parsed.sections) {
                pushNewState(parsed);
              }
            } catch (err) {
              alert('Invalid board JSON file.');
            }
          };
          reader.readAsText(file);
        }}
      />

      {/* Interactive Helper Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-indigo-100 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-indigo-700/50 shadow-xs">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-300 shrink-0" />
          <span>
            <strong>2-Tier Hierarchy:</strong> Double click any heading or description to edit inline. Drag scene cards into direct section root or subsections with live drop indicators.
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 font-semibold text-indigo-200">
            <MousePointer2 className="w-3 h-3" /> Double Click = Edit
          </span>
          <span className="flex items-center gap-1 font-semibold text-indigo-200">
            <Layers className="w-3 h-3" /> Sections & Subsections Movable
          </span>
        </div>
      </div>

      {/* Main Kanban Canvas (Horizontal Scroll) */}
      <main className="flex-1 p-6 overflow-x-auto flex items-start gap-5 scrollbar-thin">
        {processedSections.map((section, sIndex) => {
          const isSectionDropTarget =
            draggedItem?.type === 'SECTION' &&
            dropTarget?.targetSectionId === section.id;

          return (
            <React.Fragment key={section.id}>
              {/* Drop Indicator before Section */}
              {isSectionDropTarget && dropTarget?.index === sIndex && (
                <DropIndicator
                  isActive={true}
                  type="SECTION"
                  variant="column"
                  label={`Move Section Before ${section.heading}`}
                />
              )}

              <SectionColumn
                section={section}
                sectionIndex={sIndex}
                totalSections={processedSections.length}
                onUpdateHeading={(h) => handleUpdateSectionHeading(section.id, h)}
                onUpdateDescription={(d) =>
                  handleUpdateSectionDescription(section.id, d)
                }
                onUpdateColor={(c) => handleUpdateSectionColor(section.id, c)}
                onToggleCollapse={() => handleToggleSectionCollapse(section.id)}
                onAddDirectCard={() => handleAddDirectCard(section.id)}
                onAddSubsection={() => handleAddSubsection(section.id)}
                onMoveSectionLeft={() => handleMoveSection(sIndex, 'left')}
                onMoveSectionRight={() => handleMoveSection(sIndex, 'right')}
                onDuplicateSection={() => handleDuplicateSection(section.id)}
                onDeleteSection={() => handleDeleteSection(section.id)}
                onUpdateSubsectionHeading={(subId, h) =>
                  handleUpdateSubsectionHeading(section.id, subId, h)
                }
                onUpdateSubsectionDescription={(subId, d) =>
                  handleUpdateSubsectionDescription(section.id, subId, d)
                }
                onUpdateSubsectionColor={(subId, c) =>
                  handleUpdateSubsectionColor(section.id, subId, c)
                }
                onToggleSubsectionCollapse={(subId) =>
                  handleToggleSubsectionCollapse(section.id, subId)
                }
                onAddCardToSubsection={(subId) =>
                  handleAddCardToSubsection(section.id, subId)
                }
                onDuplicateSubsection={(subId) =>
                  handleDuplicateSubsection(section.id, subId)
                }
                onDeleteSubsection={(subId) =>
                  handleDeleteSubsection(section.id, subId)
                }
                onUpdateCardHeading={(cId, h, subId) =>
                  handleUpdateCardHeading(cId, h, section.id, subId)
                }
                onUpdateCardDescription={(cId, d, subId) =>
                  handleUpdateCardDescription(cId, d, section.id, subId)
                }
                onToggleCardComplete={(cId, subId) =>
                  handleToggleCardComplete(cId, section.id, subId)
                }
                onOpenCardDetails={(card) => {
                  setActiveModalCard(card);
                  setIsModalOpen(true);
                }}
                onDuplicateCard={(cId, subId) =>
                  handleDuplicateCard(cId, section.id, subId)
                }
                onDeleteCard={(cId, subId) =>
                  handleDeleteCard(cId, section.id, subId)
                }
                onMoveCardToSectionDirect={(cId, subId) =>
                  handleMoveCardToSectionDirect(cId, section.id, subId)
                }
                draggedItem={draggedItem}
                dropTarget={dropTarget}
                onSectionDragStart={(e) => handleDragStartSection(e, section)}
                onSectionDragEnd={handleDragEnd}
                onSubsectionDragStart={(e, sub) =>
                  handleDragStartSubsection(e, section.id, sub)
                }
                onSubsectionDragEnd={handleDragEnd}
                onCardDragStart={(e, card, subId) =>
                  handleDragStartCard(e, section.id, card, subId)
                }
                onCardDragEnd={handleDragEnd}
                onDragOverSectionHeader={(e) => {
                  e.preventDefault();
                  if (draggedItem?.type === 'SECTION') {
                    setDropTarget({
                      type: 'SECTION',
                      sectionId: section.id,
                      index: sIndex,
                      position: 'before',
                      label: `Move Section Before ${section.heading}`,
                    });
                  }
                }}
                onDragOverDirectCardsArea={(e, index) => {
                  e.preventDefault();
                  if (draggedItem?.type === 'CARD') {
                    setDropTarget({
                      type: 'CARD',
                      sectionId: section.id,
                      index,
                      position: 'inside',
                      label: `Drop into Direct Cards of ${section.heading}`,
                    });
                  }
                }}
                onDragOverSubsectionSlot={(e, subId, index) => {
                  e.preventDefault();
                  if (draggedItem?.type === 'CARD') {
                    setDropTarget({
                      type: 'CARD',
                      sectionId: section.id,
                      subsectionId: subId,
                      index,
                      position: 'inside',
                      label: 'Drop Card Into Subsection',
                    });
                  }
                }}
                onDragOverBetweenSubsectionsSlot={(e, index) => {
                  e.preventDefault();
                  if (draggedItem?.type === 'SUBSECTION') {
                    setDropTarget({
                      type: 'SUBSECTION',
                      sectionId: section.id,
                      index,
                      position: 'after',
                      label: 'Insert Subsection Here',
                    });
                  }
                }}
              />
            </React.Fragment>
          );
        })}

        {/* Add Section Column Button at the end of the board */}
        <div className="w-[300px] min-w-[300px] flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-900/40 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer group shadow-2xs">
          <button
            type="button"
            onClick={handleAddSection}
            className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform shadow-xs">
              <Plus className="w-6 h-6" />
            </div>
            <span className="font-bold text-sm">Add Tier-1 Section</span>
            <span className="text-xs text-slate-400 text-center max-w-[200px]">
              Create a new main column to hold direct scene cards & mini subsections
            </span>
          </button>
        </div>
      </main>

      {/* Card Detail Modal */}
      <CardDetailModal
        card={activeModalCard}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setActiveModalCard(null);
        }}
        onSave={handleSaveModalCard}
      />
    </div>
  );
};
