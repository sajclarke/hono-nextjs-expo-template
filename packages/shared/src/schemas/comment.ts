import { z } from "zod";

export const CommentSchema = z.object({
  id: z.string().uuid(),
  reportId: z.string().uuid(),
  userId: z.string(),
  text: z.string().min(1, "Comment cannot be empty"),
  createdAt: z.string().datetime(),
});
export type Comment = z.infer<typeof CommentSchema>;

export const CreateCommentInputSchema = z.object({
  text: z.string().min(1, "Comment cannot be empty"),
});
export type CreateCommentInput = z.infer<typeof CreateCommentInputSchema>;
