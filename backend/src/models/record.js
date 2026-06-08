import { Schema, model } from 'mongoose';
const schema = new Schema({
    patient: { type: Schema.Types.ObjectId, ref: 'patient' },
    diagnosis: { type: String },
    medications: [{ type: String }],
    medical_notes: { type: String }
}, { timestamps: true, strict: false });
export default model('record', schema);