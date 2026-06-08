import { Schema, model } from 'mongoose';
const schema = new Schema({
    name: { type: String },
    description: { type: String },
    brand: { type: String },
    model: { type: String },
    purchase_date: { type: Date },
    maintenance_date: { type: Date },
    location: { type: String },
    image: { type: String },
    image_id: { type: String },
    status: { type: String },
    available: { type: Boolean }
}, { timestamps: true, strict: false });
export default model('equipment', schema);