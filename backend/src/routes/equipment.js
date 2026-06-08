import express from 'express';
import controller from '../controllers/equipment.js';
import cloudinary from '../utils/cloudinary.js';
const equipment = express.Router();
equipment.route('/').get(controller.get).post(cloudinary.single('image'), controller.post);
equipment.route('/:id').put(cloudinary.single('image'), controller.put).delete(controller.delete);
export default equipment;