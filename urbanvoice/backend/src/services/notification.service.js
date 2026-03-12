const admin = require('firebase-admin');
const { Notification } = require('../models/Notification');
const User = require('../models/User');

// Initialize Firebase Admin (only once)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });
}

// ── SEND PUSH NOTIFICATION ────────────────────────────────────────────────
async function sendPush(fcmToken, title, body, data = {}) {
  if (!fcmToken) return;
  try {
    await admin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data: { ...data, click_action: 'FLUTTER_NOTIFICATION_CLICK' },
      android: { priority: 'high', notification: { sound: 'default' } },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    });
    console.log(`📨 Push sent to ${fcmToken.slice(0, 12)}…`);
  } catch (err) {
    console.error('Push notification error:', err.message);
  }
}

// ── CREATE + SEND NOTIFICATION ────────────────────────────────────────────
async function notify({ recipientId, type, title, body, icon = '🔔', data = {}, reportId = null, actorId = null, io = null }) {
  try {
    // Save to DB
    const notification = await Notification.create({
      recipient: recipientId,
      type, title, body, icon,
      data,
      report: reportId,
      actor:  actorId,
    });

    // Real-time via Socket.IO
    if (io) {
      io.to(`user_${recipientId}`).emit('new_notification', {
        id:        notification._id,
        type, title, body, icon, data,
        createdAt: notification.createdAt,
      });
    }

    // Push via FCM
    const user = await User.findById(recipientId).select('fcmToken');
    if (user?.fcmToken) await sendPush(user.fcmToken, title, body, data);

    return notification;
  } catch (err) {
    console.error('Notification error:', err.message);
  }
}

// ── CONVENIENCE HELPERS ───────────────────────────────────────────────────
module.exports = {
  notify,

  notifyStatusUpdate: (recipientId, trackingId, newStatus, reportId, io) =>
    notify({
      recipientId, type: 'status_update',
      icon: newStatus === 'Resolved' ? '✅' : '🔄',
      title: `Report ${trackingId} Updated`,
      body: `Your report is now: ${newStatus}`,
      data: { reportId: String(reportId), status: newStatus },
      reportId, io,
    }),

  notifyBadgeEarned: (recipientId, badge, io) =>
    notify({
      recipientId, type: 'badge_earned',
      icon: '🏅', title: 'New Badge Earned!',
      body: `You earned: ${badge}`,
      data: { badge }, io,
    }),

  notifyNewFollower: (recipientId, followerName, actorId, io) =>
    notify({
      recipientId, type: 'new_follower',
      icon: '👥', title: 'New Follower',
      body: `${followerName} started following you`,
      actorId, io,
    }),

  notifyUpvote: (recipientId, reportTitle, actorId, reportId, io) =>
    notify({
      recipientId, type: 'upvote',
      icon: '👍', title: 'Your report got an upvote!',
      body: `Someone upvoted: ${reportTitle}`,
      actorId, reportId, io,
    }),

  notifyComment: (recipientId, commenterName, actorId, reportId, io) =>
    notify({
      recipientId, type: 'comment',
      icon: '💬', title: 'New Comment',
      body: `${commenterName} commented on your report`,
      actorId, reportId, io,
    }),
};
