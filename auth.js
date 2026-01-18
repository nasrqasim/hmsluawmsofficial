import jwt from 'jsonwebtoken';
import { headers } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;

export async function verifyToken(req) {
    if (!JWT_SECRET) {
        throw new Error('Please define the JWT_SECRET environment variable inside .env.local');
    }
    try {
        const token = req.headers.get('Authorization')?.split(' ')[1];
        if (!token) return null;

        const decoded = jwt.verify(token, JWT_SECRET);
        return decoded;
    } catch (error) {
        return null;
    }
}

export function checkRole(user, allowedRoles) {
    if (!user || !user.role) return false;
    return allowedRoles.includes(user.role);
}

export function checkHostelAccess(user, hostelName) {
    if (!user) return false;
    if (user.role === 'Admin') return true;
    if (user.role === 'Warden') {
        return user.assignedHostels && user.assignedHostels.includes(hostelName);
    }
    return false; // Visitors/others don't have manage access usually, but for read access this might differ
}

export function isReadOnly(user) {
    const readOnlyRoles = ['Visitor', 'VC', 'Pro-VC', 'Director Student Affairs'];
    return readOnlyRoles.includes(user.role);
}
