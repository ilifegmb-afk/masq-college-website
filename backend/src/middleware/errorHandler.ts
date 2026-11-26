import type { NextFunction, Request, Response } from "express";

// Catches errors thrown in controllers
export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
};
