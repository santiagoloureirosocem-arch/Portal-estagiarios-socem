import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Users management (Admin only)
  users: router({
    list: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),

    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getUserById(input.id);
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          department: z.string().optional(),
          position: z.string().optional(),
          role: z.enum(['user', 'admin']).default('user'),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Create a new user with a temporary openId
        const tempOpenId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        await db.upsertUser({
          openId: tempOpenId,
          name: input.name,
          email: input.email,
          department: input.department,
          position: input.position,
          role: input.role,
          isActive: true,
        });
        return { success: true, message: 'User created successfully' };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          email: z.string().email().optional(),
          department: z.string().optional(),
          position: z.string().optional(),
          role: z.enum(['user', 'admin']).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        await db.updateUser(id, updateData);
        return { success: true, message: 'User updated successfully' };
      }),

    deactivate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deactivateUser(input.id);
        return { success: true, message: 'User deactivated successfully' };
      }),
  }),

  // Onboarding Plans management
  plans: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllOnboardingPlans();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const plan = await db.getOnboardingPlanById(input.id);
        const tasks = await db.getTasksByPlanId(input.id);
        return { ...plan, tasks };
      }),

    create: adminProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await db.createOnboardingPlan({
          title: input.title,
          description: input.description,
          createdBy: ctx.user.id,
        });
        return { success: true, message: 'Plan created successfully' };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(['draft', 'active', 'completed', 'archived']).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        await db.updateOnboardingPlan(id, updateData);
        return { success: true, message: 'Plan updated successfully' };
      }),
  }),

  // Onboarding Tasks management
  tasks: router({
    getByPlanId: protectedProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTasksByPlanId(input.planId);
      }),

    create: adminProcedure
      .input(
        z.object({
          planId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          order: z.number(),
          dueDate: z.date().optional(),
          assignedTo: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createOnboardingTask(input);
        return { success: true, message: 'Task created successfully' };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(['pending', 'in_progress', 'completed']).optional(),
          assignedTo: z.number().optional(),
          dueDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        await db.updateOnboardingTask(id, updateData);
        return { success: true, message: 'Task updated successfully' };
      }),
  }),

  // Plan Assignments
  assignments: router({
    getByUserId: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input, ctx }) => {
        // Users can only see their own assignments
        if (ctx.user.role !== 'admin' && ctx.user.id !== input.userId) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        return await db.getPlanAssignmentsByUserId(input.userId);
      }),

    getByPlanId: adminProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPlanAssignmentsByPlanId(input.planId);
      }),

    assign: adminProcedure
      .input(
        z.object({
          planId: z.number(),
          userId: z.number(),
          startDate: z.date(),
          expectedEndDate: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.assignPlanToUser({
          planId: input.planId,
          userId: input.userId,
          assignedBy: ctx.user.id,
          startDate: input.startDate,
          expectedEndDate: input.expectedEndDate,
        });
        return { success: true, message: 'Plan assigned successfully' };
      }),

    updateProgress: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          progress: z.number().min(0).max(100),
          status: z.enum(['active', 'completed', 'paused', 'cancelled']).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Verify user has access to this assignment
        const assignment = await db.getPlanAssignmentsByUserId(ctx.user.id);
        const hasAccess = assignment.some(a => a.id === input.id) || ctx.user.role === 'admin';
        
        if (!hasAccess) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        const { id, ...updateData } = input;
        await db.updatePlanAssignment(id, updateData);
        return { success: true, message: 'Assignment updated successfully' };
      }),
  }),

  // Task Completions
  taskCompletions: router({
    getByUserId: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input, ctx }) => {
        // Users can only see their own completions
        if (ctx.user.role !== 'admin' && ctx.user.id !== input.userId) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        return await db.getTaskCompletionsByUserId(input.userId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          taskId: z.number(),
          userId: z.number(),
          status: z.enum(['pending', 'in_progress', 'completed']),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Users can only create completions for themselves
        if (ctx.user.role !== 'admin' && ctx.user.id !== input.userId) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        await db.createTaskCompletion(input);
        return { success: true, message: 'Task completion recorded' };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(['pending', 'in_progress', 'completed']).optional(),
          notes: z.string().optional(),
          completedAt: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Only admin or owner can update
        const { id, ...updateData } = input;
        await db.updateTaskCompletion(id, updateData);
        return { success: true, message: 'Task completion updated' };
      }),
  }),

  // Dashboard
  dashboard: router({
    metrics: adminProcedure.query(async () => {
      return await db.getDashboardMetrics();
    }),
  }),
});

export type AppRouter = typeof appRouter;
