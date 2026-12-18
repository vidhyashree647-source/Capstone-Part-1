const mongoose = require("mongoose");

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

module.exports = mongoose.model("Resource", resourceSchema);