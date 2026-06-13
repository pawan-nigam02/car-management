const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(__dirname, 'data');
const storePath = path.join(dataDir, 'store.json');

const ensureStore = () => {
    fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(storePath)) {
        fs.writeFileSync(storePath, JSON.stringify({ users: [], cars: [] }, null, 2));
    }
};

const readStore = () => {
    ensureStore();
    return JSON.parse(fs.readFileSync(storePath, 'utf8'));
};

const writeStore = (store) => {
    ensureStore();
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
};

const publicUser = (user) => {
    const { password, ...safeUser } = user;
    return safeUser;
};

const createUser = (user) => {
    const store = readStore();
    const newUser = {
        ...user,
        _id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    store.users.push(newUser);
    writeStore(store);
    return newUser;
};

const findUserByEmail = (email) => {
    const store = readStore();
    return store.users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
};

const createCar = (car) => {
    const store = readStore();
    const newCar = {
        ...car,
        _id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    store.cars.push(newCar);
    writeStore(store);
    return newCar;
};

const listCars = (userId) => {
    const store = readStore();
    return store.cars.filter(car => car.userId === userId);
};

const findCar = (id, userId) => {
    const store = readStore();
    return store.cars.find(car => car._id === id && car.userId === userId) || null;
};

const updateCar = (id, userId, updates) => {
    const store = readStore();
    const index = store.cars.findIndex(car => car._id === id && car.userId === userId);
    if (index === -1) return null;

    store.cars[index] = {
        ...store.cars[index],
        ...updates,
        updatedAt: new Date().toISOString()
    };
    writeStore(store);
    return store.cars[index];
};

const deleteCar = (id, userId) => {
    const store = readStore();
    const index = store.cars.findIndex(car => car._id === id && car.userId === userId);
    if (index === -1) return null;

    const [deletedCar] = store.cars.splice(index, 1);
    writeStore(store);
    return deletedCar;
};

module.exports = {
    createUser,
    findUserByEmail,
    publicUser,
    createCar,
    listCars,
    findCar,
    updateCar,
    deleteCar
};
