import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, onboardingPlans, onboardingTasks, planAssignments, taskCompletions } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "department", "position"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (user.isActive !== undefined) {
      values.isActive = user.isActive;
      updateSet.isActive = user.isActive;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).where(eq(users.isActive, true));
}

export async function updateUser(id: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(users).set({ ...data, updatedAt: new Date() }).where(eq(users.id, id));
  return await getUserById(id);
}

export async function deactivateUser(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(users).set({ isActive: false, updatedAt: new Date() }).where(eq(users.id, id));
  return await getUserById(id);
}

// Onboarding Plans queries
export async function createOnboardingPlan(data: { title: string; description?: string; createdBy: number }) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(onboardingPlans).values({
    title: data.title,
    description: data.description,
    createdBy: data.createdBy,
  });

  return result;
}

export async function getOnboardingPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(onboardingPlans).where(eq(onboardingPlans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllOnboardingPlans() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(onboardingPlans).orderBy(desc(onboardingPlans.createdAt));
}

export async function updateOnboardingPlan(id: number, data: Partial<{ title: string; description: string; status: 'draft' | 'active' | 'completed' | 'archived' }>) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(onboardingPlans).set({ ...data, updatedAt: new Date() }).where(eq(onboardingPlans.id, id));
  return await getOnboardingPlanById(id);
}

// Onboarding Tasks queries
export async function createOnboardingTask(data: { planId: number; title: string; description?: string; order: number; dueDate?: Date; assignedTo?: number }) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(onboardingTasks).values(data);
  return result;
}

export async function getTasksByPlanId(planId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(onboardingTasks).where(eq(onboardingTasks.planId, planId)).orderBy(onboardingTasks.order);
}

export async function updateOnboardingTask(id: number, data: Partial<{ title: string; description: string; status: 'pending' | 'in_progress' | 'completed'; assignedTo: number; dueDate: Date }>) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(onboardingTasks).set({ ...data, updatedAt: new Date() }).where(eq(onboardingTasks.id, id));
  return await db.select().from(onboardingTasks).where(eq(onboardingTasks.id, id)).limit(1);
}

// Plan Assignments queries
export async function assignPlanToUser(data: { planId: number; userId: number; assignedBy: number; startDate: Date; expectedEndDate?: Date }) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(planAssignments).values(data);
  return result;
}

export async function getPlanAssignmentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(planAssignments).where(eq(planAssignments.userId, userId)).orderBy(desc(planAssignments.createdAt));
}

export async function getPlanAssignmentsByPlanId(planId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(planAssignments).where(eq(planAssignments.planId, planId));
}

export async function updatePlanAssignment(id: number, data: Partial<{ status: 'active' | 'completed' | 'paused' | 'cancelled'; progress: number }>) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(planAssignments).set({ ...data, updatedAt: new Date() }).where(eq(planAssignments.id, id));
  return await db.select().from(planAssignments).where(eq(planAssignments.id, id)).limit(1);
}

// Task Completions queries
export async function createTaskCompletion(data: { taskId: number; userId: number; status: 'pending' | 'in_progress' | 'completed'; notes?: string }) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(taskCompletions).values(data);
  return result;
}

export async function getTaskCompletionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(taskCompletions).where(eq(taskCompletions.userId, userId));
}

export async function getTaskCompletionsByTaskId(taskId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(taskCompletions).where(eq(taskCompletions.taskId, taskId));
}

export async function updateTaskCompletion(id: number, data: Partial<{ status: 'pending' | 'in_progress' | 'completed'; completedAt: Date; notes: string }>) {
  const db = await getDb();
  if (!db) return undefined;

  await db.update(taskCompletions).set({ ...data, updatedAt: new Date() }).where(eq(taskCompletions.id, id));
  return await db.select().from(taskCompletions).where(eq(taskCompletions.id, id)).limit(1);
}

// Dashboard metrics
export async function getDashboardMetrics() {
  const db = await getDb();
  if (!db) return { activeInterns: 0, activePlans: 0, pendingTasks: 0 };

  const activeInterns = await db.select().from(users).where(and(eq(users.isActive, true), eq(users.role, 'user')));
  const activePlans = await db.select().from(planAssignments).where(eq(planAssignments.status, 'active'));
  const pendingTasks = await db.select().from(taskCompletions).where(eq(taskCompletions.status, 'pending'));

  return {
    activeInterns: activeInterns.length,
    activePlans: activePlans.length,
    pendingTasks: pendingTasks.length,
  };
}
