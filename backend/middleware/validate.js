import { validationResult } from 'express-validator';
import { ApiError } from '../utils/apiError.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, formatted[0].message, formatted));
  }
  return next();
}
