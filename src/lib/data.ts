import { supabase } from './supabase'
import type {
  Folder,
  MockTest,
  Note,
  PersonalMessage,
  Revision,
  StudyTask,
  SubjectProgress,
  UniverseData,
  Wish,
} from '../types'

type TableName =
  | 'notes'
  | 'folders'
  | 'study_tasks'
  | 'subject_progress'
  | 'revision_schedule'
  | 'mock_tests'
  | 'wishes'
  | 'personal_messages'

function client() {
  if (!supabase) throw new Error('Supabase is not configured. Add the required environment variables and reload.')
  return supabase
}

async function listRows<T>(table: TableName): Promise<T[]> {
  const { data, error } = await client().from(table).select('*')
  if (error) throw error
  return (data ?? []) as T[]
}

async function createRow<T>(table: TableName, values: Record<string, unknown>): Promise<T> {
  const { data, error } = await client()
    .from(table)
    .insert(values)
    .select()
    .single()
  if (error) throw error
  return data as T
}

async function updateRow<T>(table: TableName, id: string, values: Record<string, unknown>): Promise<T> {
  const { data, error } = await client()
    .from(table)
    .update(values)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as T
}

async function deleteRow(table: TableName, id: string): Promise<boolean> {
  const { data: deleted, error } = await client()
    .from(table)
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()
  if (error) throw error
  if (!deleted) throw new Error('Record was not found or is not accessible to this account.')
  return true
}

export async function loadUniverse(): Promise<UniverseData> {
  const [notes, folders, tasks, subjectProgress, revisions, mockTests, wishes, personalMessages] = await Promise.all([
    listRows<Note>('notes'),
    listRows<Folder>('folders'),
    listRows<StudyTask>('study_tasks'),
    listRows<SubjectProgress>('subject_progress'),
    listRows<Revision>('revision_schedule'),
    listRows<MockTest>('mock_tests'),
    listRows<Wish>('wishes'),
    listRows<PersonalMessage>('personal_messages'),
  ])
  return { notes, folders, tasks, subjectProgress, revisions, mockTests, wishes, personalMessages }
}

export const data = {
  createNote: (values: Record<string, unknown>) => createRow<Note>('notes', values),
  updateNote: async (id: string, values: Record<string, unknown>, expectedUpdatedAt?: string) => {
    let query = client().from('notes').update(values).eq('id', id)
    if (expectedUpdatedAt) query = query.eq('updated_at', expectedUpdatedAt)
    const { data: updated, error } = await query.select().single()
    if (error) throw error
    return updated as Note
  },
  deleteNote: (id: string) => deleteRow('notes', id),
  createFolder: (name: string) => createRow<Folder>('folders', { name }),
  updateFolder: (id: string, name: string) => updateRow<Folder>('folders', id, { name }),
  deleteFolder: async (id: string) => {
    const { data: detachedNotes, error: detachError } = await client()
      .from('notes')
      .update({ folder_id: null })
      .eq('folder_id', id)
      .select()
    if (detachError) throw detachError

    const { data: deleted, error } = await client()
      .from('folders')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle()
    if (error) throw error
    if (!deleted) throw new Error('Folder was not found or is not accessible to this account.')
    return detachedNotes as Note[]
  },
  createTask: (values: Record<string, unknown>) => createRow<StudyTask>('study_tasks', values),
  updateTask: (id: string, values: Record<string, unknown>) => updateRow<StudyTask>('study_tasks', id, values),
  deleteTask: (id: string) => deleteRow('study_tasks', id),
  createProgress: (values: Record<string, unknown>) => createRow<SubjectProgress>('subject_progress', values),
  updateProgress: (id: string, values: Record<string, unknown>) => updateRow<SubjectProgress>('subject_progress', id, values),
  createRevision: (values: Record<string, unknown>) => createRow<Revision>('revision_schedule', values),
  updateRevision: (id: string, values: Record<string, unknown>) => updateRow<Revision>('revision_schedule', id, values),
  deleteRevision: (id: string) => deleteRow('revision_schedule', id),
  createMockTest: (values: Record<string, unknown>) => createRow<MockTest>('mock_tests', values),
  deleteMockTest: (id: string) => deleteRow('mock_tests', id),
  createWish: (values: Record<string, unknown>) => createRow<Wish>('wishes', values),
  updateWish: (id: string, values: Record<string, unknown>) => updateRow<Wish>('wishes', id, values),
  deleteWish: (id: string) => deleteRow('wishes', id),
  savePersonalMessage: async (message: PersonalMessage | null, slug: string, title: string, content: string) => {
    if (message) return updateRow<PersonalMessage>('personal_messages', message.id, { title, content })
    return createRow<PersonalMessage>('personal_messages', { slug, title, content })
  },
}
