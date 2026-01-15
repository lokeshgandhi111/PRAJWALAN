import express from 'express';
import supabase from '../config/supabase.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all tasks (with optional filters)
router.get('/', authenticate, async (req, res) => {
  try {
    const { team_id, round_id } = req.query;
    
    let query = supabase
      .from('tasks')
      .select(`
        *,
        teams (
          id,
          name
        ),
        rounds (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false });

    // If user is a team lead, only show their team's tasks
    if (req.user.role === 'team_lead') {
      query = query.eq('team_id', req.user.team_id);
    } else {
      // Admin can filter by team
      if (team_id) {
        query = query.eq('team_id', team_id);
      }
    }

    if (round_id) {
      query = query.eq('round_id', round_id);
    }

    const { data: tasks, error } = await query;

    if (error) throw error;

    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get tasks for specific team
router.get('/team/:teamId', authenticate, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { round_id } = req.query;

    // Team leads can only see their own team's tasks
    if (req.user.role === 'team_lead' && req.user.team_id !== teamId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let query = supabase
      .from('tasks')
      .select(`
        *,
        rounds (
          id,
          name
        )
      `)
      .eq('team_id', teamId)
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false });

    if (round_id) {
      query = query.eq('round_id', round_id);
    }

    const { data: tasks, error } = await query;

    if (error) throw error;

    res.json({ tasks });
  } catch (error) {
    console.error('Get team tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch team tasks' });
  }
});

// Get single task
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: task, error } = await supabase
      .from('tasks')
      .select(`
        *,
        teams (
          id,
          name
        ),
        rounds (
          id,
          name
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    // Team leads can only see their own team's tasks
    if (req.user.role === 'team_lead' && task.team_id !== req.user.team_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// Create task (Admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { team_id, round_id, given, to_do, priority } = req.body;

    if (!team_id || !round_id || !given || !to_do) {
      return res.status(400).json({ 
        error: 'team_id, round_id, given, and to_do are required' 
      });
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        team_id,
        round_id,
        given,
        to_do,
        priority: priority || 'normal',
        admin_status: 'not_completed'
      })
      .select(`
        *,
        teams (
          id,
          name
        ),
        rounds (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { given, to_do, priority, admin_status, admin_remark } = req.body;

    const updates = { updated_at: new Date().toISOString() };
    if (given !== undefined) updates.given = given;
    if (to_do !== undefined) updates.to_do = to_do;
    if (priority !== undefined) updates.priority = priority;
    if (admin_status !== undefined) updates.admin_status = admin_status;
    if (admin_remark !== undefined) updates.admin_remark = admin_remark;

    const { data: task, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        teams (
          id,
          name
        ),
        rounds (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Update task status only (Admin only)
router.put('/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { admin_status, admin_remark } = req.body;

    if (!admin_status) {
      return res.status(400).json({ error: 'admin_status is required' });
    }

    if (!['done', 'in_progress', 'not_completed'].includes(admin_status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be done, in_progress, or not_completed' 
      });
    }

    const updates = {
      admin_status,
      updated_at: new Date().toISOString()
    };
    if (admin_remark !== undefined) updates.admin_remark = admin_remark;

    const { data: task, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Task status updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({ error: 'Failed to update task status' });
  }
});

// Delete task (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
