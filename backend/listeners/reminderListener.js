const appointmentEvents = require('../events/appointmentEvents');

let isListenerRegistered = false;

const registerReminderListener = () => {
  if (isListenerRegistered) return;

  appointmentEvents.on(
    'appointment-booked',
    async ({ appointmentNo, doctorName, date, timeSlot }) => {
      try {
        console.log(
          `[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${date} ${timeSlot}`
        );

        // Simulate non-blocking asynchronous SMS reminder delay (2000ms)
        await new Promise((resolve) => setTimeout(resolve, 2000));

        console.log(
          `[REMINDER] done | ${new Date().toISOString()} | ${appointmentNo}`
        );
      } catch (error) {
        console.error(
          `[REMINDER] error | ${new Date().toISOString()} | ${error.message}`
        );
      }
    }
  );

  isListenerRegistered = true;
};

module.exports = registerReminderListener;
