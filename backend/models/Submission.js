const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
            required: true
        },

        answerText: {
            type: String,
            required: true
        },

        submittedAt: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["submitted", "graded"],
            default: "submitted"
        },

        marks: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

submissionSchema.index(
    { student: 1, assignment: 1 },
    { unique: true }
);

module.exports = mongoose.model("Submission", submissionSchema);