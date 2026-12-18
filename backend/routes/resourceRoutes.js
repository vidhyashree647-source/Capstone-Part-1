const express = require("express");
const router = express.Router();

const {
    getResources,
    getResourceById,
    addResource,
    updateResource,
    deleteResource,
    getByCategory,
    searchResources
} = require("../controllers/resourceController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

// PUBLIC ROUTES
router.get("/", getResources);
router.get("/category/:category", getByCategory);
router.get("/search/:keyword", searchResources);
router.get("/:id", getResourceById);

// ADMIN ROUTES
router.post("/", verifyToken, verifyAdmin, addResource);
router.put("/:id", verifyToken, verifyAdmin, updateResource);
router.delete("/:id", verifyToken, verifyAdmin, deleteResource);

module.exports = router;