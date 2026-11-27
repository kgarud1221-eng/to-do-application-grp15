
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  generateDailyPlan
} = require('../controllers/plannerController');

router.use(authMiddleware);

router.post('/generate', generateDailyPlan);

module.exports = router;
