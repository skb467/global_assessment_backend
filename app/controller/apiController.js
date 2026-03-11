const { hashedPassword, comparePassword } = require('../helper/hashedPassword')
const sendEmailVerivicationOTP = require('../helper/sendEmail')
const jwt = require('jsonwebtoken')
const { OK } = require('../helper/StatusCode')
const EmailVerifyModel = require('../model/otpModel')
const UserModel = require('../model/user')
const DoctorModel = require('../model/doctor')
const AppointmentModel = require('../model/appointment')

class ApiController {
    async Register(req, res) {
        try {
            const { name, email, password, role } = req.body
            if (!name || !email || !password || !role) {
                return res.status(OK).json({ message: "All fields are required" })
            }
            const existingMail = await UserModel.findOne({ email });
            if (existingMail) {
                return res.status(OK).json({ message: "E-Mail already exists" })
            }
            const hashpassword = await hashedPassword(password)
            const userData = new UserModel({
                name, email, password: hashpassword, role
            })
            const user = await userData.save()
            sendEmailVerivicationOTP(req, user)
            return res.status(OK).json({
                message: "User registered successfully and send otp please verify your email",
                data: user
            })
        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({
                message: "Internal server error",
                error: error.message
            })
        }
    }

    async VerifyEmail(req, res) {
        try {
            const { email, otp } = req.body;
            if (!email || !otp) {
                return res.status(OK).json({ status: false, message: "All fields are required" });
            }
            const existingUser = await UserModel.findOne({ email });
            if (!existingUser) {
                return res.status(OK).json({ status: "failed", message: "Email doesn't exists" });
            }
            if (existingUser.isVerified) {
                return res.status(OK).json({ status: false, message: "Email is already verified" });
            }
            const emailVerification = await EmailVerifyModel.findOne({ userId: existingUser._id, otp });
            if (!emailVerification) {
                if (!existingUser.isVerified) {
                    await sendEmailVerivicationOTP(req, existingUser);
                    return res.status(OK).json({ status: false, message: "Invalid OTP, new OTP sent to your email" });
                }
                return res.status(OK).json({ status: false, message: "Invalid OTP" });
            }
            const currentTime = new Date();
            const expirationTime = new Date(emailVerification.createdAt.getTime() + 15 * 60 * 1000);
            if (currentTime > expirationTime) {
                await sendEmailVerivicationOTP(req, existingUser);
                return res.status(OK).json({ status: "failed", message: "OTP expired, new OTP sent to your email" });
            }
            existingUser.isVerified = true;
            await existingUser.save();
            await EmailVerifyModel.deleteMany({ userId: existingUser._id });
            return res.status(200).json({ status: true, message: "Email verified successfully" });


        } catch (error) {
            console.error(error);
            res.status(500).json({ status: false, message: "Unable to verify email, please try again later" });
        }
    }

     async Login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(OK).json({ message: "All fields are required" })
            }
            const existingUser = await UserModel.findOne({ email });
            if (!existingUser) {
                return res.status(OK).json({ message: "Email Id doesn`t exist" })
            }
            if (!existingUser.isVerified) {
                return res.status(OK).json({ message: "Please verify your email to login" })
            }

            const isMatch = await comparePassword(password, existingUser.password)
            if (!isMatch) {
                return res.status(OK).json({ message: "Invalid credentials" })
            }
            const token = jwt.sign({
                _id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role,
            }, process.env.JWT_SECRET, { expiresIn: '5s' })

            res.cookie('token', token, { expiresIn: '5s' })

            return res.status(OK).json({
                message: "User logged in successfully",
                token: token,
                user: {
                    _id: existingUser._id,
                    name: existingUser.name,
                    mail: existingUser.email,
                    role: existingUser.role
                }
            })

        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({ message: "Internal server error" })
        }
    }

    async doctorList(req, res) {
        try{
            const doctors = await DoctorModel.find()
            return res.status(OK).json({
                message: "Doctors fetched successfully",
                length: doctors.length,
                data: doctors
            })
        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({ message: "Internal server error" })
        }
    }

    async bookAppoinment(req, res) {
        try{
            const { userId, doctorId, date, slot } = req.body
            if (!userId || !doctorId || !date || !slot) {
                return res.status(OK).json({ message: "All fields are required" })
            }
            const existingAppoinment = await AppointmentModel.findOne({ doctorId: doctorId, date: date, slot: slot });
            if (existingAppoinment) {
                return res.status(OK).json({ message: "Appoinment already exists" })
            }
            const userData = new AppointmentModel({
                userId, doctorId, date, slot
            })
            const user = await userData.save()
            return res.status(OK).json({
                message: "Appoinment booked successfully",
                data: user
            })
        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({ message: "Internal server error" })
        }
    }

    async getAppoinment(req, res) {
        try{
            const appoinment = await AppointmentModel.find()
            return res.status(OK).json({
                message: "Appoinments fetched successfully",
                length: appoinment.length,
                data: appoinment
            })
        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({ message: "Internal server error" })
        }
    }

    async deleteAppoinment(req, res) {
        try{
            const id = req.params.id
            // console.log(id)
            const deleteAppoinment = await AppointmentModel.findByIdAndDelete(id)
            return res.status(OK).json({
                message: "Appoinments deleted successfully",
                data: deleteAppoinment
            })
        } catch (error) {
            console.log('error', error.message);
            return res.status(OK).json({ message: "Internal server error" })
        }
    }
}

module.exports = new ApiController();