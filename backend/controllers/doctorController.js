const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { cache, DOCTORS_CACHE_KEY } = require('../config/cache');

// GET /api/v1/doctors
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        message: 'Doctors retrieved successfully.',
        data: cachedDoctors,
      });
    }

    const doctors = await Doctor.find(
      {},
      'name specialization consultationFee isAvailable'
    ).sort({ name: 1 });

    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');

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

    // Invalidate cached doctors list so next GET fetches fresh availability
    cache.del(DOCTORS_CACHE_KEY);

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
