import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, Filter } from 'lucide-react';
import AppointmentCard from '../components/AppointmentCard';
import { cancelAppointment, getMyAppointments } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getMyAppointments(token);
        setAppointments(res.data || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionMessage('');
    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await cancelAppointment(target._id, token);
      const updatedAppointment = res.data;
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === updatedAppointment._id ? updatedAppointment : appt
        )
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to cancel appointment.');
    }
  };

  // Filter already-fetched array using logical AND without extra API requests
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'All' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>My Appointments</h1>
          <p className="subtitle">View and manage your scheduled clinic visits.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={18} />
          <span>Book New</span>
        </Link>
      </div>

      <div className="filter-bar card">
        <div className="filter-title">
          <Filter size={18} />
          <span>Filter Appointments</span>
        </div>

        <div className="filter-controls">
          <div className="form-group">
            <label htmlFor="statusFilter">Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitTypeFilter">Visit Type</label>
            <select
              id="visitTypeFilter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading && <div className="loading-box">Loading your appointments...</div>}

      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state card">
          <p>You have not booked any appointments yet.</p>
          <Link to="/book" className="btn btn-primary">
            Book Your First Appointment
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        appointments.length > 0 &&
        filteredAppointments.length === 0 && (
          <div className="empty-state card">
            <p>No appointments match the selected status and visit type filters.</p>
          </div>
        )}

      {!loading && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Unknown Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MyAppointmentsPage;
