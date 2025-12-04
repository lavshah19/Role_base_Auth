import { Request, Response, NextFunction } from "express";
import { AuthError } from "../../utils/authError";
import { RateLimitError } from "../../utils/rateLimitError";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {

  if (err instanceof RateLimitError) {
    return res.status(429).json({
      success: false,
      message: err.message,
      retryAfter: err.retryAfter,
    });
  }

  if (err instanceof AuthError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};
