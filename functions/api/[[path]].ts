/**
 * Accounts API: sign-in, saved progress, classes, project grading and the class forum.
 * Runs as a Cloudflare Pages Function with a D1 database (see migrations/).
 */
interface Env {
  DB: D1Database
  /** Secret mixed into every password and PIN hash, so a leaked database alone can't be cracked. */
  PEPPER?: string
  /** People need this code to open a teacher account. */
  TEACHER_CODE?: string
}

interface User {
  id: number
  role: 'teacher' | 'student'
  scope: number
  name: string
}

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
    const user = await this.db.prepare('SELECT id, role, scope, name FROM users WHERE id = ?').bind(userId).first<User>()
    return json({ ...(await this.describe(user!)), ...extra }, { 'set-cookie': cookie(token, SESSION_DAYS * 86_400) })
  }

  private token() {
    return this.req.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})`))?.[1]
  }

  async user(role?: User['role']): Promise<User> {
    const token = this.token()
    const u =
      token &&
      (await this.db
        .prepare('SELECT u.id, u.role, u.scope, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?')
        .bind(await sha256(token), this.now)
        .first<User>())
    if (!u) return fail(401, 'Please sign in.')
    if (role && u.role !== role) return fail(403, `Only a ${role} can do that.`)
    return u
  }

  private async describe(u: User) {
    const user = { id: u.id, role: u.role, name: u.name }
    if (u.role === 'teacher') return { user }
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
      .prepare(`SELECT id, salt, ${column} AS hash, locked_until FROM users WHERE scope = ? AND name_key = ?`)
      .bind(scope, nameKey(name))
      .first<{ id: number; salt: string; hash: string | null; locked_until: number }>()
    if (u && u.locked_until > this.now) fail(429, 'Too many wrong tries. Wait 15 minutes, or ask your teacher for a new PIN.')
    // Hash even when the name is unknown, so timing doesn't reveal who exists.
    const hash = await hashSecret(this.env, secret, u?.salt ?? 'none')
    if (u?.hash && same(hash, u.hash)) return u.id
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
    if (!this.env.TEACHER_CODE) fail(503, 'Teacher sign-up is not set up yet.')
    if (!same(await sha256(String(b.teacherCode ?? '')), await sha256(this.env.TEACHER_CODE!))) await this.wrongTry('That teacher code is not right.')
    const name = cleanName(b, 'username', 40)
    const password = passwordOf(b)
    const salt = randomHex(16)
    const recovery = randomFrom(CODE_ALPHABET, 16)
    const row = await this.insertUser('teacher', 0, name, salt, await hashSecret(this.env, password, salt), await hashSecret(this.env, recovery, salt))
    if (!row) return fail(409, 'That username is taken. Try another one.')
    return this.startSession(row.id, { recoveryCode: recovery.match(/.{4}/g)!.join('-') })
  }

  private insertUser(role: string, scope: number, name: string, salt: string, hash: string, recovery: string | null) {
    return this.db
      .prepare('INSERT INTO users (role, scope, name, name_key, salt, secret_hash, recovery_hash, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id')
      .bind(role, scope, name, nameKey(name), salt, hash, recovery, this.now, this.now)
      .first<{ id: number }>()
  }

  async teacherLogin(b: Body) {
    await this.checkNetwork()
    return this.startSession(await this.checkSecret(0, text(b, 'username', 40), String(b.password ?? '').slice(0, 200), 'secret_hash', 'Wrong username or password.'))
  }

  async teacherReset(b: Body) {
    await this.checkNetwork()
    const password = passwordOf(b)
    const recovery = String(b.recoveryCode ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40)
    const id = await this.checkSecret(0, text(b, 'username', 40), recovery, 'recovery_hash', 'Wrong username or recovery code.')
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
    return this.startSession(await this.checkSecret(cls.id, text(b, 'nickname', 20).replace(/\s+/g, ' '), String(b.pin ?? '').slice(0, 6), 'secret_hash', message))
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

  /* Classes (teachers) */

  private async ownClass(teacher: User, id: number) {
    const c = await this.db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').bind(id, teacher.id).first<ClassRow>()
    return c ?? fail(404, 'Class not found.')
  }
  private async ownStudent(id: number) {
    const t = await this.user('teacher')
    const s = await this.db
      .prepare("SELECT u.id, u.name, u.salt FROM users u JOIN classes c ON c.id = u.scope WHERE u.id = ? AND u.role = 'student' AND c.teacher_id = ?")
      .bind(id, t.id)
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
    const c = await this.ownClass(await this.user('teacher'), id)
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
    const c = await this.ownClass(await this.user('teacher'), id)
    const flag = (k: string, old: number) => (typeof b[k] === 'boolean' ? Number(b[k]) : old)
    await this.db
      .prepare('UPDATE classes SET join_open = ?, forum_open = ?, forum_summary = ? WHERE id = ?')
      .bind(flag('joinOpen', c.join_open), flag('forumOpen', c.forum_open), 'forumSummary' in b ? text(b, 'forumSummary', 1000) : c.forum_summary, id)
      .run()
    return json({ ok: true })
  }

  async deleteClass(id: number) {
    await this.ownClass(await this.user('teacher'), id)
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

  /* Class forum */

  /** Students use their own class; teachers name one of theirs. */
  private async forumClass(u: User, classId: unknown) {
    if (u.role === 'teacher') return this.ownClass(u, Number(classId))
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
        .prepare('SELECT r.id, r.post_id, r.body, r.user_id, u.name, u.role FROM replies r JOIN posts p ON p.id = r.post_id JOIN users u ON u.id = r.user_id WHERE p.class_id = ? ORDER BY r.id LIMIT 2000')
        .bind(c.id)
        .all<{ id: number; post_id: number; body: string; user_id: number; name: string; role: string }>(),
    ])
    const teacher = u.role === 'teacher'
    return json({
      open: !!c.forum_open,
      summary: c.forum_summary,
      posts: posts.results.map((p) => ({
        id: String(p.id),
        author: p.name,
        side: p.side,
        angle: p.angle,
        text: p.body,
        mine: p.user_id === u.id,
        canDelete: teacher || p.user_id === u.id,
        replies: replies.results
          .filter((r) => r.post_id === p.id)
          .map((r) => ({ id: String(r.id), author: r.role === 'teacher' ? `${r.name} (teacher)` : r.name, text: r.body, mine: r.user_id === u.id, canDelete: teacher || r.user_id === u.id })),
      })),
    })
  }

  async addPost(b: Body) {
    const u = await this.user('student')
    const c = await this.forumClass(u, null)
    if (!c.forum_open) fail(403, 'Your teacher has closed the forum.')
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
    if (!p || (u.role === 'teacher' ? p.teacher_id !== u.id : p.class_id !== u.scope)) return fail(404, 'Post not found.')
    return p
  }

  async addReply(postId: number, b: Body) {
    const u = await this.user()
    const p = await this.postAccess(u, postId)
    if (u.role === 'student') {
      if (!p.forum_open) fail(403, 'Your teacher has closed the forum.')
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
    const n = /^\d+$/.test(id ?? '') ? Number(id) : 0
    const body = method === 'POST' || method === 'PUT' || method === 'PATCH' ? await readBody(request) : {}
    const route = `${method} ${[a, n ? ':id' : id, sub].filter(Boolean).join('/')}`
    switch (route) {
      case 'GET me': return await api.me()
      case 'POST logout': return await api.logout()
      case 'POST teacher/signup': return await api.teacherSignup(body)
      case 'POST teacher/login': return await api.teacherLogin(body)
      case 'POST teacher/reset': return await api.teacherReset(body)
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
