const mongoose = require('mongoose');

const { Schema } = mongoose

const AppointmentSchema = new Schema({
    userId: {
        type:Schema.Types.ObjectId,
        ref:'user',
        required:true
    },
    doctorId: {
        type:Schema.Types.ObjectId,
        ref:'doctor',
        required:true
    },
    date: {
        type: String,
        required: true
    },
    slot: {
        type: String,
        required: true
    }
}, {
    timestamps: true,
    versionKey: false
});

const AppointmentModel = mongoose.model('appointment', AppointmentSchema);

module.exports = AppointmentModel;