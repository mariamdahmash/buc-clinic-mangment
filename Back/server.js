require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 random characters');
const http = require('http');
const app = require('./src/app');
const { attachSocketServer } = require('./src/socket');
const connectDB = require('./config/db');
const seedSuperAdmin = require('./config/seed');
const Clinic = require('./src/modules/Clinics/clinic.model');
const Booking = require('./src/modules/Bookings/booking.model');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await Promise.all(Object.values(require('./config/models')).map(model => model.init()));
    const clinics = await Clinic.find().select('+bookingSequence _id');
    await Promise.all(clinics.map(async (clinic) => {
      const latestBooking = await Booking.findOne({ clinicId: clinic._id, bookingNumber: { $type: 'number' } })
        .sort({ bookingNumber: -1 })
        .select('bookingNumber');
      await Clinic.updateOne(
        { _id: clinic._id },
        { $max: { bookingSequence: latestBooking?.bookingNumber || 0 } },
      );
    }));
    await seedSuperAdmin();

    console.log('Database connected successfully...');

    const server = http.createServer(app);
    const io = attachSocketServer(server);
    app.set('io', io);
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
    });
    process.on('unhandledRejection', (err) => {
      console.error('UNHANDLED REJECTION! 💥 Shutting down...', err);
      server.close(() => {
        process.exit(1);
      });
    });
  } catch (error) {
    console.error('Failed to connect to DB or start server:', error);
    process.exit(1);
  }
};

startServer();
