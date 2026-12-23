import { AppError } from '../utils/AppError.js';

// Function ferot dei, tai requireRole('owner') ba requireRole('owner', 'admin') duto-i cholbe.
// Eta verifyToken er pore boshate hobe, karon req.user okhan theke ashe.
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new AppError(403, 'You do not have access');
  next();
};
