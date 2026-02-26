import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
});

// ==================== JOBS ====================

export async function getAllJobs() {
  const result = await pool.query('SELECT * FROM jobs ORDER BY created_at DESC');
  return result.rows.map(rowToJob);
}

export async function getJobById(id: string) {
  const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
  return result.rows[0] ? rowToJob(result.rows[0]) : null;
}

export async function createJob(job: any) {
  const result = await pool.query(
    `INSERT INTO jobs (id, title, company, role, seniority, location, description, challenges, salary_range, required_skills, culture_fit, active, posted_at, company_description, product_solution, website, instagram, icp, tactical_mandate, ideal_profile, tech_stack, compensation_details, deadline, daily_routine)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
     RETURNING *`,
    [
      job.id, job.title, job.company, job.role, job.seniority, job.location,
      job.description || '', JSON.stringify(job.challenges || []),
      JSON.stringify(job.salaryRange || [0, 0]), JSON.stringify(job.requiredSkills || []),
      JSON.stringify(job.cultureFit || []), job.active !== false,
      job.postedAt || new Date().toISOString().split('T')[0],
      job.companyDescription || '', job.productSolution || null,
      job.website || '', job.instagram || '', job.icp || null,
      job.tacticalMandate || null, job.idealProfile || null,
      JSON.stringify(job.techStack || []), job.compensationDetails || '',
      job.deadline || '', JSON.stringify(job.dailyRoutine || [])
    ]
  );
  return rowToJob(result.rows[0]);
}

export async function updateJob(id: string, job: any) {
  const result = await pool.query(
    `UPDATE jobs SET title=$1, company=$2, role=$3, seniority=$4, location=$5, description=$6, challenges=$7, salary_range=$8, required_skills=$9, culture_fit=$10, active=$11, company_description=$12, product_solution=$13, website=$14, instagram=$15, icp=$16, tactical_mandate=$17, ideal_profile=$18, tech_stack=$19, compensation_details=$20, deadline=$21, daily_routine=$22, updated_at=NOW()
     WHERE id=$23 RETURNING *`,
    [
      job.title, job.company, job.role, job.seniority, job.location,
      job.description || '', JSON.stringify(job.challenges || []),
      JSON.stringify(job.salaryRange || [0, 0]), JSON.stringify(job.requiredSkills || []),
      JSON.stringify(job.cultureFit || []), job.active !== false,
      job.companyDescription || '', job.productSolution || null,
      job.website || '', job.instagram || '', job.icp || null,
      job.tacticalMandate || null, job.idealProfile || null,
      JSON.stringify(job.techStack || []), job.compensationDetails || '',
      job.deadline || '', JSON.stringify(job.dailyRoutine || []),
      id
    ]
  );
  return result.rows[0] ? rowToJob(result.rows[0]) : null;
}

export async function deleteJob(id: string) {
  await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
}

// ==================== CANDIDATES ====================

export async function getAllCandidates() {
  const result = await pool.query('SELECT * FROM candidates ORDER BY created_at DESC');
  return result.rows.map(rowToCandidate);
}

export async function getCandidateById(id: string) {
  const result = await pool.query('SELECT * FROM candidates WHERE id = $1', [id]);
  return result.rows[0] ? rowToCandidate(result.rows[0]) : null;
}

export async function createCandidate(candidate: any) {
  const result = await pool.query(
    `INSERT INTO candidates (id, name, role, seniority, avatar_url, bio, location, skills, salary_expectation, phone, resume_url, big_five, sub_traits, archetype, personality_summary, likely_behavior, area_of_potency, top_sub_traits, sincerity_score, challenge_submission, arena_submission)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
     RETURNING *`,
    [
      candidate.id, candidate.name, candidate.role, candidate.seniority,
      candidate.avatarUrl || '', candidate.bio || '', candidate.location || '',
      JSON.stringify(candidate.skills || []), candidate.salaryExpectation || 0,
      candidate.phone || '', candidate.resumeUrl || null,
      JSON.stringify(candidate.bigFive || {}), JSON.stringify(candidate.subTraits || {}),
      candidate.archetype || '', candidate.personalitySummary || '',
      candidate.likelyBehavior || '', candidate.areaOfPotency || '',
      JSON.stringify(candidate.topSubTraits || []), candidate.sincerityScore || 0,
      candidate.challengeSubmission ? JSON.stringify(candidate.challengeSubmission) : null,
      candidate.arenaSubmission ? JSON.stringify(candidate.arenaSubmission) : null
    ]
  );
  return rowToCandidate(result.rows[0]);
}

export async function updateCandidate(id: string, candidate: any) {
  const result = await pool.query(
    `UPDATE candidates SET name=$1, role=$2, seniority=$3, avatar_url=$4, bio=$5, location=$6, skills=$7, salary_expectation=$8, phone=$9, resume_url=$10, big_five=$11, sub_traits=$12, archetype=$13, personality_summary=$14, likely_behavior=$15, area_of_potency=$16, top_sub_traits=$17, sincerity_score=$18, challenge_submission=$19, arena_submission=$20, updated_at=NOW()
     WHERE id=$21 RETURNING *`,
    [
      candidate.name, candidate.role, candidate.seniority,
      candidate.avatarUrl || '', candidate.bio || '', candidate.location || '',
      JSON.stringify(candidate.skills || []), candidate.salaryExpectation || 0,
      candidate.phone || '', candidate.resumeUrl || null,
      JSON.stringify(candidate.bigFive || {}), JSON.stringify(candidate.subTraits || {}),
      candidate.archetype || '', candidate.personalitySummary || '',
      candidate.likelyBehavior || '', candidate.areaOfPotency || '',
      JSON.stringify(candidate.topSubTraits || []), candidate.sincerityScore || 0,
      candidate.challengeSubmission ? JSON.stringify(candidate.challengeSubmission) : null,
      candidate.arenaSubmission ? JSON.stringify(candidate.arenaSubmission) : null,
      id
    ]
  );
  return result.rows[0] ? rowToCandidate(result.rows[0]) : null;
}

export async function deleteCandidate(id: string) {
  await pool.query('DELETE FROM candidates WHERE id = $1', [id]);
}

// ==================== APPLICATIONS ====================

export async function getAllApplications() {
  const result = await pool.query('SELECT * FROM applications ORDER BY created_at DESC');
  return result.rows.map(rowToApplication);
}

export async function getApplicationsByJob(jobId: string) {
  const result = await pool.query('SELECT * FROM applications WHERE job_id = $1', [jobId]);
  return result.rows.map(rowToApplication);
}

export async function createApplication(app: any) {
  const result = await pool.query(
    `INSERT INTO applications (job_id, candidate_id, status, applied_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (job_id, candidate_id) DO UPDATE SET status = $3, updated_at = NOW()
     RETURNING *`,
    [app.jobId, app.candidateId, app.status || 'top_talent', app.appliedAt || new Date().toISOString().split('T')[0]]
  );
  return rowToApplication(result.rows[0]);
}

export async function updateApplicationStatus(jobId: string, candidateId: string, status: string) {
  const result = await pool.query(
    `UPDATE applications SET status = $1, updated_at = NOW() WHERE job_id = $2 AND candidate_id = $3 RETURNING *`,
    [status, jobId, candidateId]
  );
  return result.rows[0] ? rowToApplication(result.rows[0]) : null;
}

export async function deleteApplication(jobId: string, candidateId: string) {
  await pool.query('DELETE FROM applications WHERE job_id = $1 AND candidate_id = $2', [jobId, candidateId]);
}

// ==================== STATS ====================

export async function getDashboardStats() {
  const [jobsCount, candidatesCount, applicationsCount, hiredCount, activeJobsCount] = await Promise.all([
    pool.query('SELECT COUNT(*) as count FROM jobs'),
    pool.query('SELECT COUNT(*) as count FROM candidates'),
    pool.query('SELECT COUNT(*) as count FROM applications'),
    pool.query("SELECT COUNT(*) as count FROM applications WHERE status = 'hired'"),
    pool.query("SELECT COUNT(*) as count FROM jobs WHERE active = true"),
  ]);

  const roleDistribution = await pool.query(
    'SELECT role, COUNT(*) as count FROM candidates GROUP BY role ORDER BY count DESC'
  );

  const pipelineStats = await pool.query(
    'SELECT status, COUNT(*) as count FROM applications GROUP BY status'
  );

  return {
    totalJobs: parseInt(jobsCount.rows[0].count),
    totalCandidates: parseInt(candidatesCount.rows[0].count),
    totalApplications: parseInt(applicationsCount.rows[0].count),
    totalHired: parseInt(hiredCount.rows[0].count),
    activeJobs: parseInt(activeJobsCount.rows[0].count),
    roleDistribution: roleDistribution.rows.map(r => ({ role: r.role, count: parseInt(r.count) })),
    pipelineStats: pipelineStats.rows.map(r => ({ status: r.status, count: parseInt(r.count) })),
  };
}

// ==================== SEED ====================

export async function seedDatabase() {
  const existingJobs = await pool.query('SELECT COUNT(*) as count FROM jobs');
  if (parseInt(existingJobs.rows[0].count) > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  console.log('Seeding database with initial data...');
  const { MOCK_JOBS, MOCK_CANDIDATES } = await import('./services/mockData');

  for (const job of MOCK_JOBS) {
    await createJob(job);
  }
  console.log(`Seeded ${MOCK_JOBS.length} jobs.`);

  for (const candidate of MOCK_CANDIDATES) {
    await createCandidate(candidate);
  }
  console.log(`Seeded ${MOCK_CANDIDATES.length} candidates.`);

  const initialApps = [
    { jobId: 'j1', candidateId: 'c1', status: 'interview', appliedAt: '2023-10-26' },
    { jobId: 'j1', candidateId: 'c4', status: 'top_talent', appliedAt: '2023-10-27' },
    { jobId: 'j2', candidateId: 'c2', status: 'sent_to_company', appliedAt: '2023-10-22' },
  ];

  for (const app of initialApps) {
    await createApplication(app);
  }
  console.log(`Seeded ${initialApps.length} applications.`);
}

// ==================== AUTH ====================

interface CreateUserOptions {
  name: string;
  email: string;
  password: string;
  userRole: 'admin' | 'company' | 'candidate';
  cnpj?: string;
  companyName?: string;
  segment?: string;
  cpf?: string;
  whatsapp?: string;
  targetRole?: string;
}

export async function createUser(opts: CreateUserOptions) {
  const prefix = opts.userRole === 'admin' ? 'adm' : opts.userRole === 'company' ? 'emp' : 'usr';
  const id = `${prefix}_${Date.now()}`;
  const passwordHash = await bcrypt.hash(opts.password, 12);
  const bgColor = opts.userRole === 'admin' ? 'FF7F47' : opts.userRole === 'company' ? '4F46E5' : '10B981';
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(opts.name)}&background=${bgColor}&color=fff&bold=true`;
  const result = await pool.query(
    `INSERT INTO users (id, name, email, password_hash, avatar_url, user_role, cnpj, company_name, segment, cpf, whatsapp, target_role)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [id, opts.name, opts.email.toLowerCase(), passwordHash, avatarUrl, opts.userRole,
     opts.cnpj || null, opts.companyName || null, opts.segment || null,
     opts.cpf || null, opts.whatsapp || null, opts.targetRole || null]
  );
  return rowToUser(result.rows[0]);
}

export async function createCandidateFromAuth(opts: CreateUserOptions) {
  const user = await createUser(opts);
  const candidateId = `c${Date.now()}`;
  const candidate = await createCandidate({
    id: candidateId,
    name: opts.name,
    role: opts.targetRole || 'SDR',
    seniority: 'Júnior',
    location: '',
    skills: [],
    phone: opts.whatsapp || '',
    bigFive: { openness: 50, conscientiousness: 50, extraversion: 50, agreeableness: 50, stability: 50 },
    avatarUrl: user.avatarUrl,
  });
  await pool.query('UPDATE users SET linked_candidate_id = $1 WHERE id = $2', [candidateId, user.id]);
  return { ...user, linkedCandidateId: candidateId };
}

export async function getUserByEmail(email: string) {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  return result.rows[0] || null;
}

export async function getUserById(id: string) {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] ? rowToUser(result.rows[0]) : null;
}

export async function verifyPassword(email: string, password: string): Promise<any | null> {
  const row = await getUserByEmail(email);
  if (!row) return null;
  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) return null;
  await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [row.id]);
  return rowToUser(row);
}

export async function createSession(userId: string): Promise<string> {
  const id = 'sess_' + Date.now();
  const token = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await pool.query(
    `INSERT INTO user_sessions (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)`,
    [id, userId, token, expiresAt]
  );
  return token;
}

export async function getSessionUser(token: string) {
  const result = await pool.query(
    `SELECT u.* FROM user_sessions s JOIN users u ON s.user_id = u.id WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );
  return result.rows[0] ? rowToUser(result.rows[0]) : null;
}

export async function deleteSession(token: string) {
  await pool.query('DELETE FROM user_sessions WHERE token = $1', [token]);
}

export async function createInviteToken(email: string, invitedBy: string): Promise<string> {
  const id = 'inv_' + Date.now();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await pool.query(
    `INSERT INTO invite_tokens (id, email, token, invited_by, expires_at) VALUES ($1, $2, $3, $4, $5)`,
    [id, email.toLowerCase(), token, invitedBy, expiresAt]
  );
  return token;
}

export async function getInviteByToken(token: string) {
  const result = await pool.query(
    `SELECT * FROM invite_tokens WHERE token = $1 AND used = FALSE AND expires_at > NOW()`,
    [token]
  );
  return result.rows[0] || null;
}

export async function markInviteUsed(token: string) {
  await pool.query('UPDATE invite_tokens SET used = TRUE WHERE token = $1', [token]);
}

export async function adminCount(): Promise<number> {
  const result = await pool.query("SELECT COUNT(*) as count FROM users WHERE user_role = 'admin'");
  return parseInt(result.rows[0].count);
}

export async function userCount(): Promise<number> {
  const result = await pool.query('SELECT COUNT(*) as count FROM users');
  return parseInt(result.rows[0].count);
}

export async function getAllAdmins() {
  const result = await pool.query("SELECT * FROM users WHERE user_role = 'admin' ORDER BY created_at DESC");
  return result.rows.map(rowToUser);
}

export async function updateUserProfile(userId: string, fields: Record<string, any>) {
  const allowedCols: Record<string, string> = {
    companyBio: 'company_bio',
    companyLogo: 'company_logo',
    productDescription: 'product_description',
    icpDescription: 'icp_description',
    sectorChallenges: 'sector_challenges',
    onboardingCompleted: 'onboarding_completed',
    tradeName: 'trade_name',
    cnpj: 'cnpj',
    companyName: 'company_name',
    segment: 'segment',
  };
  const sets: string[] = [];
  const vals: any[] = [];
  let idx = 1;
  for (const [key, val] of Object.entries(fields)) {
    const col = allowedCols[key];
    if (!col) continue;
    sets.push(`${col} = $${idx}`);
    vals.push(val);
    idx++;
  }
  if (sets.length === 0) return null;
  vals.push(userId);
  const result = await pool.query(
    `UPDATE users SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
    vals
  );
  return result.rows[0] ? rowToUser(result.rows[0]) : null;
}

function rowToUser(row: any) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url,
    userRole: row.user_role,
    cnpj: row.cnpj,
    companyName: row.company_name,
    segment: row.segment,
    cpf: row.cpf,
    whatsapp: row.whatsapp,
    targetRole: row.target_role,
    linkedCandidateId: row.linked_candidate_id,
    companyBio: row.company_bio,
    companyLogo: row.company_logo,
    productDescription: row.product_description,
    icpDescription: row.icp_description,
    sectorChallenges: row.sector_challenges,
    onboardingCompleted: row.onboarding_completed || false,
    tradeName: row.trade_name,
    createdAt: row.created_at,
    lastLogin: row.last_login,
  };
}

// ==================== ROW MAPPERS ====================

function rowToJob(row: any) {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    role: row.role,
    seniority: row.seniority,
    location: row.location,
    description: row.description,
    challenges: row.challenges || [],
    salaryRange: row.salary_range || [0, 0],
    requiredSkills: row.required_skills || [],
    cultureFit: row.culture_fit || [],
    active: row.active,
    postedAt: row.posted_at,
    companyDescription: row.company_description,
    productSolution: row.product_solution,
    website: row.website,
    instagram: row.instagram,
    icp: row.icp,
    tacticalMandate: row.tactical_mandate,
    idealProfile: row.ideal_profile,
    techStack: row.tech_stack || [],
    compensationDetails: row.compensation_details,
    deadline: row.deadline,
    dailyRoutine: row.daily_routine || [],
  };
}

function rowToCandidate(row: any) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    seniority: row.seniority,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    location: row.location,
    skills: row.skills || [],
    salaryExpectation: parseFloat(row.salary_expectation) || 0,
    phone: row.phone,
    resumeUrl: row.resume_url,
    bigFive: row.big_five || {},
    subTraits: row.sub_traits || {},
    archetype: row.archetype,
    personalitySummary: row.personality_summary,
    likelyBehavior: row.likely_behavior,
    areaOfPotency: row.area_of_potency,
    topSubTraits: row.top_sub_traits || [],
    sincerityScore: parseFloat(row.sincerity_score) || 0,
    challengeSubmission: row.challenge_submission || undefined,
    arenaSubmission: row.arena_submission || undefined,
  };
}

function rowToApplication(row: any) {
  return {
    jobId: row.job_id,
    candidateId: row.candidate_id,
    status: row.status,
    appliedAt: row.applied_at,
  };
}
