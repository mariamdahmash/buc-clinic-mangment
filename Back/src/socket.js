const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const User = require('./modules/Auth/user.model');
const Clinic = require('./modules/Clinics/clinic.model');

const adminRoom = (clinicId) => `clinic-admin:${clinicId}`;
const publicRoom = (clinicId) => `clinic-public:${clinicId}`;

function attachSocketServer(server) {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const io = new Server(server, {
    cors: { origin: allowedOrigins, methods: ['GET', 'POST'] },
  });

  io.use(async (socket, next) => {
    try {
      const { token, clinicSlug } = socket.handshake.auth || {};
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        const user = await User.findById(decoded.id).select('_id role clinicId');
        if (!user || user.role !== 'clinicadmin' || !user.clinicId) {
          return next(new Error('غير مصرح بالاتصال الفوري'));
        }
        const clinic = await Clinic.findOne({ _id: user.clinicId, isActive: true }).select('_id');
        if (!clinic) return next(new Error('العيادة غير متاحة'));
        socket.data.clinicId = String(clinic._id);
        socket.data.role = 'clinicadmin';
        return next();
      }

      if (clinicSlug) {
        const clinic = await Clinic.findOne({ slug: clinicSlug, isActive: true }).select('_id');
        if (!clinic) return next(new Error('العيادة غير موجودة أو متوقفة'));
        socket.data.clinicId = String(clinic._id);
        socket.data.role = 'public';
        return next();
      }

      return next(new Error('بيانات الاتصال غير مكتملة'));
    } catch {
      return next(new Error('انتهت الجلسة أو بيانات الاتصال غير صالحة'));
    }
  });

  io.on('connection', (socket) => {
    const room = socket.data.role === 'clinicadmin'
      ? adminRoom(socket.data.clinicId)
      : publicRoom(socket.data.clinicId);
    socket.join(room);
  });

  return io;
}

function emitBookingCreated(io, booking) {
  if (!io || !booking) return;
  const payload = {
    _id: String(booking._id),
    clinicId: String(booking.clinicId),
    scheduleId: String(booking.scheduleId),
    doctorId: String(booking.doctorId),
    patientName: booking.patientName,
    phone: booking.phone,
    date: booking.date,
    startTime: booking.startTime,
    isActive: booking.isActive !== false,
    createdAt: booking.createdAt,
  };
  io.to(adminRoom(payload.clinicId)).emit('booking:new', payload);
  if (payload.isActive) {
    io.to(publicRoom(payload.clinicId)).emit('booking:slot-taken', {
      scheduleId: payload.scheduleId,
      date: payload.date,
      startTime: payload.startTime,
    });
  }
}

module.exports = { attachSocketServer, emitBookingCreated };
