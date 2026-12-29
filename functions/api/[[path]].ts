/**
 * Accounts API: sign-in, saved progress, classes, project grading and the class forum.
 * Runs as a Cloudflare Pages Function with a D1 database (see migrations/).
 */
import { ask, isLesson, redact, type Message } from '../_helper'

interface Env {
  DB: D1Database
  /** Cloudflare Workers AI, for the study helper. */
  AI?: Ai
  /** Secret mixed into every password and PIN hash, so a leaked database alone can't be cracked. */
  PEPPER?: string
  /** People need this code to open a teacher account. */
  TEACHER_CODE?: string
  /** Needed to create the admin account. Useless once there is an admin. */
  ADMIN_CODE?: string
}

interface User {
  id: number
  role: 'teacher' | 'student' | 'admin'
  scope: number
  name: string
}
/** The admin is never a teacher here, so teacher-only routes refuse them and admin routes refuse teachers. */
const USER_COLUMNS = "u.id, CASE WHEN u.is_admin = 1 THEN 'admin' ELSE u.role END AS role, u.scope, u.name"
/** Usernames are looked up per scope, so the teacher sign-in can never open the admin account. */
const TEACHER_SCOPE = 0
const ADMIN_SCOPE = -1

interface ClassRow {
  id: number
  teacher_id: number
  name: string
  code: string
  join_open: number
  forum_open: number
  forum_summary: string
}

type Body = Record<string, unknown>

const MIN = 60_000
const DAY = 86_400_000
const SESSION_DAYS = 7
const COOKIE = 'yee_session'
const LEVELS = ['junior', 'middle', 'senior']
const RUBRIC = ['accuracy', 'calcs', 'feasibility', 'clarity']
const MAX_STUDENTS = 100
const MAX_CLASSES = 30
const MAX_POSTS_PER_STUDENT = 20
/** AI helper questions a day. The website limit keeps it inside Cloudflare's free daily amount (10,000 neurons). */
const AI_PER_PERSON = 20
const AI_PER_DAY = 250

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}
const fail = (status: number, message: string): never => {
  throw new ApiError(status, message)
}

/* ---------- Helpers ---------- */

const enc = new TextEncoder()
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('')
const randomHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)))
const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))

/** Unbiased random string from an alphabet of at most 256 characters. */
function randomFrom(alphabet: string, n: number) {
  const limit = 256 - (256 % alphabet.length)
  let out = ''
  while (out.length < n) {
    for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < limit && out.length < n) out += alphabet[b % alphabet.length]
  }
  return out
}
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no I, L, O, 0 or 1: easy to copy from a board
const newClassCode = () => randomFrom(CODE_ALPHABET, 6)
const newPin = () => randomFrom('0123456789', 6)

async function hmac(env: Env, s: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(s)))
}

/** The free Workers plan allows little CPU time per request, so this pairs a modest PBKDF2 with the secret pepper. */
async function hashSecret(env: Env, secret: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(await hmac(env, secret)), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 20_000 }, key, 256))
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

const nameKey = (s: string) => s.normalize('NFKC').toLowerCase()

function text(body: Body, key: string, max: number, min = 0) {
  const v = typeof body[key] === 'string' ? (body[key] as string).trim() : ''
  if (v.length < min || v.length > max) fail(400, `Please check "${key}": it needs ${min ? `${min} to ${max}` : `up to ${max}`} characters.`)
  return v
}
const cleanName = (body: Body, key: string, max: number) => text(body, key, max, 2).replace(/\s+/g, ' ')

function pinOf(body: Body) {
  const pin = String(body.pin ?? '')
  if (!/^\d{6}$/.test(pin)) fail(400, 'Your PIN must be 6 numbers.')
  if (/^(\d)\1{5}$/.test(pin) || pin === '123456' || pin === '654321') fail(400, 'That PIN is too easy to guess. Try another one.')
  return pin
}
const passwordOf = (body: Body) => {
  const p = typeof body.password === 'string' ? body.password : ''
  if (p.length < 10 || p.length > 200) fail(400, 'Use a password of at least 10 characters.')
  return p
}
const levelOf = (v: unknown) => (LEVELS.includes(v as string) ? (v as string) : fail(400, 'Choose a level.'))

const json = (data: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } })

const cookie = (value: string, maxAge: number) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`

/* ---------- Data rules ---------- */

interface Progress {
  level: string
  completed: string[]
  quizBest: Record<string, number>
}

function cleanProgress(b: Body): Progress {
  const completed = Array.isArray(b.completed) ? b.completed.filter((x): x is string => typeof x === 'string' && /^\d\.\d{1,2}$/.test(x)) : []
  const quizBest: Record<string, number> = {}
  for (const [k, v] of Object.entries((b.quizBest ?? {}) as Body)) {
    if (/^([1-8]|99)$/.test(k) && typeof v === 'number' && v >= 0 && v <= 1) quizBest[k] = v
  }
  return { level: levelOf(b.level), completed: [...new Set(completed)].slice(0, 200), quizBest }
}

/** Two devices can both be right: keep every finished lesson and the best quiz scores. */
function merge(a: Progress, b: Progress): Progress {
  const quizBest = { ...a.quizBest }
  for (const [k, v] of Object.entries(b.quizBest)) quizBest[k] = Math.max(v, quizBest[k] ?? 0)
  return { level: b.level, completed: [...new Set([...a.completed, ...b.completed])], quizBest }
}

function cleanCapstone(v: unknown) {
  const d = (v && typeof v === 'object' ? v : {}) as Body
  const str = (k: string, max: number) => (typeof d[k] === 'string' ? (d[k] as string).slice(0, max) : '')
  const num = (k: string) => (typeof d[k] === 'number' && Number.isFinite(d[k]) ? Math.min(1e12, Math.max(0, d[k] as number)) : 0)
  return {
    option: ['solar-plan', 'transition', 'comparison'].includes(d.option as string) ? d.option : null,
    site: str('site', 120),
    proposal: str('proposal', 1500),
    monthlyUnits: num('monthlyUnits'),
    roofArea: num('roofArea'),
    tariff: num('tariff'),
    budget: num('budget'),
    location: str('location', 800),
    assumptions: str('assumptions', 1500),
    conclusion: str('conclusion', 2000),
    rubric: cleanRubric(d.rubric),
    peerChecked: Array.isArray(d.peerChecked) ? d.peerChecked.filter((x) => typeof x === 'string' && x.length < 100).slice(0, 10) : [],
  }
}

function cleanRubric(v: unknown) {
  const out: Record<string, number> = {}
  for (const k of RUBRIC) {
    const n = (v as Body | undefined)?.[k]
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 4) out[k] = n
  }
  return out
}

interface CapstoneRow {
  data: string
  updated_at: number
  submitted_at: number | null
  grade: string | null
  feedback: string
  graded_at: number | null
}
const capstoneOut = (c: CapstoneRow | null) =>
  c && {
    data: JSON.parse(c.data),
    updatedAt: c.updated_at,
    submittedAt: c.submitted_at,
    grade: c.grade ? { rubric: JSON.parse(c.grade), feedback: c.feedback, gradedAt: c.graded_at } : null,
  }

interface ProgressRow {
  level: string
  completed: string
  quiz_best: string
}
const progressOut = (r: ProgressRow): Progress => ({ level: r.level, completed: JSON.parse(r.completed), quizBest: JSON.parse(r.quiz_best) })

/* ---------- Site settings (control panel) ---------- */

/** Keep in step with src/lib/settings.tsx. */
interface Settings {
  /** Students see a "closed for now" page; teachers can still work. */
  closed: boolean
  closedMessage: string
  announcement: string
  audience: 'all' | 'students' | 'teachers'
  teacherSignup: boolean
  studentJoin: boolean
  forum: boolean
  finalExam: boolean
  /** The AI study helper. Off until the admin turns it on. */
  ai: boolean
  /** Percent needed in quizzes and for the certificate. */
  passMark: number
  /** Modules that don't follow the normal order. */
  modules: Record<string, 'open' | 'paused'>
  /** Lessons hidden from students. */
  hiddenLessons: string[]
}
const DEFAULTS: Settings = {
  closed: false, closedMessage: '', announcement: '', audience: 'all', teacherSignup: true, studentJoin: true, forum: true, finalExam: true, ai: false, passMark: 70, modules: {}, hiddenLessons: [],
}

function cleanSettings(old: Settings, b: Body): Settings {
  const s = { ...old }
  for (const k of ['closed', 'teacherSignup', 'studentJoin', 'forum', 'finalExam', 'ai'] as const) if (typeof b[k] === 'boolean') s[k] = b[k] as boolean
  if ('announcement' in b) s.announcement = text(b, 'announcement', 300)
  if ('closedMessage' in b) s.closedMessage = text(b, 'closedMessage', 300)
  if ('audience' in b) s.audience = ['all', 'students', 'teachers'].includes(b.audience as string) ? (b.audience as Settings['audience']) : fail(400, 'Choose who sees the announcement.')
  if ('passMark' in b) s.passMark = Number.isInteger(b.passMark) && (b.passMark as number) >= 40 && (b.passMark as number) <= 90 ? (b.passMark as number) : fail(400, 'The pass mark must be between 40 and 90.')
  if ('modules' in b) s.modules = Object.fromEntries(Object.entries((b.modules ?? {}) as Body).filter(([k, v]) => /^[1-8]$/.test(k) && (v === 'open' || v === 'paused'))) as Settings['modules']
  // Module 8 is the project: without its lessons nobody could hand in or earn the certificate.
  if (Array.isArray(b.hiddenLessons)) s.hiddenLessons = [...new Set(b.hiddenLessons.filter((x): x is string => typeof x === 'string' && /^[1-7]\.\d{1,2}$/.test(x)))].slice(0, 100)
  return s
}

/* ---------- Request handling ---------- */

class Api {
  now = Date.now()
  constructor(private env: Env, private req: Request) {}

  private get db() {
    return this.env.DB
  }

  /* Sessions */

  private async startSession(userId: number, extra: object = {}) {
    const token = randomHex(32)
    await this.db.batch([
      this.db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(this.now),
      this.db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, this.now + SESSION_DAYS * DAY),
      this.db.prepare('UPDATE users SET fails = 0, locked_until = 0, last_seen = ? WHERE id = ?').bind(this.now, userId),
    ])
    const user = await this.db.prepare(`SELECT ${USER_COLUMNS} FROM users u WHERE u.id = ?`).bind(userId).first<User>()
    return json({ ...(await this.describe(user!)), ...extra }, { 'set-cookie': cookie(token, SESSION_DAYS * 86_400) })
  }

  private token() {
    return this.req.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})`))?.[1]
  }

  async user(...roles: User['role'][]): Promise<User> {
    const token = this.token()
    const u =
      token &&
      (await this.db
        .prepare(`SELECT ${USER_COLUMNS} FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.blocked = 0`)
        .bind(await sha256(token), this.now)
        .first<User>())
    if (!u) return fail(401, 'Please sign in.')
    if (roles.length && !roles.includes(u.role)) return fail(403, `Only ${roles.includes('admin') && roles.length === 1 ? 'the admin' : `a ${roles[0]}`} can do that.`)
    return u
  }

  private async describe(u: User) {
    const user = { id: u.id, role: u.role, name: u.name }
    if (u.role !== 'student') return { user }
    const [cls, progress, capstone] = await Promise.all([
      this.db.prepare('SELECT name FROM classes WHERE id = ?').bind(u.scope).first<{ name: string }>(),
      this.db.prepare('SELECT level, completed, quiz_best FROM progress WHERE user_id = ?').bind(u.id).first<ProgressRow>(),
      this.capstoneRow(u.id),
    ])
    return { user: { ...user, className: cls?.name ?? '' }, progress: progress && progressOut(progress), capstone: capstoneOut(capstone) }
  }

  async me() {
    if (!this.token()) return json({ user: null })
    const u = await this.user()
    await this.db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').bind(this.now, u.id).run()
    return json(await this.describe(u))
  }

  async logout() {
    const token = this.token()
    if (token) await this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
    return json({ ok: true }, { 'set-cookie': cookie('', 0) })
  }

  /* Settings */

  private async settings(): Promise<Settings> {
    const row = await this.db.prepare("SELECT value FROM settings WHERE key = 'site'").first<{ value: string }>()
    return { ...DEFAULTS, ...(row ? JSON.parse(row.value) : {}) }
  }
  private saveSetting(key: string, value: string) {
    return this.db.prepare('INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2').bind(key, value)
  }
  /** Everyone may read these: the sign-in page needs them too. */
  async getSettings() {
    return json({ settings: await this.settings() })
  }
  private async studentsAllowed() {
    const s = await this.settings()
    if (s.closed) fail(403, s.closedMessage || 'The website is closed for now. Please come back later.')
    return s
  }

  /* Guessing protection. The per-network limit is generous because a whole school can share one address. */

  private ipKey?: string
  private async checkNetwork() {
    this.ipKey = await hmac(this.env, `ip:${this.req.headers.get('cf-connecting-ip') ?? 'local'}`)
    const row = await this.db.prepare('SELECT count FROM attempts WHERE key = ? AND reset_at > ?').bind(this.ipKey, this.now).first<{ count: number }>()
    if (row && row.count >= 60) fail(429, 'Too many wrong tries from this network. Wait 15 minutes and try again.')
  }
  private async wrongTry(message: string): Promise<never> {
    await this.db
      .prepare('INSERT INTO attempts (key, count, reset_at) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN reset_at > ?3 THEN count + 1 ELSE 1 END, reset_at = CASE WHEN reset_at > ?3 THEN reset_at ELSE ?2 END')
      .bind(this.ipKey, this.now + 15 * MIN, this.now)
      .run()
    return fail(401, message)
  }

  private async checkSecret(scope: number, name: string, secret: string, column: 'secret_hash' | 'recovery_hash', message: string) {
    const u = await this.db
      .prepare(`SELECT id, salt, ${column} AS hash, locked_until, blocked FROM users WHERE scope = ? AND name_key = ?`)
      .bind(scope, nameKey(name))
      .first<{ id: number; salt: string; hash: string | null; locked_until: number; blocked: number }>()
    if (u && u.locked_until > this.now) fail(429, 'Too many wrong tries. Wait 15 minutes, or ask your teacher for a new PIN.')
    // Hash even when the name is unknown, so timing doesn't reveal who exists.
    const hash = await hashSecret(this.env, secret, u?.salt ?? 'none')
    if (u?.hash && same(hash, u.hash)) {
      if (u.blocked) fail(403, 'This account has been blocked. Ask the person who runs this website.')
      return u.id
    }
    if (u)
      await this.db
        .prepare('UPDATE users SET fails = CASE WHEN fails >= 7 THEN 0 ELSE fails + 1 END, locked_until = CASE WHEN fails >= 7 THEN ? ELSE locked_until END WHERE id = ?')
        .bind(this.now + 15 * MIN, u.id)
        .run()
    return this.wrongTry(message)
  }

  private async classByCode(body: Body) {
    const code = String(body.classCode ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
    return this.db.prepare('SELECT * FROM classes WHERE code = ?').bind(code).first<ClassRow>()
  }

  /* Accounts */

  async teacherSignup(b: Body) {
    await this.checkNetwork()
    if (!(await this.settings()).teacherSignup) fail(403, 'New teacher accounts are closed right now.')
    // A code made in the control panel replaces the original one.
    const made = await this.db.prepare("SELECT value FROM settings WHERE key = 'teacher_code'").first<{ value: string }>()
    if (!made && !this.env.TEACHER_CODE) fail(503, 'Teacher sign-up is not set up yet.')
    const right = made ? same(await this.codeHash(String(b.teacherCode ?? '')), made.value) : same(await sha256(String(b.teacherCode ?? '')), await sha256(this.env.TEACHER_CODE!))
    if (!right) await this.wrongTry('That teacher code is not right.')
    const name = cleanName(b, 'username', 40)
    const password = passwordOf(b)
    const salt = randomHex(16)
    const recovery = randomFrom(CODE_ALPHABET, 16)
    const row = await this.insertUser('teacher', TEACHER_SCOPE, name, salt, await hashSecret(this.env, password, salt), await hashSecret(this.env, recovery, salt))
    if (!row) return fail(409, 'That username is taken. Try another one.')
    return this.startSession(row.id, { recoveryCode: recovery.match(/.{4}/g)!.join('-') })
  }

  private codeHash(code: string) {
    return hmac(this.env, `teacher-code:${code.toUpperCase().replace(/[^A-Z0-9]/g, '')}`)
  }

  private insertUser(role: string, scope: number, name: string, salt: string, hash: string, recovery: string | null, admin = 0) {
    return this.db
      .prepare('INSERT INTO users (role, scope, name, name_key, salt, secret_hash, recovery_hash, is_admin, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id')
      .bind(role, scope, name, nameKey(name), salt, hash, recovery, admin, this.now, this.now)
      .first<{ id: number }>()
  }

  async passwordLogin(scope: number, b: Body) {
    await this.checkNetwork()
    return this.startSession(await this.checkSecret(scope, text(b, 'username', 40), String(b.password ?? '').slice(0, 200), 'secret_hash', 'Wrong username or password.'))
  }

  async passwordReset(scope: number, b: Body) {
    await this.checkNetwork()
    const password = passwordOf(b)
    const recovery = String(b.recoveryCode ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40)
    const id = await this.checkSecret(scope, text(b, 'username', 40), recovery, 'recovery_hash', 'Wrong username or recovery code.')
    const { salt } = (await this.db.prepare('SELECT salt FROM users WHERE id = ?').bind(id).first<{ salt: string }>())!
    await this.db.batch([
      this.db.prepare('UPDATE users SET secret_hash = ? WHERE id = ?').bind(await hashSecret(this.env, password, salt), id),
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
    ])
    return this.startSession(id)
  }

  async studentJoin(b: Body) {
    await this.checkNetwork()
    const cls = (await this.classByCode(b)) ?? (await this.wrongTry('We can\'t find that class code. Check it with your teacher.'))
    if (!(await this.studentsAllowed()).studentJoin) fail(403, 'New students can\'t join right now. Ask your teacher.')
    if (!cls.join_open) fail(403, 'This class is closed to new students. Ask your teacher.')
    const name = cleanName(b, 'nickname', 20)
    const pin = pinOf(b)
    const level = levelOf(b.level)
    const n = await this.db.prepare('SELECT COUNT(*) AS n FROM users WHERE scope = ?').bind(cls.id).first<{ n: number }>()
    if (n!.n >= MAX_STUDENTS) fail(403, 'This class is full.')
    const salt = randomHex(16)
    const row = await this.insertUser('student', cls.id, name, salt, await hashSecret(this.env, pin, salt), null)
    if (!row) return fail(409, 'Someone in this class already has that nickname. If it is you, sign in instead.')
    await this.db.prepare('INSERT INTO progress (user_id, level, updated_at) VALUES (?, ?, ?)').bind(row.id, level, this.now).run()
    return this.startSession(row.id)
  }

  async studentLogin(b: Body) {
    await this.checkNetwork()
    const message = 'That class code, nickname or PIN is not right.'
    const cls = (await this.classByCode(b)) ?? (await this.wrongTry(message))
    await this.studentsAllowed()
    return this.startSession(await this.checkSecret(cls.id, text(b, 'nickname', 20).replace(/\s+/g, ' '), String(b.pin ?? '').slice(0, 6), 'secret_hash', message))
  }

  /** A signed-in teacher or admin changes their own password. Other devices are signed out. */
  async changePassword(b: Body) {
    const u = await this.user('teacher', 'admin')
    await this.checkNetwork()
    const password = passwordOf(b)
    await this.checkSecret(u.scope, u.name, String(b.current ?? '').slice(0, 200), 'secret_hash', 'Your current password is not right.')
    const { salt } = (await this.db.prepare('SELECT salt FROM users WHERE id = ?').bind(u.id).first<{ salt: string }>())!
    await this.db.batch([
      this.db.prepare('UPDATE users SET secret_hash = ? WHERE id = ?').bind(await hashSecret(this.env, password, salt), u.id),
      this.db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').bind(u.id, await sha256(this.token()!)),
    ])
    return json({ ok: true })
  }

  /* Student work */

  async saveProgress(b: Body) {
    const u = await this.user('student')
    const incoming = cleanProgress(b)
    const row = await this.db.prepare('SELECT level, completed, quiz_best FROM progress WHERE user_id = ?').bind(u.id).first<ProgressRow>()
    const p = row ? merge(progressOut(row), incoming) : incoming
    await this.db.batch([
      this.db
        .prepare('INSERT INTO progress (user_id, level, completed, quiz_best, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(user_id) DO UPDATE SET level = ?2, completed = ?3, quiz_best = ?4, updated_at = ?5')
        .bind(u.id, p.level, JSON.stringify(p.completed), JSON.stringify(p.quizBest), this.now),
      this.db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').bind(this.now, u.id),
    ])
    return json({ progress: p })
  }

  private capstoneRow(userId: number) {
    return this.db.prepare('SELECT * FROM capstones WHERE user_id = ?').bind(userId).first<CapstoneRow>()
  }

  async getCapstone() {
    const u = await this.user('student')
    return json({ capstone: capstoneOut(await this.capstoneRow(u.id)) })
  }

  async saveCapstone(b: Body) {
    const u = await this.user('student')
    const submitted = b.submit === true ? this.now : null
    await this.db
      .prepare('INSERT INTO capstones (user_id, data, updated_at, submitted_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id) DO UPDATE SET data = ?2, updated_at = ?3, submitted_at = COALESCE(?4, submitted_at)')
      .bind(u.id, JSON.stringify(cleanCapstone(b.data)), this.now, submitted)
      .run()
    return json({ capstone: capstoneOut(await this.capstoneRow(u.id)) })
  }

  /* Classes. Teachers use their own; the admin can open any. */

  private async ownClass(u: User, id: number) {
    const c = await this.db.prepare('SELECT * FROM classes WHERE id = ? AND (teacher_id = ? OR ?)').bind(id, u.id, Number(u.role === 'admin')).first<ClassRow>()
    return c ?? fail(404, 'Class not found.')
  }
  private async ownStudent(id: number) {
    const t = await this.user('teacher', 'admin')
    const s = await this.db
      .prepare("SELECT u.id, u.name, u.salt FROM users u JOIN classes c ON c.id = u.scope WHERE u.id = ? AND u.role = 'student' AND (c.teacher_id = ? OR ?)")
      .bind(id, t.id, Number(t.role === 'admin'))
      .first<{ id: number; name: string; salt: string }>()
    return s ?? fail(404, 'Student not found.')
  }

  async listClasses() {
    const t = await this.user('teacher')
    const { results } = await this.db
      .prepare(
        `SELECT c.id, c.name, c.code,
           (SELECT COUNT(*) FROM users u WHERE u.scope = c.id) AS students,
           (SELECT COUNT(*) FROM users u JOIN capstones k ON k.user_id = u.id WHERE u.scope = c.id AND k.submitted_at IS NOT NULL AND (k.graded_at IS NULL OR k.graded_at < k.submitted_at)) AS toGrade
         FROM classes c WHERE c.teacher_id = ? ORDER BY c.created_at DESC`,
      )
      .bind(t.id)
      .all()
    return json({ classes: results })
  }

  async createClass(b: Body) {
    const t = await this.user('teacher')
    const name = cleanName(b, 'name', 60)
    const n = await this.db.prepare('SELECT COUNT(*) AS n FROM classes WHERE teacher_id = ?').bind(t.id).first<{ n: number }>()
    if (n!.n >= MAX_CLASSES) fail(403, `You can have up to ${MAX_CLASSES} classes.`)
    for (let i = 0; i < 5; i++) {
      const row = await this.db
        .prepare('INSERT INTO classes (teacher_id, name, code, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id')
        .bind(t.id, name, newClassCode(), this.now)
        .first<{ id: number }>()
      if (row) return json({ id: row.id })
    }
    return fail(500, 'Could not make a class code. Please try again.')
  }

  async getClass(id: number) {
    const c = await this.ownClass(await this.user('teacher', 'admin'), id)
    const { results } = await this.db
      .prepare(
        `SELECT u.id, u.name, u.last_seen, p.level, p.completed, p.quiz_best, k.data, k.updated_at, k.submitted_at, k.grade, k.feedback, k.graded_at
         FROM users u JOIN progress p ON p.user_id = u.id LEFT JOIN capstones k ON k.user_id = u.id WHERE u.scope = ? ORDER BY u.name_key`,
      )
      .bind(id)
      .all<{ id: number; name: string; last_seen: number } & ProgressRow & CapstoneRow>()
    return json({
      class: { id: c.id, name: c.name, code: c.code, joinOpen: !!c.join_open, forumOpen: !!c.forum_open },
      students: results.map((r) => ({ id: r.id, name: r.name, lastSeen: r.last_seen, progress: progressOut(r), capstone: r.data ? capstoneOut(r) : null })),
    })
  }

  async updateClass(id: number, b: Body) {
    const c = await this.ownClass(await this.user('teacher', 'admin'), id)
    const flag = (k: string, old: number) => (typeof b[k] === 'boolean' ? Number(b[k]) : old)
    await this.db
      .prepare('UPDATE classes SET join_open = ?, forum_open = ?, forum_summary = ? WHERE id = ?')
      .bind(flag('joinOpen', c.join_open), flag('forumOpen', c.forum_open), 'forumSummary' in b ? text(b, 'forumSummary', 1000) : c.forum_summary, id)
      .run()
    return json({ ok: true })
  }

  async deleteClass(id: number) {
    await this.ownClass(await this.user('teacher', 'admin'), id)
    await this.db.batch([this.db.prepare("DELETE FROM users WHERE scope = ? AND role = 'student'").bind(id), this.db.prepare('DELETE FROM classes WHERE id = ?').bind(id)])
    return json({ ok: true })
  }

  async resetPin(id: number) {
    const s = await this.ownStudent(id)
    const pin = newPin()
    await this.db.batch([
      this.db.prepare('UPDATE users SET secret_hash = ?, fails = 0, locked_until = 0 WHERE id = ?').bind(await hashSecret(this.env, pin, s.salt), id),
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
    ])
    return json({ pin })
  }

  async removeStudent(id: number) {
    await this.ownStudent(id)
    await this.db.prepare('DELETE FROM users WHERE id = ?').bind(id).run()
    return json({ ok: true })
  }

  async grade(id: number, b: Body) {
    await this.ownStudent(id)
    const rubric = cleanRubric(b.rubric)
    if (Object.keys(rubric).length !== RUBRIC.length) fail(400, 'Give a mark for every part of the rubric.')
    const r = await this.db
      .prepare('UPDATE capstones SET grade = ?, feedback = ?, graded_at = ? WHERE user_id = ? AND submitted_at IS NOT NULL')
      .bind(JSON.stringify(rubric), text(b, 'feedback', 1500), this.now, id)
      .run()
    if (!r.meta.changes) fail(409, 'This student has not handed in a project yet.')
    return json({ capstone: capstoneOut(await this.capstoneRow(id)) })
  }

  /* AI study helper */

  /** Count one question if the day's limit isn't reached. */
  private async countAi(who: string, day: number, limit: number) {
    const row = await this.db
      .prepare('INSERT INTO ai_usage (who, day, count) VALUES (?1, ?2, 1) ON CONFLICT(who, day) DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count')
      .bind(who, day, limit)
      .first<{ count: number }>()
    return row?.count ?? null
  }

  /** Questions are sent to Cloudflare's AI and are never saved here. */
  async askAi(b: Body) {
    const u = await this.user()
    if (u.role === 'student') await this.studentsAllowed()
    if (u.role !== 'admin' && !(await this.settings()).ai) fail(403, 'The AI helper is switched off right now.')
    if (!this.env.AI) return fail(503, 'The AI helper is not set up yet.')
    if (!isLesson(b.lesson)) return fail(400, 'Open a lesson first.')
    const lesson = b.lesson
    // A student's level comes from their saved progress, so it can't be faked to get older answers.
    const saved = u.role === 'student' ? await this.db.prepare('SELECT level FROM progress WHERE user_id = ?').bind(u.id).first<{ level: string }>() : null
    const level = levelOf(saved?.level ?? b.level) as 'junior' | 'middle' | 'senior'

    const history: Message[] = (Array.isArray(b.messages) ? b.messages : [])
      .filter((m): m is Message => !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && !!m.content.trim())
      .slice(-5)
      .map((m) => ({ role: m.role, content: redact(m.content.trim()).slice(0, m.role === 'user' ? 400 : 1200) }))
    while (history[0]?.role === 'assistant') history.shift()
    if (history[history.length - 1]?.role !== 'user') return fail(400, 'Type a question first.')

    const day = Math.floor(this.now / DAY)
    const mine = await this.countAi(`u:${u.id}`, day, AI_PER_PERSON)
    if (mine === null) return fail(429, `You have asked ${AI_PER_PERSON} questions today. Come back tomorrow!`)
    if ((await this.countAi('all', day, AI_PER_DAY)) === null) return fail(429, 'The AI helper has answered all its questions for today. Please try again tomorrow.')
    await this.db.prepare('DELETE FROM ai_usage WHERE day < ?').bind(day - 30).run()
    try {
      return json({ ...(await ask(this.env.AI, level, lesson, history)), left: AI_PER_PERSON - mine })
    } catch (e) {
      console.error('AI helper', e instanceof Error ? e.message : e)
      await this.db.prepare('UPDATE ai_usage SET count = count - 1 WHERE who = ? AND day = ?').bind(`u:${u.id}`, day).run()
      return fail(503, 'The AI helper is busy right now. Please try again in a minute.')
    }
  }

  /* Class forum */

  /** Students use their own class; teachers name one of theirs. */
  private async forumClass(u: User, classId: unknown) {
    if (u.role !== 'student') return this.ownClass(u, Number(classId))
    return (await this.db.prepare('SELECT * FROM classes WHERE id = ?').bind(u.scope).first<ClassRow>()) ?? fail(404, 'Class not found.')
  }

  async forum(classId: unknown) {
    const u = await this.user()
    const c = await this.forumClass(u, classId)
    const [posts, replies] = await Promise.all([
      this.db
        .prepare('SELECT p.id, p.side, p.angle, p.body, p.user_id, u.name FROM posts p JOIN users u ON u.id = p.user_id WHERE p.class_id = ? ORDER BY p.id DESC LIMIT 300')
        .bind(c.id)
        .all<{ id: number; side: string; angle: string; body: string; user_id: number; name: string }>(),
      this.db
        .prepare('SELECT r.id, r.post_id, r.body, r.user_id, u.name, u.role, u.is_admin FROM replies r JOIN posts p ON p.id = r.post_id JOIN users u ON u.id = r.user_id WHERE p.class_id = ? ORDER BY r.id LIMIT 2000')
        .bind(c.id)
        .all<{ id: number; post_id: number; body: string; user_id: number; name: string; role: string; is_admin: number }>(),
    ])
    const staff = u.role !== 'student'
    return json({
      open: !!c.forum_open && (await this.settings()).forum,
      summary: c.forum_summary,
      posts: posts.results.map((p) => ({
        id: String(p.id),
        author: p.name,
        side: p.side,
        angle: p.angle,
        text: p.body,
        mine: p.user_id === u.id,
        canDelete: staff || p.user_id === u.id,
        replies: replies.results
          .filter((r) => r.post_id === p.id)
          .map((r) => ({ id: String(r.id), author: r.role === 'teacher' ? `${r.name} (${r.is_admin ? 'admin' : 'teacher'})` : r.name, text: r.body, mine: r.user_id === u.id, canDelete: staff || r.user_id === u.id })),
      })),
    })
  }

  async addPost(b: Body) {
    const u = await this.user('student')
    const c = await this.forumClass(u, null)
    if (!c.forum_open || !(await this.settings()).forum) fail(403, 'The forum is closed right now.')
    const side = ['for', 'against'].includes(b.side as string) ? b.side : fail(400, 'Choose for or against.')
    const angle = ['Cost', 'Grid', 'Fairness', 'Planet'].includes(b.angle as string) ? b.angle : fail(400, 'Choose the type of point.')
    const n = await this.db.prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?').bind(u.id).first<{ n: number }>()
    if (n!.n >= MAX_POSTS_PER_STUDENT) fail(403, `You can post up to ${MAX_POSTS_PER_STUDENT} arguments.`)
    await this.db.prepare('INSERT INTO posts (class_id, user_id, side, angle, body, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(c.id, u.id, side, angle, text(b, 'text', 500, 1), this.now).run()
    return json({ ok: true })
  }

  /** The class a post belongs to, if this person may see it. */
  private async postAccess(u: User, postId: number) {
    const p = await this.db
      .prepare('SELECT p.user_id, p.class_id, c.teacher_id, c.forum_open FROM posts p JOIN classes c ON c.id = p.class_id WHERE p.id = ?')
      .bind(postId)
      .first<{ user_id: number; class_id: number; teacher_id: number; forum_open: number }>()
    if (!p || (u.role === 'student' ? p.class_id !== u.scope : u.role === 'teacher' && p.teacher_id !== u.id)) return fail(404, 'Post not found.')
    return p
  }

  async addReply(postId: number, b: Body) {
    const u = await this.user()
    const p = await this.postAccess(u, postId)
    if (u.role === 'student') {
      if (!p.forum_open || !(await this.settings()).forum) fail(403, 'The forum is closed right now.')
      const n = await this.db.prepare('SELECT COUNT(*) AS n FROM replies WHERE user_id = ?').bind(u.id).first<{ n: number }>()
      if (n!.n >= 100) fail(403, 'You have reached the reply limit.')
    }
    await this.db.prepare('INSERT INTO replies (post_id, user_id, body, created_at) VALUES (?, ?, ?, ?)').bind(postId, u.id, text(b, 'text', 300, 1), this.now).run()
    return json({ ok: true })
  }

  async deletePost(id: number) {
    const u = await this.user()
    const p = await this.postAccess(u, id)
    if (u.role === 'student' && p.user_id !== u.id) fail(403, 'You can only delete your own posts.')
    await this.db.prepare('DELETE FROM posts WHERE id = ?').bind(id).run()
    return json({ ok: true })
  }

  async deleteReply(id: number) {
    const u = await this.user()
    const r = await this.db.prepare('SELECT post_id, user_id FROM replies WHERE id = ?').bind(id).first<{ post_id: number; user_id: number }>()
    if (!r) return fail(404, 'Reply not found.')
    await this.postAccess(u, r.post_id)
    if (u.role === 'student' && r.user_id !== u.id) fail(403, 'You can only delete your own replies.')
    await this.db.prepare('DELETE FROM replies WHERE id = ?').bind(id).run()
    return json({ ok: true })
  }

  /* Control panel */

  private async hasAdmin() {
    return !!(await this.db.prepare('SELECT 1 FROM users WHERE is_admin = 1 LIMIT 1').first())
  }

  /** Creates the one admin account. ADMIN_CODE proves it is the owner of the website. */
  private async adminSetup(b: Body) {
    await this.checkNetwork()
    if (!this.env.ADMIN_CODE) fail(503, 'The control panel is not set up yet.')
    const taken = 'There is already an admin account. Sign in instead.'
    if (await this.hasAdmin()) fail(403, taken)
    if (!same(await sha256(String(b.adminCode ?? '').trim()), await sha256(this.env.ADMIN_CODE!))) await this.wrongTry('That admin code is not right.')
    const name = cleanName(b, 'username', 40)
    const password = passwordOf(b)
    const salt = randomHex(16)
    const recovery = randomFrom(CODE_ALPHABET, 16)
    const row = await this.insertUser('teacher', ADMIN_SCOPE, name, salt, await hashSecret(this.env, password, salt), await hashSecret(this.env, recovery, salt), 1)
    if (!row) return fail(403, taken)
    return this.startSession(row.id, { recoveryCode: recovery.match(/.{4}/g)!.join('-') })
  }

  private async log(admin: User, action: string) {
    await this.db.batch([
      this.db.prepare('INSERT INTO admin_log (admin, action, created_at) VALUES (?, ?, ?)').bind(admin.name, action, this.now),
      this.db.prepare('DELETE FROM admin_log WHERE id <= (SELECT MAX(id) FROM admin_log) - 500'),
    ])
  }

  async admin(route: string, id: number, b: Body, query: URLSearchParams) {
    if (route === 'POST login') return this.passwordLogin(ADMIN_SCOPE, b)
    if (route === 'POST reset') return this.passwordReset(ADMIN_SCOPE, b)
    if (route === 'GET setup') return json({ needed: !(await this.hasAdmin()) })
    if (route === 'POST setup') return this.adminSetup(b)
    const me = await this.user('admin')

    // Never finds the admin, so nothing here can block, reset or delete that account.
    const person = async () =>
      (await this.db
        .prepare("SELECT u.id, u.role, u.name, u.salt, u.blocked, c.name AS className FROM users u LEFT JOIN classes c ON c.id = u.scope AND u.role = 'student' WHERE u.id = ? AND u.is_admin = 0")
        .bind(id)
        .first<{ id: number; role: string; name: string; salt: string; blocked: number; className: string | null }>()) ?? fail(404, 'Person not found.')
    const klass = async () => (await this.db.prepare('SELECT * FROM classes WHERE id = ?').bind(id).first<ClassRow>()) ?? fail(404, 'Class not found.')
    const label = (p: { role: string; name: string; className: string | null }) => (p.role === 'teacher' ? `teacher ${p.name}` : `student ${p.name} (${p.className})`)

    switch (route) {
      case 'GET overview': {
        const [counts, log] = await Promise.all([
          this.db
            .prepare(
              `SELECT (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_admin = 0) AS teachers, (SELECT COUNT(*) FROM classes) AS classes,
                 (SELECT COUNT(*) FROM users WHERE role = 'student') AS students, (SELECT COUNT(*) FROM users WHERE role = 'student' AND last_seen > ?) AS active,
                 (SELECT COUNT(*) FROM capstones WHERE submitted_at IS NOT NULL AND (graded_at IS NULL OR graded_at < submitted_at)) AS toGrade,
                 (SELECT COUNT(*) FROM posts) + (SELECT COUNT(*) FROM replies) AS posts, (SELECT COUNT(*) FROM users WHERE blocked = 1) AS blocked`,
            )
            .bind(this.now - 7 * DAY)
            .first(),
          this.db.prepare('SELECT id, admin, action, created_at AS at FROM admin_log ORDER BY id DESC LIMIT 50').all(),
        ])
        return json({ counts, log: log.results })
      }
      case 'GET teachers': {
        const { results } = await this.db
          .prepare(
            `SELECT u.id, u.name, u.blocked, u.created_at AS createdAt, u.last_seen AS lastSeen, (SELECT COUNT(*) FROM classes c WHERE c.teacher_id = u.id) AS classes,
               (SELECT COUNT(*) FROM users x JOIN classes c ON c.id = x.scope WHERE x.role = 'student' AND c.teacher_id = u.id) AS students
             FROM users u WHERE u.role = 'teacher' AND u.is_admin = 0 ORDER BY u.name_key LIMIT 500`,
          )
          .all()
        return json({ teachers: results })
      }
      case 'GET classes': {
        const { results } = await this.db
          .prepare(
            `SELECT c.id, c.name, c.code, c.join_open AS joinOpen, c.forum_open AS forumOpen, c.teacher_id AS teacherId, t.name AS teacher, (SELECT COUNT(*) FROM users u WHERE u.scope = c.id) AS students
             FROM classes c JOIN users t ON t.id = c.teacher_id ORDER BY c.name LIMIT 1000`,
          )
          .all()
        return json({ classes: results })
      }
      case 'GET students': {
        const q = nameKey((query.get('q') ?? '').trim().slice(0, 40)).replace(/[\\%_]/g, '\\$&')
        const cls = Number(query.get('class')) || 0
        const { results } = await this.db
          .prepare(
            `SELECT u.id, u.name, u.blocked, u.last_seen AS lastSeen, c.id AS classId, c.name AS className, t.name AS teacher
             FROM users u JOIN classes c ON c.id = u.scope JOIN users t ON t.id = c.teacher_id
             WHERE u.role = 'student' AND u.name_key LIKE ?1 ESCAPE '\\' AND (?2 = 0 OR c.id = ?2) ORDER BY u.name_key LIMIT 101`,
          )
          .bind(`%${q}%`, cls)
          .all()
        return json({ students: results.slice(0, 100), more: results.length > 100 })
      }
      case 'PATCH settings': {
        const old = await this.settings()
        const next = cleanSettings(old, b)
        const changed = (Object.keys(next) as (keyof Settings)[]).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(old[k]))
        if (changed.length) {
          await this.saveSetting('site', JSON.stringify(next)).run()
          const show = (v: unknown) => (typeof v === 'boolean' ? (v ? 'on' : 'off') : typeof v === 'string' ? `"${v}"` : JSON.stringify(v))
          await this.log(me, `Settings: ${changed.map((k) => `${k} ${show(next[k])}`).join(', ')}`.slice(0, 500))
        }
        return json({ settings: next })
      }
      case 'POST teacher-code': {
        const code = randomFrom(CODE_ALPHABET, 12).match(/.{4}/g)!.join('-')
        await this.saveSetting('teacher_code', await this.codeHash(code)).run()
        await this.log(me, 'Made a new teacher code')
        return json({ code })
      }
      case 'PATCH users/:id': {
        const p = await person()
        const blocked = typeof b.blocked === 'boolean' ? Number(b.blocked) : p.blocked
        await this.db.prepare('UPDATE users SET blocked = ? WHERE id = ?').bind(blocked, id).run()
        if (blocked) await this.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run()
        if (blocked !== p.blocked) await this.log(me, `${blocked ? 'Blocked' : 'Unblocked'} ${label(p)}`)
        return json({ ok: true })
      }
      case 'POST users/:id/reset': {
        const p = await person()
        const secret = p.role === 'student' ? newPin() : randomFrom(CODE_ALPHABET, 12).match(/.{4}/g)!.join('-')
        await this.db.batch([
          this.db.prepare('UPDATE users SET secret_hash = ?, fails = 0, locked_until = 0 WHERE id = ?').bind(await hashSecret(this.env, secret, p.salt), id),
          this.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
        ])
        await this.log(me, `New ${p.role === 'student' ? 'PIN' : 'password'} for ${label(p)}`)
        return json({ secret })
      }
      case 'DELETE users/:id': {
        const p = await person()
        // Students belong to a class by number only, so a teacher's students go first; the rest cascades.
        await this.db.batch([
          this.db.prepare("DELETE FROM users WHERE role = 'student' AND scope IN (SELECT id FROM classes WHERE teacher_id = ?)").bind(id),
          this.db.prepare('DELETE FROM users WHERE id = ?').bind(id),
        ])
        await this.log(me, `Deleted ${label(p)}`)
        return json({ ok: true })
      }
      case 'PATCH classes/:id': {
        const c = await klass()
        const teacherId = 'teacherId' in b ? Number(b.teacherId) : c.teacher_id
        const teacher = await this.db.prepare("SELECT name FROM users WHERE id = ? AND role = 'teacher' AND is_admin = 0").bind(teacherId).first<{ name: string }>()
        if (!teacher) return fail(400, 'Choose a teacher.')
        const name = 'name' in b ? cleanName(b, 'name', 60) : c.name
        const flag = (k: string, old: number) => (typeof b[k] === 'boolean' ? Number(b[k]) : old)
        const join = flag('joinOpen', c.join_open)
        const forum = flag('forumOpen', c.forum_open)
        await this.db.prepare('UPDATE classes SET teacher_id = ?, name = ?, join_open = ?, forum_open = ? WHERE id = ?').bind(teacherId, name, join, forum, id).run()
        const did = [
          name !== c.name && `renamed to ${name}`,
          teacherId !== c.teacher_id && `moved to ${teacher.name}`,
          join !== c.join_open && `joining ${join ? 'on' : 'off'}`,
          forum !== c.forum_open && `forum ${forum ? 'on' : 'off'}`,
        ].filter(Boolean)
        if (did.length) await this.log(me, `Class ${c.name}: ${did.join(', ')}`)
        return json({ ok: true })
      }
      case 'POST classes/:id/code': {
        const c = await klass()
        for (let i = 0; i < 5; i++) {
          const code = newClassCode()
          const r = await this.db.prepare('UPDATE OR IGNORE classes SET code = ? WHERE id = ?').bind(code, id).run()
          if (!r.meta.changes) continue
          await this.log(me, `New class code for ${c.name}`)
          return json({ code })
        }
        return fail(500, 'Could not make a class code. Please try again.')
      }
      case 'DELETE classes/:id': {
        const c = await klass()
        await this.db.batch([this.db.prepare("DELETE FROM users WHERE scope = ? AND role = 'student'").bind(id), this.db.prepare('DELETE FROM classes WHERE id = ?').bind(id)])
        await this.log(me, `Deleted class ${c.name}`)
        return json({ ok: true })
      }
      default: return fail(404, 'Not found.')
    }
  }
}

async function readBody(req: Request): Promise<Body> {
  const raw = await req.text()
  if (raw.length > 50_000) fail(413, 'That is too much text.')
  try {
    const v = raw ? JSON.parse(raw) : {}
    if (v && typeof v === 'object' && !Array.isArray(v)) return v as Body
  } catch {
    /* handled below */
  }
  return fail(400, 'Bad request.')
}

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  try {
    if (!env.DB || !env.PEPPER) fail(503, 'Accounts are not set up yet.')
    const { method } = request
    if (method !== 'GET') {
      // Block other websites from sending requests as the signed-in person.
      const site = request.headers.get('sec-fetch-site')
      const ok = site ? site === 'same-origin' : request.headers.get('origin') === new URL(request.url).origin
      if (!ok) fail(403, 'Request blocked.')
    }
    const api = new Api(env, request)
    const [a, id, sub] = (params.path as string[] | undefined) ?? []
    const path = (params.path as string[] | undefined) ?? []
    const n = /^\d+$/.test(id ?? '') ? Number(id) : 0
    const body = method === 'POST' || method === 'PUT' || method === 'PATCH' ? await readBody(request) : {}
    if (a === 'admin') {
      const target = /^\d+$/.test(path[2] ?? '') ? Number(path[2]) : 0
      return await api.admin(`${method} ${[path[1], target ? ':id' : path[2], path[3]].filter(Boolean).join('/')}`, target, body, new URL(request.url).searchParams)
    }
    const route = `${method} ${[a, n ? ':id' : id, sub].filter(Boolean).join('/')}`
    switch (route) {
      case 'GET me': return await api.me()
      case 'GET settings': return await api.getSettings()
      case 'POST password': return await api.changePassword(body)
      case 'POST logout': return await api.logout()
      case 'POST teacher/signup': return await api.teacherSignup(body)
      case 'POST teacher/login': return await api.passwordLogin(TEACHER_SCOPE, body)
      case 'POST teacher/reset': return await api.passwordReset(TEACHER_SCOPE, body)
      case 'POST student/join': return await api.studentJoin(body)
      case 'POST student/login': return await api.studentLogin(body)
      case 'PUT progress': return await api.saveProgress(body)
      case 'GET capstone': return await api.getCapstone()
      case 'PUT capstone': return await api.saveCapstone(body)
      case 'GET classes': return await api.listClasses()
      case 'POST classes': return await api.createClass(body)
      case 'GET classes/:id': return await api.getClass(n)
      case 'PATCH classes/:id': return await api.updateClass(n, body)
      case 'DELETE classes/:id': return await api.deleteClass(n)
      case 'POST students/:id/pin': return await api.resetPin(n)
      case 'PUT students/:id/grade': return await api.grade(n, body)
      case 'DELETE students/:id': return await api.removeStudent(n)
      case 'POST ai/ask': return await api.askAi(body)
      case 'GET forum': return await api.forum(new URL(request.url).searchParams.get('class'))
      case 'POST forum': return await api.addPost(body)
      case 'POST forum/:id/replies': return await api.addReply(n, body)
      case 'DELETE forum/:id': return await api.deletePost(n)
      case 'DELETE replies/:id': return await api.deleteReply(n)
      default: return fail(404, 'Not found.')
    }
  } catch (e) {
    const known = e instanceof ApiError
    if (!known) console.error(e)
    return new Response(JSON.stringify({ error: known ? e.message : 'Something went wrong. Please try again.' }), {
      status: known ? e.status : 500,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    })
  }
}
