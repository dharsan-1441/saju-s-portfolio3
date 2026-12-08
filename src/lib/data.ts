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

async function listRows<T>(table: TableName, userId: string): Promise<T[]> {
  const { data, error } = await client().from(table).select('*').eq('user_id', userId)
  if (error) throw error
  return (data ?? []) as T[]
}

async function createRow<T>(table: TableName, userId: string, values: Record<string, unknown>): Promise<T> {
  const { data, error } = await client()
    .from(table)
    .insert({ ...values, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data as T
}

async function updateRow<T>(table: TableName, userId: string, id: string, values: Record<string, unknown>): Promise<T> {
  const { data, error } = await client()
    .from(table)
    .update(values)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()
  if (error) throw error
  return data as T
}

async function deleteRow(table: TableName, userId: string, id: string): Promise<boolean> {
  const { data: deleted, error } = await client()
    .from(table)
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle()
  if (error) throw error
  if (!deleted) throw new Error('Record was not found or is not accessible to this account.')
  return true
}

export async function loadUniverse(userId: string): Promise<UniverseData> {
  const [notes, folders, tasks, subjectProgress, revisions, mockTests, wishes, personalMessages] = await Promise.all([
    listRows<Note>('notes', userId),
    listRows<Folder>('folders', userId),
    listRows<StudyTask>('study_tasks', userId),
    listRows<SubjectProgress>('subject_progress', userId),
    listRows<Revision>('revision_schedule', userId),
    listRows<MockTest>('mock_tests', userId),
    listRows<Wish>('wishes', userId),
    listRows<PersonalMessage>('personal_messages', userId),
  ])
  return { notes, folders, tasks, subjectProgress, revisions, mockTests, wishes, personalMessages }
}

export const data = {
  createNote: (userId: string, values: Record<string, unknown>) => createRow<Note>('notes', userId, values),
  updateNote: async (userId: string, id: string, values: Record<string, unknown>, expectedUpdatedAt?: string) => {
    let query = client().from('notes').update(values).eq('id', id).eq('user_id', userId)
    if (expectedUpdatedAt) query = query.eq('updated_at', expectedUpdatedAt)
    const { data: updated, error } = await query.select().single()
    if (error) throw error
    return updated as Note
  },
  deleteNote: (userId: string, id: string) => deleteRow('notes', userId, id),
  createFolder: (userId: string, name: string) => createRow<Folder>('folders', userId, { name }),
  updateFolder: (userId: string, id: string, name: string) => updateRow<Folder>('folders', userId, id, { name }),
  deleteFolder: async (userId: string, id: string) => {
    const { data: detachedNotes, error: detachError } = await client()
      .from('notes')
      .update({ folder_id: null })
      .eq('user_id', userId)
      .eq('folder_id', id)
      .select()
    if (detachError) throw detachError

    const { data: deleted, error } = await client()
      .from('folders')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle()
    if (error) throw error
    if (!deleted) throw new Error('Folder was not found or is not accessible to this account.')
    return detachedNotes as Note[]
  },
  createTask: (userId: string, values: Record<string, unknown>) => createRow<StudyTask>('study_tasks', userId, values),
  updateTask: (userId: string, id: string, values: Record<string, unknown>) => updateRow<StudyTask>('study_tasks', userId, id, values),
  deleteTask: (userId: string, id: string) => deleteRow('study_tasks', userId, id),
  createProgress: (userId: string, values: Record<string, unknown>) => createRow<SubjectProgress>('subject_progress', userId, values),
  updateProgress: (userId: string, id: string, values: Record<string, unknown>) => updateRow<SubjectProgress>('subject_progress', userId, id, values),
  createRevision: (userId: string, values: Record<string, unknown>) => createRow<Revision>('revision_schedule', userId, values),
  updateRevision: (userId: string, id: string, values: Record<string, unknown>) => updateRow<Revision>('revision_schedule', userId, id, values),
  deleteRevision: (userId: string, id: string) => deleteRow('revision_schedule', userId, id),
  createMockTest: (userId: string, values: Record<string, unknown>) => createRow<MockTest>('mock_tests', userId, values),
  deleteMockTest: (userId: string, id: string) => deleteRow('mock_tests', userId, id),
  createWish: (userId: string, values: Record<string, unknown>) => createRow<Wish>('wishes', userId, values),
  updateWish: (userId: string, id: string, values: Record<string, unknown>) => updateRow<Wish>('wishes', userId, id, values),
  deleteWish: (userId: string, id: string) => deleteRow('wishes', userId, id),
  savePersonalMessage: async (userId: string, message: PersonalMessage | null, slug: string, title: string, content: string) => {
    if (message) return updateRow<PersonalMessage>('personal_messages', userId, message.id, { title, content })
    return createRow<PersonalMessage>('personal_messages', userId, { slug, title, content })
  },
}
