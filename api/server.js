const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const { kv } = require('@vercel/kv');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Nodemailer Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Function to send confirmation email
const sendConfirmationEmail = async (registration) => {
    try {
        await transporter.sendMail({
            from: `"School Registration" <${process.env.EMAIL_USER}>`,
            to: registration.email,
            subject: 'Registration Successful',
            text: `Dear ${registration.studentName},

Thank you for registering. Your form has been successfully submitted.

Best regards,
School Administration`,
            html: `<p>Dear ${registration.studentName},</p><p>Thank you for registering. Your form has been successfully submitted.</p><p>Best regards,<br>School Administration</p>`,
        });
        console.log('Confirmation email sent to:', registration.email);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

// --- API Endpoints ---

// GET all registrations
app.get('/api/registrations', async (req, res) => {
    try {
        const registrations = await kv.get('registrations') || [];
        res.status(200).json(registrations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching registrations', error });
    }
});

// POST a new registration (CREATE)
app.post('/api/registrations', async (req, res) => {
    try {
        const { studentName, fatherName, email, age, class: studentClass } = req.body;
        if (!studentName || !fatherName || !email) {
            return res.status(400).json({ message: 'Missing required fields.' });
        }

        const newRegistration = {
            id: Date.now(),
            studentName,
            fatherName,
            email,
            age,
            class: studentClass
        };

        const registrations = await kv.get('registrations') || [];
        registrations.push(newRegistration);
        await kv.set('registrations', registrations);

        await sendConfirmationEmail(newRegistration);

        res.status(201).json({ message: 'Registration successful!', data: newRegistration });
    } catch (error) {
        res.status(500).json({ message: 'Error creating registration', error });
    }
});

// PUT/UPDATE a registration
app.put('/api/registrations/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = req.body;
        
        let registrations = await kv.get('registrations') || [];
        const index = registrations.findIndex(reg => reg.id == id);

        if (index === -1) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        registrations[index] = { ...registrations[index], ...updatedData };
        await kv.set('registrations', registrations);

        res.status(200).json({ message: 'Registration updated successfully!', data: registrations[index] });
    } catch (error) {
        res.status(500).json({ message: 'Error updating registration', error });
    }
});

// DELETE a registration
app.delete('/api/registrations/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        let registrations = await kv.get('registrations') || [];
        const filteredRegistrations = registrations.filter(reg => reg.id != id);

        if (registrations.length === filteredRegistrations.length) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        await kv.set('registrations', filteredRegistrations);
        res.status(200).json({ message: 'Registration deleted successfully!' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting registration', error });
    }
});


// For local development, you can still listen on a port
// Vercel will ignore this and use its own serverless magic
if (process.env.NODE_ENV !== 'production') {
    const PORT = 3000;
    app.listen(PORT, () => {
        console.log(`Server is running locally on http://localhost:${PORT}`);
    });
}

module.exports = app;