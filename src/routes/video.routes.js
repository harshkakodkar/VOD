const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/video.controller');
const auth = require('../middleware/auth.middleware');


router.get('/', ctrl.listVideos);
router.get('/:id', ctrl.getVideo);

// create and watch
router.post('/', auth, ctrl.createVideo);
router.post('/:id/watch', auth, ctrl.watchVideo);

module.exports = router;
