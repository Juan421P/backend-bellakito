import { Schema, model } from 'mongoose';
const schema = new Schema({
    name: { type: String },
    lastname: { type: String },
    email: { type: String },
    password: { type: String },
    birthdate: { type: Date },
    phone: { type: String },
    address: { type: String },
    blood_type: { type: String },
    emergency_contacts: [{ type: String }],
    photo: { type: String },
    photo_id: { type: String },
    verified_email: { type: Boolean },
    login_attempts: { type: Number, min: 0, max: 3 },
    timeout: { type: Date }
}, { timestamps: true, strict: false });
export default model('patient', schema);