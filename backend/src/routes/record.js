import express from 'express';
import controller from '../controllers/record.js';
const record = express.Router();
record.route('/').get(controller.get).post(controller.post);
record.route('/:id').put(controller.put).delete(controller.delete);
export default record;