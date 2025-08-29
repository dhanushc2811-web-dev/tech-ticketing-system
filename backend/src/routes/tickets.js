const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Ticket = require('../models/Ticket');

const router = express.Router();

// Get all tickets (admin) or user's tickets (employee/resolver)
router.get('/', authenticateToken, async (req, res) => {
    try {
        let tickets;

        if (req.user.role === 'admin') {
            // Admins can see all tickets
            tickets = await Ticket.getAll();
        } else if (req.user.role === 'resolver') {
            // Resolvers can see tickets assigned to them
            tickets = await Ticket.getAssignedToUser(req.user.id);
        } else {
            // Employees can see tickets they created
            tickets = await Ticket.getByUserId(req.user.id);
        }

        res.json(tickets);
    } catch (error) {
        console.error('Get tickets error:', error);
        res.status(500).json({ message: 'Server error while fetching tickets' });
    }
});

// Get ticket by ID
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);
        const ticket = await Ticket.findById(ticketId);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Check if user can access this ticket
        if (req.user.role !== 'admin' &&
            ticket.created_by !== req.user.id &&
            ticket.assigned_to !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(ticket);
    } catch (error) {
        console.error('Get ticket error:', error);
        res.status(500).json({ message: 'Server error while fetching ticket' });
    }
});

// Create new ticket
router.post('/', [
    authenticateToken,
    body('title').isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
    body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { title, description, priority } = req.body;

        const ticketData = {
            title,
            description,
            priority: priority || 'medium',
            created_by: req.user.id
        };

        const ticket = await Ticket.create(ticketData);

        // Fetch the ticket with user details
        const newTicket = await Ticket.findById(ticket.id);

        res.status(201).json(newTicket);
    } catch (error) {
        console.error('Create ticket error:', error);
        res.status(500).json({ message: 'Server error while creating ticket' });
    }
});

// Update ticket (admin only for assignment, priority, deadline)
router.put('/:id', [
    authenticateToken,
    authorizeRoles('admin'),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
    body('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status'),
    body('assigned_to').optional().isInt().withMessage('Assigned to must be a valid user ID'),
    body('deadline').optional().isISO8601().withMessage('Deadline must be a valid date')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const ticketId = parseInt(req.params.id);
        const { priority, status, assigned_to, deadline } = req.body;

        const ticket = await Ticket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        const updates = {};
        if (priority !== undefined) updates.priority = priority;
        if (status !== undefined) updates.status = status;
        if (assigned_to !== undefined) updates.assigned_to = assigned_to;
        if (deadline !== undefined) updates.deadline = deadline;

        const updatedTicket = await Ticket.update(ticketId, updates);

        // Fetch the updated ticket with user details
        const ticketWithDetails = await Ticket.findById(updatedTicket.id);

        res.json(ticketWithDetails);
    } catch (error) {
        console.error('Update ticket error:', error);
        res.status(500).json({ message: 'Server error while updating ticket' });
    }
});

// Delete ticket (admin only)
router.delete('/:id', [
    authenticateToken,
    authorizeRoles('admin')
], async (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);

        const ticket = await Ticket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        await Ticket.delete(ticketId);
        res.json({ message: 'Ticket deleted successfully' });
    } catch (error) {
        console.error('Delete ticket error:', error);
        res.status(500).json({ message: 'Server error while deleting ticket' });
    }
});

// Get ticket statistics (admin only)
router.get('/stats/overview', [
    authenticateToken,
    authorizeRoles('admin')
], async (req, res) => {
    try {
        const stats = await Ticket.getStats();
        res.json(stats);
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error while fetching statistics' });
    }
});

module.exports = router;
