// issue database schema and model

const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    "project": {
        type: String,
        required: true
    },
    "issue_title": {
        type: String,
        required: true
    },
    "issue_text": {
        type: String,
        required: true
    },
    "created_by": {
        type: String,
        required: true
    },
    "assigned_to": {
        type: String,
        default: ''
    },
    "open": {
        type: Boolean,
        default: true  // This sets the default value to true
    },
    "status_text": {
        type: String,
        default: ''
    }
  },
    { timestamps: true }    // This enables automatic createdAt and updatedAt fields
); 

const Issue = mongoose.model('Issue', issueSchema);

module.exports = Issue;