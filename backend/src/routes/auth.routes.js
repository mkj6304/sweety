
const express = require("express");

const router = express.Router();

// Controllers
const {
    register,
    login,
    getCurrentUser,
    logout
} = require("../controllers/auth.controller");

// Middleware
const validate = require("../middleware/validate");
const authenticate = require("../middleware/auth");

// Validation schemas
const {
    registerSchema,
    loginSchema
} = require("../validators/auth.validator");

// POST /api/auth/register
router.post(
    "/register",
    validate(registerSchema),
    register
);

// POST /api/auth/login
router.post(
    "/login",
    validate(loginSchema),
    login
);

router.post("/logout", logout);

// GET /api/auth/me
router.get(
    "/me",
    authenticate,
    getCurrentUser
);

module.exports = router;
