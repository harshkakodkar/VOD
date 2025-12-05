const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/user.controller');
const auth = require('../middleware/auth.middleware');

// auth
router.post('/register', ctrl.register);
router.post('/login', ctrl.login);

// CRUD 
router.get('/:id', auth, ctrl.getUser);
router.put('/:id', auth, ctrl.updateUser);
router.delete('/:id', auth, ctrl.deleteUser);

// subscription & payouts
router.post('/:id/subscribe', auth, ctrl.subscribe);
router.post('/:id/request-payout', auth, ctrl.requestPayout);

module.exports = router;
