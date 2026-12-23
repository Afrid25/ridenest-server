import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

function sendError(res, status, message, errors) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}

// Zod er error list ke { fieldName: message } object banai, form e dekhanor jonno.
function zodToFieldErrors(error) {
  const errors = {};
  for (const issue of error.issues) {
    const field = issue.path.join('.') || 'body';
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

// Express error handler e 4 ta parameter lagei, na hole Express take error handler dhorbe na.
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) return sendError(res, err.status, err.message);

  if (err instanceof ZodError) {
    return sendError(res, 400, 'Validation failed', zodToFieldErrors(err));
  }

  if (err.type === 'entity.parse.failed') return sendError(res, 400, 'Invalid JSON');

  // Bhul ObjectId dile CastError ashe, user er kache eta "paoa jay ni".
  if (err.name === 'CastError') return sendError(res, 404, 'Not found');

  // Unique index e atke gele (service handle na korle) 409.
  if (err.code === 11000) return sendError(res, 409, 'Already exists');

  // Asol karon log e rakhi, kintu user ke stack ba detail dekhai na.
  console.error(err);
  return sendError(res, 500, 'Something went wrong');
}
