import a from '../models/record.js';
const controller = {
    get: async (req, res) => {
        try {
            const records = await a.find();
            if (records.length == 0) return res.status(200).json({ message: 'request was successful but there are currently no records' });
            res.status(200).json({ message: 'data obtained successfully', records });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    post: async (req, res) => {
        try {
            const { patient, diagnosis, medications, medical_notes } = req.body;
            const record = new a({ patient, diagnosis, medications, medical_notes });
            await record.save();
            res.status(200).json({ message: 'record saved successfully', record });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    delete: async (req, res) => {
        try {
            const record = await a.findById(req.params.id);
            if (!record) return res.status(404).json({ message: 'record not found' });
            return res.status(200).json({ message: 'record deleted' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    put: async (req, res) => {
        try {
            const { patient, diagnosis, medications, medical_notes } = req.body;
            if (!patient || !specialty || !date) return res.status(400).json({ message: 'missing required fields' });
            const updated = await a.findByIdAndUpdate(req.params.id, { patient, diagnosis, medications, medical_notes }, { new: true });
            return res.status(200).json({ message: 'record updated successfully', updated });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    }
};
export default controller;