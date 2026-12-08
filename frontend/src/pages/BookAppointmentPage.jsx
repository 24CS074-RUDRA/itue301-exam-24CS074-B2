import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Stethoscope, Video, MapPin } from 'lucide-react';
import { bookAppointment, getDoctors } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getLocalTodayYMD = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getLocalTodayYMD());
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedResult, setBookedResult] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const res = await getDoctors();
        const list = res.data || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        setDoctorsError(err.message || 'Failed to load doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derive payable fee during render (never store in separate useState)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedResult(null);

    if (!doctorId) {
      setSubmitError('Please select an available doctor.');
      return;
    }

    if (!date || date < getLocalTodayYMD()) {
      setSubmitError('Please select today or a future date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookAppointment(
        { doctorId, date, timeSlot, visitType },
        token
      );
      setBookedResult(res.data);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p className="subtitle">
          Select an available specialist, date, time slot, and consultation mode.
        </p>
      </div>

      <div className="booking-grid">
        <div className="card">
          <h2 className="section-title">
            <Stethoscope size={20} />
            <span>Available Doctors</span>
          </h2>

          {loadingDoctors && <div className="loading-box">Loading doctors...</div>}
          {doctorsError && <div className="alert alert-error">{doctorsError}</div>}

          {!loadingDoctors && !doctorsError && doctors.length === 0 && (
            <div className="empty-state">No doctors found in the clinic.</div>
          )}

          <div className="doctor-list">
            {doctors.map((doc) => {
              const isSelected = doc._id === doctorId;
              return (
                <button
                  key={doc._id}
                  type="button"
                  disabled={!doc.isAvailable}
                  onClick={() => setDoctorId(doc._id)}
                  className={`doctor-item ${isSelected ? 'selected' : ''} ${
                    !doc.isAvailable ? 'unavailable' : ''
                  }`}
                >
                  <div className="doctor-item-top">
                    <strong>{doc.name}</strong>
                    <span
                      className={`availability-pill ${
                        doc.isAvailable ? 'avail-yes' : 'avail-no'
                      }`}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="doctor-item-meta">
                    <span>{doc.specialization}</span>
                    <span>₹{doc.consultationFee}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">
            <CalendarCheck size={20} />
            <span>Appointment Details</span>
          </h2>

          {submitError && <div className="alert alert-error">{submitError}</div>}

          {bookedResult && (
            <div className="alert alert-success booking-success">
              <CheckCircle2 size={20} />
              <div>
                <strong>Appointment Confirmed!</strong>
                <div>
                  Appointment No: <code>{bookedResult.appointmentNo}</code>
                </div>
                <div>Fee Charged: ₹{bookedResult.fee}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="doctorSelect">Selected Doctor</label>
              <select
                id="doctorSelect"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="" disabled>
                  -- Select an available doctor --
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="appointmentDate">Date</label>
              <input
                id="appointmentDate"
                type="date"
                min={getLocalTodayYMD()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="visit-type-group">
                <label className={`radio-card ${visitType === 'in-person' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <MapPin size={16} />
                  <span>In-person</span>
                </label>

                <label className={`radio-card ${visitType === 'video' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <Video size={16} />
                  <span>Video (20% off)</span>
                </label>
              </div>
            </div>

            <div className="fee-banner">
              <span>Payable fee:</span>
              <strong>{payableFee !== null ? `₹${payableFee}` : '₹--'}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || !selectedDoctor}
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default BookAppointmentPage;
