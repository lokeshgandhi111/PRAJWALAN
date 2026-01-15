import express from 'express';
import supabase from '../config/supabase.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all rounds
router.get('/', authenticate, async (req, res) => {
  try {
    const { data: rounds, error } = await supabase
      .from('rounds')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({ rounds });
  } catch (error) {
    console.error('Get rounds error:', error);
    res.status(500).json({ error: 'Failed to fetch rounds' });
  }
});

// Get single round
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: round, error } = await supabase
      .from('rounds')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({ round });
  } catch (error) {
    console.error('Get round error:', error);
    res.status(500).json({ error: 'Failed to fetch round' });
  }
});

// Create round (Admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, status } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Round name is required' });
    }

    const { data: round, error } = await supabase
      .from('rounds')
      .insert({
        name,
        status: status || 'upcoming'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Round created successfully',
      round
    });
  } catch (error) {
    console.error('Create round error:', error);
    res.status(500).json({ error: 'Failed to create round' });
  }
});

// Update round (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (status !== undefined) updates.status = status;

    const { data: round, error } = await supabase
      .from('rounds')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Round updated successfully',
      round
    });
  } catch (error) {
    console.error('Update round error:', error);
    res.status(500).json({ error: 'Failed to update round' });
  }
});

// Delete round (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('rounds')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Round deleted successfully' });
  } catch (error) {
    console.error('Delete round error:', error);
    res.status(500).json({ error: 'Failed to delete round' });
  }
});

export default router;
