export const CREATE_STUDENT_USAGE_TABLE = `
  CREATE TABLE IF NOT EXISTS student_usage (
    student_id TEXT PRIMARY KEY,
    count INTEGER NOT NULL
  )
`;

export const CREATE_GLOBAL_USAGE_TABLE = `
  CREATE TABLE IF NOT EXISTS global_usage (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL
  )
`;

export const CREATE_ACCESS_PINS_TABLE = `
  CREATE TABLE IF NOT EXISTS access_pins (
    pin_hash TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    single_device INTEGER NOT NULL DEFAULT 0,
    bound_student TEXT
  )
`;

export const CREATE_PIN_POLICY_TABLE = `
  CREATE TABLE IF NOT EXISTS pin_policy (
    key TEXT PRIMARY KEY,
    enforced INTEGER NOT NULL
  )
`;

export const CREATE_ENROLLED_STUDENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS enrolled_students (
    id_hash TEXT PRIMARY KEY,
    student_key TEXT NOT NULL UNIQUE,
    cohort TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL
  )
`;

export const CREATE_ROSTER_POLICY_TABLE = `
  CREATE TABLE IF NOT EXISTS roster_policy (
    key TEXT PRIMARY KEY,
    enforced INTEGER NOT NULL
  )
`;

export const TUTOR_GATE_SCHEMA_DDL: readonly string[] = [
  "CREATE TABLE IF NOT EXISTS pending_answers(token TEXT PRIMARY KEY, student TEXT NOT NULL, acquired INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS provider_usage(bucket TEXT PRIMARY KEY,minute INTEGER,calls INTEGER,units INTEGER,daily INTEGER,used INTEGER,untilMs INTEGER)",
  `CREATE TABLE IF NOT EXISTS reply_usage(student TEXT PRIMARY KEY, outputTokens INTEGER NOT NULL, measuredReplies INTEGER NOT NULL)`,
  CREATE_STUDENT_USAGE_TABLE,
  CREATE_GLOBAL_USAGE_TABLE,
  CREATE_ACCESS_PINS_TABLE,
  CREATE_PIN_POLICY_TABLE,
  CREATE_ENROLLED_STUDENTS_TABLE,
  CREATE_ROSTER_POLICY_TABLE,
];

export interface StudentUsageEntity {
  student_id: string;
  count: number;
}

export interface GlobalUsageEntity {
  key: string;
  count: number;
}

export interface AccessPinEntity {
  pin_hash: string;
  label: string;
  expires_at: number;
  single_device: number;
  bound_student: string | null;
}

export interface PinPolicyEntity {
  key: string;
  enforced: number;
}

export interface EnrolledStudentEntity {
  id_hash: string;
  student_key: string;
  cohort: string;
  active: number;
  updated_at: number;
}

export interface RosterPolicyEntity {
  key: string;
  enforced: number;
}
