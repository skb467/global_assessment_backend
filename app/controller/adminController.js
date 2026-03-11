const { OK } = require('../helper/StatusCode')
const DoctorModel = require('../model/doctor')
const UserModel = require('../model/user')

class AdminController {
    async addDoctor(req, res) {
        try {
            const { name, specialization, fees, availableDays, availableTime } = req.body
            if (!name || !specialization || !fees|| !availableDays|| !availableTime) {
                return res.status(OK).json({ message: "All fields are required" })
            }
            const doctorData = new DoctorModel({
                name, specialization, fees, availableDays, availableTime
            })
            const doctor = await doctorData.save()
            return res.status(OK).json({
                message: "Doctor added successfully",
                data: doctor
            })
        } catch (error) {
            console.log('error', error.message)
            return res.status(OK).json({
                message: "Internal server error",
                error: error.message
            })
        }
    }  

    async userList(req, res) {
        try {
            const users = await UserModel.find()
            return res.status(OK).json({
                message: "Users fetched successfully",
                length: users.length,
                data: users
            })
        } catch (error) {
            console.log('error', error.message)
            return res.status(OK).json({
                message: "Internal server error",
                error: error.message
            })
        }
    }    
}

module.exports = new AdminController();