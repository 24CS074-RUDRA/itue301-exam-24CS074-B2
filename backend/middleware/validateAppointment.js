const mongoose = require('mongoose');

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const parseStrictDateToUtcMidnight = (dateInput) => {
  if (typeof dateInput !== 'string' || !dateInput.trim()) {
    return null;
  }

  const trimmed = dateInput.trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    const utcDate = new Date(Date.UTC(year, month - 1, day));

    if (
      utcDate.getUTCFullYear() !== year ||
      utcDate.getUTCMonth() !== month - 1 ||
      utcDate.getUTCDate() !== day
    ) {
      return null;
    }

    return utcDate;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
};

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId.',
    });
  }

  const normalizedDate = parseStrictDateToUtcMidnight(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing date. Expected a valid date (YYYY-MM-DD).',
    });
  }

  // Compare against the clinic's local calendar date normalized to UTC midnight
  const now = new Date();
  const clinicTodayUtc = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );

  if (normalizedDate < clinicTodayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  const resolvedVisitType = visitType === undefined ? 'in-person' : visitType;
  if (!ALLOWED_VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${ALLOWED_VISIT_TYPES.join(', ')}.`,
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType: resolvedVisitType,
  };

  next();
};

module.exports = validateAppointment;
