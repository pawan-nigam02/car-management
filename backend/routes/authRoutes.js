const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const fileStore = require('../fileStore');
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const useMongo = () => mongoose.connection.readyState === 1;

// Sign up
router.post('/signup', async (req, res) => {
    const { name, email, phone, city, state, password } = req.body;

    try {
        const existingUser = useMongo()
            ? await User.findOne({ email })
            : fileStore.findUserByEmail(email);
        if (existingUser) return res.status(400).json({ error: 'Email is already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = useMongo()
            ? await User.create({ name, email, phone, city, state, password: hashedPassword })
            : fileStore.createUser({ name, email, phone, city, state, password: hashedPassword });
        const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '1h' });
        res.status(201).json({ message: 'User created successfully', token, user: fileStore.publicUser(newUser.toObject?.() || newUser) });
    } catch (err) {
        res.status(400).json({ error: err.message || 'Error creating user' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = useMongo()
            ? await User.findOne({ email })
            : fileStore.findUserByEmail(email);
        if (!user) return res.status(400).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: fileStore.publicUser(user.toObject?.() || user) });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
