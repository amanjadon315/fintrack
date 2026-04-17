// routes/profile.js
const express = require('express');
const router = express.Router();
const { updateProfile, updatePassword } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/', updateProfile);
router.put('/password', updatePassword);

module.exports = router;
