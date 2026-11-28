const service = require('./public.service');
const { emitBookingCreated } = require('../../socket');
const { publicBooking } = require('../Bookings/booking.validation');
const { id } = require('../../utils/validation');
const getClinicBySlug = async (req, res) => res.json({ success: true, data: await service.getClinicBySlug(req.params.slug) });
const getSlots = async (req, res) => res.json({ success: true, data: await service.getSlots(req.params.slug, id.parse(req.params.id)) });
const createBooking = async (req, res) => {
  const data = publicBooking.parse(req.body);
  const created = await service.createBooking(req.params.slug, data);
  emitBookingCreated(req.app.get('io'), created.booking);
  res.status(201).json({ success: true, data: created.confirmation });
};
module.exports = { getClinicBySlug, getSlots, createBooking };
