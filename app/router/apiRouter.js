const express = require('express');
const appController = require('../controller/apiController');

const route = express.Router();

route.post('/register', appController.Register)
route.post('/verify-email', appController.VerifyEmail)
route.post('/login', appController.Login)
route.get('/doctors', appController.doctorList)
route.post('/appoinment', appController.bookAppoinment)
route.get('/appoinment', appController.getAppoinment)
route.delete('/appoinment/:id', appController.deleteAppoinment)

module.exports = route;


