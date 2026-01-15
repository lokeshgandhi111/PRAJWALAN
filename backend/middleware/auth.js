import jwt from 'jsonwebtoken';
import supabase from '../config/supabase.js';

// Authenticate JWT token
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Fetch user from database to ensure they still exist
      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, role, team_id')
        .eq('id', decoded.userId)
        .single();

      if (error || !user) {
        return res.status(401).json({ error: 'User not found' });
      }

      req.user = user;
      next();
    } catch (jwtError) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

// Require admin role
export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Require team lead role
export const requireTeamLead = (req, res, next) => {
  if (req.user.role !== 'team_lead') {
    return res.status(403).json({ error: 'Team Lead access required' });
  }
  next();
};

// Allow admin or team lead
export const requireAuth = (req, res, next) => {
  if (!['admin', 'team_lead'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};
