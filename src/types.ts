export type Subject = 'Physics' | 'Chemistry' | 'Biology'

export interface Note {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  folder_id: string | null
  pinned: boolean
  created_at: string
  updated_at: string
}

export interface StudyTask {
  id: string
  title: string
  subject: Subject
  target_time: string
  completed: boolean
  completed_at: string | null
  task_date: string
  created_at: string
}

export interface SubjectProgress {
  id: string
  subject: Subject
  completed: number
  total: number
}

export interface Revision {
  id: string
  chapter: string
  subject: Subject
  revision_date: string
  revised: boolean
}

export interface MockTest {
  id: string
  name: string
  test_date: string
  physics_score: number
  chemistry_score: number
  biology_score: number
  reflection: string
}

export interface Wish {
  id: string
  content: string
  completed: boolean
  created_at: string
}

export interface PersonalMessage {
  id: string
  slug: string
  title: string
  content: string
}

export interface Folder {
  id: string
  name: string
}

export interface UniverseData {
  notes: Note[]
  folders: Folder[]
  tasks: StudyTask[]
  subjectProgress: SubjectProgress[]
  revisions: Revision[]
  mockTests: MockTest[]
  wishes: Wish[]
  personalMessages: PersonalMessage[]
}

export const SUBJECTS: Subject[] = ['Physics', 'Chemistry', 'Biology']
export const NOTE_CATEGORIES = [
  'Biology',
  'Physics',
  'Chemistry',
  'Important Questions',
  'Personal Journal',
  'Random Thoughts',
]
