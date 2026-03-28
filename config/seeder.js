const User = require('../models/users');
const Service = require('../models/services');

const seedDatabase = async () => {
  try {
    // ── Seed Admin User ────────────────────────────────────────────────────────
    const adminExists = await User.findOne({ email: 'admin@salonhrr.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@salonhrr.com',
        password: 'admin123',
        role: 'admin',
        phone: '9876543210',
      });
      console.log('🌱 Admin user seeded');
    }

    // ── Seed Services ─────────────────────────────────────────────────────────
    const count = await Service.countDocuments();
    if (count === 0) {
      await Service.insertMany([
        { name: 'Haircut',    category: 'Hair',     duration: 45,  price: 350,  description: 'Classic haircut and styling' },
        { name: 'Hair Color', category: 'Hair',     duration: 120, price: 1200, description: 'Full hair coloring treatment' },
        { name: 'Facial',     category: 'Skin',     duration: 60,  price: 800,  description: 'Deep cleanse facial' },
        { name: 'Manicure',   category: 'Nails',    duration: 30,  price: 300,  description: 'Nail shaping and polish' },
        { name: 'Pedicure',   category: 'Nails',    duration: 40,  price: 400,  description: 'Foot care and nail polish' },
        { name: 'Massage',    category: 'Wellness', duration: 60,  price: 900,  description: 'Relaxing full-body massage' },
      ]);
      console.log('🌱 Services seeded (6 services)');
    }
  } catch (err) {
    console.error('❌ Seeder error:', err.message);
  }
};

module.exports = seedDatabase;
