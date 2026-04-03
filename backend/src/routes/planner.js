const express = require("express");
const { query } = require("express-validator");
const { protect } = require("../middleware/auth");
const { validateRequest } = require("../middleware/validation");
const { getWeekWorkload } = require("../controllers/plannerController");

const router = express.Router();
router.use(protect);

router.get(
    "/week",
    [
        query("weekStart")
            .optional()
            .isISO8601()
            .withMessage("weekStart must be a valid ISO date"),
    ],
    validateRequest,
    getWeekWorkload
);

module.exports = router;
