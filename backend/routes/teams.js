import express from 'express';
import supabase from '../config/supabase.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all teams
router.get('/', authenticate, async (req, res) => {
  try {
    const { data: teams, error } = await supabase
      .from('teams')
      .select(`
        id,
        name,
        is_active,
        current_round_id,
        created_at,
        team_lead_user_id,
        users!fk_team_lead (
          id,
          email
        ),
        rounds (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ teams });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

// Get single team
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: team, error } = await supabase
      .from('teams')
      .select(`
        id,
        name,
        is_active,
        current_round_id,
        created_at,
        team_lead_user_id,
        users!fk_team_lead (
          id,
          email
        ),
        rounds (
          id,
          name
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({ team });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({ error: 'Failed to fetch team' });
  }
});

// Create team (Admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    // Get first round as default
    const { data: firstRound } = await supabase
      .from('rounds')
      .select('id')
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    const { data: team, error } = await supabase
      .from('teams')
      .insert({
        name,
        current_round_id: firstRound?.id || null
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Team created successfully',
      team
    });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({ error: 'Failed to create team' });
  }
});

// Update team (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, is_active, current_round_id } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (is_active !== undefined) updates.is_active = is_active;
    if (current_round_id !== undefined) updates.current_round_id = current_round_id;

    const { data: team, error } = await supabase
      .from('teams')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Team updated successfully',
      team
    });
  } catch (error) {
    console.error('Update team error:', error);
    res.status(500).json({ error: 'Failed to update team' });
  }
});

// Advance team to next round (Admin only)
router.put('/:id/advance', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { next_round_id } = req.body;

    if (!next_round_id) {
      return res.status(400).json({ error: 'Next round ID is required' });
    }

    const { data: team, error } = await supabase
      .from('teams')
      .update({ current_round_id: next_round_id })
      .eq('id', id)
      .select(`
        *,
        rounds (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    res.json({
      message: 'Team advanced to next round successfully',
      team
    });
  } catch (error) {
    console.error('Advance team error:', error);
    res.status(500).json({ error: 'Failed to advance team' });
  }
});

// Delete team (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('teams')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    console.error('Delete team error:', error);
    res.status(500).json({ error: 'Failed to delete team' });
  }
});

export default router;
