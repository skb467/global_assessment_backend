const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true,
    },
    fees: {
        type: String,
        required: true
    },
    availableDays: {
        type: String,
        required: true
    },
    availableTime: {
        type: String,
        required: true
    },  
    isActive: {
        type: Boolean,
        default: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
}, {
    timestamps: true,
    versionKey: false
});

const DoctorModel = mongoose.model('doctor', DoctorSchema);

module.exports = DoctorModel;