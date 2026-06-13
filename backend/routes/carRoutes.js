const express = require('express');
const Car = require('../models/Car');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fileStore = require('../fileStore');
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const useMongo = () => mongoose.connection.readyState === 1;

const normalizeList = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value.map(item => String(item).trim()).filter(Boolean);
    return String(value).split(',').map(item => item.trim()).filter(Boolean);
};

// Middleware to check JWT token
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.userId = decoded.userId;
        next();
    });
};

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Create a new car
router.post('/', authMiddleware, upload.array('images', 10), async (req, res) => {
    const { title, description, tags } = req.body;
    const uploadedImages = req.files?.map(file => `/uploads/${file.filename}`) || [];
    const urlImages = normalizeList(req.body.imageUrls || req.body.images);
    const carData = {
        userId: req.userId,
        title,
        description,
        tags: normalizeList(tags),
        images: [...urlImages, ...uploadedImages]
    };

    try {
        const savedCar = useMongo()
            ? await Car.create(carData)
            : fileStore.createCar(carData);
        res.status(201).json({ message: 'Car created successfully', car: savedCar });
    } catch (err) {
        res.status(400).json({ error: err.message || 'Error creating car' });
    }
});

// List all cars for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const cars = useMongo()
            ? await Car.find({ userId: req.userId })
            : fileStore.listCars(req.userId);
        res.json(cars);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get car details
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const car = useMongo()
            ? await Car.findOne({ _id: req.params.id, userId: req.userId })
            : fileStore.findCar(req.params.id, req.userId);
        if (!car) return res.status(404).json({ error: 'Car not found' });
        res.json(car);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Update car details
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        if (!useMongo()) {
            const updates = {};
            if (req.body.title) updates.title = req.body.title;
            if (req.body.description) updates.description = req.body.description;
            if (req.body.tags !== undefined) updates.tags = normalizeList(req.body.tags);
            if (req.body.images !== undefined || req.body.imageUrls !== undefined) {
                updates.images = normalizeList(req.body.imageUrls || req.body.images);
            }

            const updatedCar = fileStore.updateCar(req.params.id, req.userId, updates);
            if (!updatedCar) return res.status(404).json({ error: 'Car not found' });
            return res.json({ message: 'Car updated successfully', car: updatedCar });
        }

        const car = await Car.findOne({ _id: req.params.id, userId: req.userId });
        if (!car) return res.status(404).json({ error: 'Car not found' });

        car.title = req.body.title || car.title;
        car.description = req.body.description || car.description;
        if (req.body.tags !== undefined) car.tags = normalizeList(req.body.tags);
        if (req.body.images !== undefined || req.body.imageUrls !== undefined) {
            car.images = normalizeList(req.body.imageUrls || req.body.images);
        }

        await car.save();
        res.json({ message: 'Car updated successfully', car });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete car
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const car = useMongo()
            ? await Car.findOneAndDelete({ _id: req.params.id, userId: req.userId })
            : fileStore.deleteCar(req.params.id, req.userId);
        if (!car) return res.status(404).json({ error: 'Car not found' });
        res.json({ message: 'Car deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
