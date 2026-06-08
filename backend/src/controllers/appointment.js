import a from '../models/appointment.js';
const controller = {
    get: async (req, res) => {
        try {
            const appointments = await a.find();
            if (appointments.length == 0) return res.status(200).json({ message: 'request was successful but there are currently no appointments' });
            res.status(200).json({ message: 'data obtained successfully', appointments });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    post: async (req, res) => {
        try {
            const { patient, specialty, date, reason, status, observations } = req.body;
            const appointment = new a({ patient, specialty, date, reason, status, observations });
            await appointment.save();
            res.status(200).json({ message: 'appointment saved successfully', appointment });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    delete: async (req, res) => {
        try {
            const appointment = await a.findById(req.params.id);
            if (!appointment) return res.status(404).json({ message: 'appointment not found' });
            return res.status(200).json({ message: 'appointment deleted' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    put: async (req, res) => {
        try {
            const { patient, specialty, date, reason, status, observations } = req.body;
            if (!patient || !specialty || !date) return res.status(400).json({ message: 'missing required fields' });
            const updated = await a.findByIdAndUpdate(req.params.id, { patient, specialty, date, reason, status, observations }, { new: true });
            return res.status(200).json({ message: 'appointment updated successfully', updated });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    }
};
export default controller;