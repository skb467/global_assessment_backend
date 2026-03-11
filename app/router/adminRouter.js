const express = require('express');
const adminController = require('../controller/adminController');

const route = express.Router();

route.post('/adddoctor', adminController.addDoctor)
route.get('/users', adminController.userList)

module.exports = route;

