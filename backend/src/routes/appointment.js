import express from 'express';
import controller from '../controllers/appointment.js';
const appointment = express.Router();
appointment.route('/').get(controller.get).post(controller.post);
appointment.route('/:id').put(controller.put).delete(controller.delete);
export default appointment;