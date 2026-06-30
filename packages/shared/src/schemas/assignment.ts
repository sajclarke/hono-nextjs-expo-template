import { z } from "zod";

export const AssignmentSchema = z.object({
  id: z.string().uuid(),
  reportId: z.string().uuid(),
  assignedTo: z.string(),
  assignedBy: z.string(),
  assignedAt: z.string().datetime(),
});
export type Assignment = z.infer<typeof AssignmentSchema>;

export const CreateAssignmentInputSchema = z.object({
  assignedTo: z.string().min(1, "Assignee is required"),
});
export type CreateAssignmentInput = z.infer<typeof CreateAssignmentInputSchema>;
