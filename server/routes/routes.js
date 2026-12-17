const express = require('express');
const controller = require('../controllers/routes.controller');
const { requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/',    controller.getAll);
// Writes are setup edits — admin/superadmin only, not the accountant.
router.post('/',   requireFullAdmin, controller.create);
router.put('/:id', requireFullAdmin, controller.update);
router.delete('/:id', requireFullAdmin, controller.remove);

module.exports = router;
