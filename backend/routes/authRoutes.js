const express = require("express");
const router = express.Router();

const {
    registerAdmin,
    loginAdmin,
    getMe,
    logoutAdmin
} = require("../controllers/authController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.get("/me", verifyToken, getMe);
router.post("/logout", verifyToken, logoutAdmin);

module.exports = router;