const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied. Token required."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

const verifyAdmin = (req, res, next) => {
    if (req.admin.role !== "Admin") {
        return res.status(403).json({
            message: "Admin access only"
        });
    }

    next();
};

module.exports = { verifyToken, verifyAdmin };