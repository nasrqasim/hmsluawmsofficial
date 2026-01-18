import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

// Unified API response helper
export const sendResponse = (success, data = null, message = '', errors = null) => {
  return {
    success,
    data,
    message,
    errors,
    timestamp: new Date().toISOString()
  };
};

// Error handling wrapper for Next.js API routes
export const asyncHandler = (fn) => async (request, context) => {
  try {
    return await fn(request, context);
  } catch (error) {
    console.error('Error:', error);

    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return NextResponse.json(sendResponse(false, null, 'Validation failed', errors), { status: 400 });
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return NextResponse.json(sendResponse(false, null, 'Duplicate entry', { [field]: `${field} must be unique` }), { status: 400 });
    }

    return NextResponse.json(sendResponse(false, null, error.message || 'Internal server error', process.env.NODE_ENV === 'development' ? error.stack : null), { status: 500 });
  }
};

// Auth middleware
export const requireAuth = async (req, res) => {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return NextResponse.json(sendResponse(false, null, 'Unauthorized'), { status: 401 });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return null; // Continue to actual handler
  } catch (err) {
    return NextResponse.json(sendResponse(false, null, 'Invalid or expired token'), { status: 401 });
  }
};

// Strict role-based guard (additive)
export const authorizeRole = (...roles) => async (req, res) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return NextResponse.json(sendResponse(false, null, 'Access Denied'), { status: 403 });
  }
  return null; // Continue to actual handler
};

// Helper to compute a read-scope for wardens
export const scopeForWarden = (base = {}) => async (req, res) => {
  req.scopeFilter = { ...base };
  if (req.user?.role === 'warden' && Array.isArray(req.user.assignedHostels) && req.user.assignedHostels.length > 0) {
    req.scopeFilter.assignedHostel = { $in: req.user.assignedHostels };
  }
  return null; // Continue to actual handler
};

// Prevent Read-Only roles from modifying data
export const preventReadOnly = async (req, res) => {
  const readOnlyRoles = ['Visitor', 'VC', 'Pro-VC', 'Director Student Affairs'];
  if (req.user && readOnlyRoles.includes(req.user.role)) {
    return NextResponse.json(sendResponse(false, null, 'Read-Only Access: Cannot perform this action'), { status: 403 });
  }
  return null; // Continue
};

// Warden-only access middleware; wardens can only access their assigned hostels
export const requireWarden = async (req, res) => {
  if (!req.user) {
    return NextResponse.json(sendResponse(false, null, 'Unauthorized'), { status: 401 });
  }
  if (req.user.role === 'admin' || req.user.role === 'staff' || req.user.role === 'prohost') {
    return null; // Continue
  }
  if (req.user.role !== 'warden') {
    return NextResponse.json(sendResponse(false, null, 'Forbidden'), { status: 403 });
  }
  return null; // Continue
};

// Activity log helper
export const createActivityLog = async (action, description, username, role = 'staff', hostel = null, entityType = 'System') => {
  try {
    // Import dynamically to avoid circular dependencies
    const { default: Log } = await import('../models/Log.js');
    await Log.create({
      action,
      description,
      username,
      role,
      hostel,
      entityType,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error creating activity log:', error);
  }
};

// Password hashing
export const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

// Password comparison
export const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// JWT token generation
export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
};

// JWT token verification
export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

// Normalize room number format (e.g., "b-2" -> "B-02", preserve existing format if already correct)
export const normalizeRoomNumber = (rn) => {
  if (!rn) return rn;
  const trimmed = String(rn).trim();
  const match = trimmed.match(/^([A-Za-z]+)[-\s]*(\d+)$/i);
  if (match) {
    const block = match[1].toUpperCase();
    const num = parseInt(match[2], 10);
    return `${block}-${String(num).padStart(2, '0')}`;
  }
  return trimmed;
};

// Generate unique Challan Number
export const generateChallanNumber = () => {
  // Format: CH-{Timestamp}-{Random3Digits}
  return `CH-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};
