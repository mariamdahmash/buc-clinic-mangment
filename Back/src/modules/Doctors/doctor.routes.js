const router = require('express').Router();
const controller = require('./doctor.controller');
const { protect, authorize } = require('../../../middlewares/auth.middleware');

router.use(protect, authorize('clinicadmin'));

router.get('/', controller.getAll);
router.post('/', require('express').json({ limit: '512kb' }), controller.create);
router.put('/:id', require('express').json({ limit: '512kb' }), controller.update);
router.patch('/:id/status', controller.setStatus);
router.delete('/:id', controller.remove);

module.exports = router;
