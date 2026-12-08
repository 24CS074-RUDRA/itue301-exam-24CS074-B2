const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

// GET /api/v1/doctors
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find(
      {},
      'name specialization consultationFee isAvailable'
    ).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      message: 'Doctors retrieved successfully.',
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/doctors/:id
const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID format.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      message: 'Doctor availability updated successfully.',
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
