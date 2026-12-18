
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

// CONFIGURATION
const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/WomenSupportDB";
const JWT_SECRET = "WomenSupportPortal_Secret_2026";

app.use(cors());
app.use(express.json());


// =================================
// MONGODB ADMIN MODEL
// =================================

const adminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: "Admin"
    }
}, { timestamps: true });

const Admin = mongoose.model("Admin", adminSchema);


// =================================
// MONGODB RESOURCE MODEL
// =================================

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            "Women's Rights",
            "Government Schemes",
            "Helplines",
            "Support Organizations"
        ]
    },
    description: {
        type: String,
        required: true,
        minlength: 20
    },
    contactNumber: {
        type: String
    },
    websiteLink: {
        type: String,
        validate: {
            validator: function(value) {
                return !value || /^https?:\/\/.+\..+/.test(value);
            },
            message: "Enter a valid website URL"
        }
    },
    dateAdded: {
        type: Date,
        default: Date.now
    }
});

const Resource = mongoose.model("Resource", resourceSchema);


// =================================
// TOKEN VERIFICATION FUNCTION
// =================================

function authorizeAdmin(req, res) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            message: "Access denied. Token required."
        });
        return null;
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.role !== "Admin") {
            res.status(403).json({
                message: "Admin access only"
            });
            return null;
        }

        return decoded;

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
        return null;
    }
}


// =================================
// HOME API
// =================================

app.get("/", (req, res) => {
    res.send("Women Support Portal Backend Running");
});


// =================================
// ADMIN REGISTER API
// =================================

app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                message: "Enter name, email and password (minimum 8 characters)"
            });
        }

        const adminCount = await Admin.countDocuments();

        if (adminCount > 0) {
            return res.status(403).json({
                message: "Admin registration is closed"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await Admin.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Admin registered successfully",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// ADMIN LOGIN API
// =================================

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password required"
            });
        }

        const admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// GET ADMIN DETAILS API
// =================================

app.get("/api/auth/me", async (req, res) => {
    const decoded = authorizeAdmin(req, res);
    if (!decoded) return;

    try {
        const admin = await Admin.findById(decoded.id)
            .select("-password");

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        res.json(admin);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// ADMIN LOGOUT API
// =================================

app.post("/api/auth/logout", (req, res) => {
    const decoded = authorizeAdmin(req, res);
    if (!decoded) return;

    res.json({
        message: "Logout successful. Clear token on client."
    });
});


// =================================
// GET ALL RESOURCES API
// =================================

app.get("/api/resources", async (req, res) => {
    try {
        const resources = await Resource.find()
            .sort({ dateAdded: -1 });

        res.json(resources);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// SEARCH RESOURCE API
// =================================

app.get("/api/resources/search/:keyword", async (req, res) => {
    try {
        const keyword = req.params.keyword;

        const resources = await Resource.find({
            title: {
                $regex: keyword,
                $options: "i"
            }
        });

        res.json(resources);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// CATEGORY FILTER API
// =================================

app.get("/api/resources/category/:category", async (req, res) => {
    try {
        const category = req.params.category;

        const resources = await Resource.find({
            category: {
                $regex: `^${category}$`,
                $options: "i"
            }
        });

        res.json(resources);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =================================
// GET RESOURCE BY ID API
// =================================

app.get("/api/resources/:id", async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.json(resource);

    } catch (error) {
        res.status(400).json({
            message: "Invalid resource ID"
        });
    }
});


// =================================
// ADD RESOURCE API
// =================================

app.post("/api/resources", async (req, res) => {
    const decoded = authorizeAdmin(req, res);
    if (!decoded) return;

    try {
        const resource = await Resource.create(req.body);

        res.status(201).json({
            message: "Resource added successfully",
            resource
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// =================================
// UPDATE RESOURCE API
// =================================

app.put("/api/resources/:id", async (req, res) => {
    const decoded = authorizeAdmin(req, res);
    if (!decoded) return;

    try {
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.json({
            message: "Resource updated successfully",
            resource
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// =================================
// DELETE RESOURCE API
// =================================

app.delete("/api/resources/:id", async (req, res) => {
    const decoded = authorizeAdmin(req, res);
    if (!decoded) return;

    try {
        const resource = await Resource.findByIdAndDelete(
            req.params.id
        );

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.json({
            message: "Resource deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid resource ID"
        });
    }
});


// =================================
// SERVER START
// =================================

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });
