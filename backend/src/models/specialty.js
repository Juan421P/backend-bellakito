import { Schema, model } from 'mongoose';
const schema = new Schema({
    name: { type: String },
    description: { type: String },
    available: { type: Boolean }
}, { timestamps: true, strict: false });
export default model('specialty', schema);