import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AuthError } from "../../utils/authError";


export const validate =
  (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues[0].message;
      throw new AuthError(errors, 400);
    }
    req.body = result.data;

    next();
  };
