import { z } from 'zod';

import { NAME_MIN } from '@/types/hunter';

const APP = 'solo-leveling-habits';
/** Raise this when the file's shape changes, and keep reading the older shapes. */
const FORMAT = 1;

const text = z.string().max(2000);
const id = z.string().min(1).max(100);
const day = z.iso.date();
const exact = z.strictObject;

/** Every saved table, with parents before children. The keys of each row are its columns. */
export const tableSchemas = {
  hunter: exact({ id: z.literal(1), name: z.string().min(NAME_MIN).max(100), avatar: id, created_at: text, updated_at: text }),
  challenges: exact({
    id,
    user_id: text.nullable(),
    name: text,
    description: text,
    icon: text,
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    start_date: day,
    reason: text,
    target_type: z.enum(['binary', 'numeric']),
    target_value: z.number().positive(),
    target_unit: text,
    reminder_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    status: z.enum(['active', 'completed', 'restarted']),
    created_at: text,
    updated_at: text,
  }),
  daily_entries: exact({
    id,
    challenge_id: id,
    entry_date: day,
    value: z.number(),
    completed_at: text,
    note: text.nullable(),
    mood: z.number().nullable(),
    created_at: text,
    updated_at: text,
  }),
  side_quests: exact({
    id,
    quest_date: day,
    quest_key: text,
    title: text,
    exp: z.number().int().min(0).max(1000),
    status: z.enum(['offered', 'accepted', 'declined', 'completed']),
    created_at: text,
    updated_at: text,
  }),
  penalties: exact({
    challenge_id: id,
    missed_date: day,
    title: text,
    streak: z.number().int().min(0),
    status: z.enum(['issued', 'seen', 'completed']),
    created_at: text,
    updated_at: text,
  }),
};

export type TableName = keyof typeof tableSchemas;
export const tableNames = Object.keys(tableSchemas) as TableName[];

const tables = exact({
  hunter: z.array(tableSchemas.hunter).length(1),
  challenges: z.array(tableSchemas.challenges),
  daily_entries: z.array(tableSchemas.daily_entries),
  side_quests: z.array(tableSchemas.side_quests),
  penalties: z.array(tableSchemas.penalties),
}).refine((data) => {
  const quests = new Set(data.challenges.map((row) => row.id));
  return [...data.daily_entries, ...data.penalties].every((row) => quests.has(row.challenge_id));
});

export type BackupTables = z.infer<typeof tables>;
export type Backup = { createdAt: string; tables: BackupTables };

const envelope = z.object({ app: z.literal(APP), format: z.number().int(), createdAt: z.iso.datetime(), tables: z.unknown() });

export function writeBackup(data: unknown, now: Date) {
  return JSON.stringify({ app: APP, format: FORMAT, createdAt: now.toISOString(), tables: tables.parse(data) });
}

/** Checks the whole file, so a restore never starts with one that is damaged or from another app. */
export function readBackup(content: string): Backup {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    throw new Error('This is not a backup file.');
  }
  const file = envelope.safeParse(json);
  if (!file.success) throw new Error('This is not a backup from this app.');
  if (file.data.format > FORMAT) throw new Error('This backup is from a newer version. Update the app first.');
  const data = tables.safeParse(file.data.tables);
  if (!data.success) throw new Error('This backup is damaged, so it was not used.');
  return { createdAt: file.data.createdAt, tables: data.data };
}
