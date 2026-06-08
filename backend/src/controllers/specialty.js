import s from '../models/specialty.js';
const controller = {
    get: async (req, res) => {
        try {
            const specialties = await s.find();
            if (specialties.length == 0) return res.status(200).json({ message: 'request was successful but there are currently no specialties' });
            res.status(200).json({ message: 'data obtained successfully', specialties });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    post: async (req, res) => {
        try {
            const { name, description, available } = req.body;
            const specialty = new s({ name, description, available });
            await specialty.save();
            res.status(200).json({ message: 'specialty saved successfully', specialty });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    delete: async (req, res) => {
        try {
            const specialty = await s.findById(req.params.id);
            if (!specialty) return res.status(404).json({ message: 'specialty not found' });
            return res.status(200).json({ message: 'specialty deleted' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    put: async (req, res) => {
        try {
            const { name, description, available } = req.body;
            if (!name || !description || !available) return res.status(400).json({ message: 'missing required fields' });
            const updated = await s.findByIdAndUpdate(req.params.id, { name, description, available }, { new: true });
            return res.status(200).json({ message: 'specialty updated successfully', updated });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    }
};
export default controller;