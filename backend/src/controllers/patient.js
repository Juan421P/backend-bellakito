import p from '../models/patient.js';
import { v2 as cloudinary } from 'cloudinary';
import nodemailer from 'nodemailer';
import jsonwebtoken from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { config } from '../../config.js';
const controller = {
    get: async (req, res) => {
        try {
            const patients = await p.find();
            if (patients.length == 0) return res.status(200).json({ message: 'request was successful but there are currently no patients' });
            res.status(200).json({ message: 'data obtained successfully', patients });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    delete: async (req, res) => {
        try {
            const patient = await p.findById(req.params.id);
            if (!patient) return res.status(404).json({ message: 'patient not found' });
            if (patient.photo_id) await cloudinary.uploader.destroy(patient.photo_id);
            await p.findByIdAndDelete(req.params.id);
            return res.status(200).json({ message: 'patient deleted' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    put: async (req, res) => {
        try {
            const {
                name, lastname, email, password, birthdate, phone, address, blood_type, emergency_contacts, verified_email, login_attempts, timeout
            } = req.body;
            if (!name || !lastname || !email || !password || !birthdate || !phone || !address || !blood_type || !emergency_contacts || emergency_contacts.length < 1) return res.status(400).json({ message: 'missing required fields' });
            if (birthdate > new Date() || birthdate < new Date('1901-01-01')) return res.status(400).json({ message: 'invalid birthdate' });
            const patient = await p.findById(req.params.id);
            const data = { name, lastname, email, password, birthdate, phone, address, blood_type, emergency_contacts, verified_email, login_attempts, timeout };
            if (req.file) {
                await cloudinary.uploader.destroy(patient.photo_id);
                data.photo = req.file.path;
                data.photo_id = req.file.filename;
            }
            const updated = await p.findByIdAndUpdate(req.params.id, data, { new: true });
            return res.status(200).json({ message: 'patient updated successfully', updated });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    register: async (req, res) => {
        try {
            const {
                name, lastname, email, password, birthdate, phone, address, blood_type, emergency_contacts, verified_email, login_attempts, timeout
            } = req.body;
            const exists = await p.findOne({ email });
            if (exists) return res.status(400).json({ message: 'conflicting email' });
            const hash = await bcrypt.hash(password, 10);
            const random = crypto.randomBytes(3).toString('hex');
            const data = { name, lastname, email, password: hash, birthdate, phone, address, blood_type, emergency_contacts, verified_email, login_attempts, timeout };
            if (req.file) {
                data.photo = req.file.path;
                data.photo_id = req.file.filename;
            }
            const token = jsonwebtoken.sign({ random, data }, config.jwt.secret, { expiresIn: '15m' });
            res.cookie('verification', token, { maxAge: 15 * 60 * 1000 });
            const transport = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: config.nodemailer.email, pass: config.nodemailer.password }
            });
            transport.sendMail({
                from: config.nodemailer.email,
                to: email,
                subject: 'código de verificación de correo',
                text: `así tal cual mire este es su código vea: ${random}`
            }, (error, info) => {
                if (error) return res.status(500).json({ message: 'unknown error while sending verification email', error: error });
                return res.status(200).json({ message: 'email sent' });
            });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    verify: async (req, res) => {
        try {
            const { code } = req.body;
            const decoded = jsonwebtoken.verify(req.cookies.verification, config.jwt.secret);
            const { random, data } = decoded;
            if (code !== random) return res.status(400).json({ message: 'wrong code' });
            const patient = new p({ name: data.name, lastname: data.lastname, email: data.email, password: data.password, birthdate: data.birthdate, phone: data.phone, address: data.address, blood_type: data.blood_type, emergency_contacts: data.emergency_contacts, verified_email: true, timeout: data.timeout, photo: data.photo, photo_id: data.photo_id });
            await patient.save();
            res.clearCookie('verification');
            return res.status(200).json({ message: 'email verified successfully' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error', error: error });
        }
    },
    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email || !password || !regex.test(email)) return res.status(400).json({ message: 'invalid data' });
            const patient = await p.findOne({ email });
            if (!patient) return res.status(400).json({ message: 'wrong credentials' });
            if (patient.timeout && patient.timeout > Date.now()) return res.status(403).json({ message: 'forbidden access. Currently under timeout' });
            const match = await bcrypt.compare(password, patient.password);
            if (!match) patient.login_attempts = (patient.login_attempts || 0) + 1;
            if (patient.login_attempts >= 3) {
                patient.timeout = Date.now() + 5 * 60 * 1000;
                patient.login_attempts = 0;
                await patient.save();
                return res.status(403).json({ message: 'access blocked. Too many unsuccessful login attempts' });
            }
            patient.login_attempts = 0;
            patient.timeout = null;
            const token = jsonwebtoken.sign(
                { id: patient._id, role: 'patient' },
                config.jwt.secret,
                { expiresIn: '30d' }
            );
            res.cookie('auth', token);
            return res.status(200).json({ message: 'login successful' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    logout: async (req, res) => {
        try {
            res.clearCookie('auth');
            return res.status(200).json({ message: 'logout successful' });
        } catch (error) {
            return res.status(500).json({ message: 'internal server error' });
        }
    },
    password_recovery: {
        request_code: async (req, res) => {
            try {
                const { email } = req.body;
                const found = await p.findOne({ email });
                if (!found) return res.status(400).json({ message: 'wrong credentials' });
                const random = crypto.randomBytes(3).toString('hex');
                const token = jsonwebtoken.sign({ random, email, verified_email: false }, config.jwt.secret, { expiresIn: '15m' });
                res.cookie('recovery', token, { maxAge: 15 * 60 * 1000 });
                const transport = nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user: config.nodemailer.email, pass: config.nodemailer.password }
                });
                transport.sendMail({
                    from: config.nodemailer.email,
                    to: email,
                    subject: 'código para cambiar la contrase{a',
                    text: `así tal cual mire este es su código vea: ${random}`
                }, (error, info) => {
                    if (error) return res.status(500).json({ message: 'unknown error while sending verification email' });
                    return res.status(200).json({ message: 'email sent' });
                });
            } catch (error) {
                return res.status(500).json({ message: 'internal server error', error: error });
            }
        },
        verify_code: async (req, res) => {
            try {
                const { code } = req.body;
                const token = req.cookies.recovery;
                const decoded = jsonwebtoken.verify(token, config.jwt.secret);
                if (code !== decoded.random) return res.status(400).json({ message: 'wrong code' });
                const new_token = jsonwebtoken.sign({ email: decoded.email, verified_email: true }, config.jwt.secret, { expiresIn: '15m' });
                res.clearCookie('recovery');
                res.cookie('recovery', new_token, { maxAge: 15 * 60 * 1000 });
                return res.status(200).json({ message: 'code verified successfully' });
            } catch (error) {
                console.log(error);
                return res.status(500).json({ message: 'internal server error', error: error });
            }
        },
        change_password: async (req, res) => {
            try {
                const { new_password, new_password_confirmation } = req.body;
                if (new_password !== new_password_confirmation) return res.status(400).json({ message: `passwords don't match` });
                const token = req.cookies.recovery;
                const decoded = jsonwebtoken.verify(token, config.jwt.secret);
                if (!decoded.verified_email) return res.status(403).json({ message: 'email is not yet verified' });
                const hash = await bcrypt.hash(new_password, 10);
                await p.findOneAndUpdate({ email: decoded.email }, { password: hash }, { new: true });
                res.clearCookie('recovery');
                return res.status(200).json({ message: 'password changed successfully' });
            } catch (error) {
                return res.status(500).json({ message: 'internal server error' });
            }
        }
    }
};
export default controller;