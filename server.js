require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const seedDatabase = require('./config/seeder');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`\n🌸 Salon HRR Server running on port ${PORT}`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}\n`);
  });
};

start();
