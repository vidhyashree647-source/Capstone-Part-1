const Resource = require("../models/Resource");

// GET ALL RESOURCES
exports.getResources = async (req, res) => {
    try {
        const resources = await Resource.find().sort({ dateAdded: -1 });
        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET SINGLE RESOURCE
exports.getResourceById = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.json(resource);
    } catch (error) {
        res.status(400).json({ message: "Invalid resource ID" });
    }
};

// ADD RESOURCE
exports.addResource = async (req, res) => {
    try {
        const resource = await Resource.create(req.body);

        res.status(201).json({
            message: "Resource added successfully",
            resource
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// UPDATE RESOURCE
exports.updateResource = async (req, res) => {
    try {
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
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
        res.status(400).json({ message: error.message });
    }
};

// DELETE RESOURCE
exports.deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findByIdAndDelete(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.json({
            message: "Resource deleted successfully"
        });
    } catch (error) {
        res.status(400).json({ message: "Invalid resource ID" });
    }
};

// FILTER BY CATEGORY
exports.getByCategory = async (req, res) => {
    try {
        const resources = await Resource.find({
            category: req.params.category
        });

        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// SEARCH RESOURCE
exports.searchResources = async (req, res) => {
    try {
        const keyword = req.params.keyword;

        const resources = await Resource.find({
            title: { $regex: keyword, $options: "i" }
        });

        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};