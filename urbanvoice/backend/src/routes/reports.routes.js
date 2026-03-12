const express = require('express');
const r = express.Router();
const c = require('../controllers/reports.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

r.get('/',                       protect, c.getReports);
r.get('/my',                     protect, c.getMyReports);
r.get('/track/:trackingId',      protect, c.getByTrackingId);
r.get('/leaderboard',            c.getLeaderboard);
r.get('/:id',                    protect, c.getReport);

r.post('/',                      protect, upload.array('images', 5), c.createReport);
r.put('/:id/upvote',             protect, c.toggleUpvote);
r.put('/:id/save',               protect, c.toggleSave);
r.post('/:id/comments',          protect, c.addComment);
r.put('/:id/status',             protect, authorize('authority', 'admin'), c.updateStatus);
r.post('/:id/rate',              protect, c.rateReport);

module.exports = r;
