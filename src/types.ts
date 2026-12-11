/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChildProfile {
  id: string;
  name: string;
  avatarId: string;
  avatarColor: string;
  xp: number;
  level: number;
  coins: number;
  createdAt: string;
}

export interface ParentConfig {
  userId: string;
  dailyGoalMinutes: number;
  notificationsEnabled: boolean;
  preferredAccent: string;
}

export interface LessonProgress {
  id: string;
  profileId: string;
  lessonId: string;
  completed: boolean;
  score: number;
  completedAt: string;
}

export interface StudySchedule {
  id: string;
  profileId: string;
  title: string;
  time: string;
  days: string[];
  calendarEventId?: string;
}

export interface WordItem {
  word: string;
  translation: string;
  pronunciation: string;
  example: string;
  exampleTranslation: string;
  image: string;
}

export interface Lesson {
  id: string;
  title: string;
  category: string;
  icon: string;
  color: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  words: WordItem[];
}

export interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  translation?: string;
  audioUrl?: string;
  timestamp: Date;
}
