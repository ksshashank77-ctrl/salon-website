const webpush = require('web-push');
const User = require('../models/users');

// Initialize web-push
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    `mailto:${process.env.VAPID_EMAIL || 'admin@salonhrr.com'}`,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// POST /api/notifications/subscribe
exports.subscribe = async (req, res) => {
  try {
    const subscription = req.body;
    const user = await User.findById(req.user._id);
    
    // Avoid duplicates
    const alreadySubscribed = user.pushSubscriptions.some(sub => sub.endpoint === subscription.endpoint);
    if (!alreadySubscribed) {
      user.pushSubscriptions.push(subscription);
      await user.save();
    }
    
    res.status(201).json({ status: 'success', message: 'Subscribed to push notifications' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// Utility to send push to specific users
exports.sendToAdmin = async (title, body, url = '/admin.html') => {
  try {
    const admins = await User.find({ role: 'admin' });
    const payload = JSON.stringify({ title, body, url });

    for (const admin of admins) {
      const validSubscriptions = [];
      for (const sub of admin.pushSubscriptions) {
        try {
          await webpush.sendNotification(sub, payload);
          validSubscriptions.push(sub);
        } catch (err) {
          // If subscription is expired/invalid, don't keep it
          if (err.statusCode === 404 || err.statusCode === 410) {
            console.log('Expired subscription removed');
          } else {
            console.error('Push error:', err.message);
            validSubscriptions.push(sub); 
          }
        }
      }
      
      // Update admin to keep only valid subs
      if (validSubscriptions.length !== admin.pushSubscriptions.length) {
        admin.pushSubscriptions = validSubscriptions;
        await admin.save();
      }
    }
  } catch (err) {
    console.error('sendToAdmin logic error:', err);
  }
};
