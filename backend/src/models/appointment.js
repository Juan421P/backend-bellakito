import { Schema, model } from 'mongoose';
const schema = new Schema({
    patient: { type: Schema.Types.ObjectId, ref: 'patient' },
    specialty: { type: Schema.Types.ObjectId, ref: 'specialty' },
    date: { type: Date },
    reason: { type: String },
    status: { type: String },
    observations: { type: String }
}, { timestamps: true, strict: false });
export default model('appointment', schema);