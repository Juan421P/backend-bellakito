import express from 'express';
import controller from '../controllers/specialty.js';
const specialty = express.Router();
specialty.route('/').get(controller.get).post(controller.post);
specialty.route('/:id').put(controller.put).delete(controller.delete);
export default specialty;