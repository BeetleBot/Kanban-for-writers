export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface SceneCard {
  id: string;
  heading: string;
  description: string;
  tags?: string[];
  priority?: Priority;
  location?: string;
  timeOfDay?: string; // e.g. "DAY", "NIGHT", "INT", "EXT"
  characters?: string[];
  durationMinutes?: number;
  completed?: boolean;
  color?: string;
  createdAt: number;
}

export interface Subsection {
  id: string;
  heading: string;
  description: string;
  color?: string;
  cards: SceneCard[];
  isCollapsed?: boolean;
}

export interface Section {
  id: string;
  heading: string;
  description: string;
  color?: string; // Theme accent color e.g. indigo, emerald, amber, rose, sky, purple
  isCollapsed?: boolean;
  directCards: SceneCard[]; // Cards placed directly under the parent section (before subsections)
  subsections: Subsection[];
}

export interface KanbanBoardData {
  id: string;
  title: string;
  description: string;
  sections: Section[];
}

// Drag & Drop Types
export type DragObjectType = 'SECTION' | 'SUBSECTION' | 'CARD';

export interface DraggedItem {
  type: DragObjectType;
  id: string;
  sourceSectionId?: string;
  sourceSubsectionId?: string; // undefined if direct card or section/subsection object
  data?: Section | Subsection | SceneCard;
}

export interface DropTarget {
  type: DragObjectType;
  sectionId: string;
  subsectionId?: string; // if dropping into or near a subsection
  cardId?: string; // if dropping relative to a specific card
  index: number;
  position: 'before' | 'after' | 'inside' | 'top' | 'bottom';
  label?: string;
}

export interface BoardTemplate {
  id: string;
  name: string;
  description: string;
  data: KanbanBoardData;
}
