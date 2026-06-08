import { model } from 'mongoose';
import e from '../models/equipment.js';
import { v2 as cloudinary } from 'cloudinary';
const controller = {
    get: async (req, res) => {
        try {
            const equipment = await e.find();
            if (equipment.length == 0) return res.status(200).json({ message: 'request was successful but there is currently no equipment' });
            res.status(200).json({ message: 'data obtained successfully', equipment });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    post: async (req, res) => {
        try {
            const {
                name, description, brand, model, purchase_date, maintenance_date, location, status, available
            } = req.body;
            const data = {
                name, description, brand, model, purchase_date, maintenance_date, location, status, available
            };
            if (req.file) {
                data.image = req.file.path;
                data.image_id = req.file.filename;
            }
            const equipment = new e(data);
            await equipment.save();
            res.status(200).json({ message: 'equipment saved successfully', equipment });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    delete: async (req, res) => {
        try {
            const specialty = await e.findById(req.params.id);
            if (!specialty) return res.status(404).json({ message: 'specialty not found' });
            if (specialty.image_id) await cloudinary.uploader.destroy(specialty.image_id);
            await e.findByIdAndDelete(req.params.id);
            return res.status(200).json({ message: 'specialty deleted' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    put: async (req, res) => {
        try {
            const {
                name, description, brand, model, purchase_date, maintenance_date, location, status, available
            } = req.body;
            if (!name || !description || !available) return res.status(400).json({ message: 'missing required fields' });
            const found = await e.findById(req.params.id);
            const data = { name, description, brand, model, purchase_date, maintenance_date, location, status, available };
            if (req.file) {
                await cloudinary.uploader.destroy(found.image_id);
                data.image = req.file.path;
                data.image_id = req.file.filename;
            }
            await e.findByIdAndUpdate(req.params.id, data, { new: true });
            return res.status(200).json({ message: 'equipment updated successfully', updated });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    }
};
export default controller;