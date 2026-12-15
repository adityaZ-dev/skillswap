import React from 'react';
import {
  Code2,
  Cpu,
  FileText,
  Globe,
  Music,
  Palette,
  Sparkles,
} from 'lucide-react';

interface CategoryVisual {
  icon: React.ReactNode;
  accentClass: string;
}

export function getCategoryVisual(category: string): CategoryVisual {
  switch (category) {
    case 'Programming':
      return {
        icon: <Code2 className="h-4 w-4" />,
        accentClass:
          'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      };
    case 'Design':
      return {
        icon: <Palette className="h-4 w-4" />,
        accentClass:
          'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
      };
    case 'Data & AI':
      return {
        icon: <Cpu className="h-4 w-4" />,
        accentClass:
          'bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/20',
      };
    case 'Languages':
      return {
        icon: <Globe className="h-4 w-4" />,
        accentClass:
          'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20',
      };
    case 'Music':
      return {
        icon: <Music className="h-4 w-4" />,
        accentClass:
          'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/20',
      };
    case 'Career & Writing':
      return {
        icon: <FileText className="h-4 w-4" />,
        accentClass:
          'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20',
      };
    default:
      return {
        icon: <Sparkles className="h-4 w-4" />,
        accentClass:
          'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      };
  }
}

export function getLevelPillClass(level: string): string {
  switch (level) {
    case 'Beginner':
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'Intermediate':
      return 'bg-sky-500/10 text-sky-700 dark:text-sky-300';
    default:
      return 'bg-violet-500/10 text-violet-700 dark:text-violet-300';
  }
}
