const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const requireCampusLead = require('../middleware/roleMiddleware');
const { getStats, getReports, resolveReport, removeListing } = require('../controllers/dashboardController');

router.get('/stats', requireAuth, requireCampusLead, getStats);
router.get('/reports', requireAuth, requireCampusLead, getReports);
router.patch('/reports/:id/resolve', requireAuth, requireCampusLead, resolveReport);
router.delete('/listings/:id', requireAuth, requireCampusLead, removeListing);

module.exports = router;