import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Stethoscope, ToggleLeft, ToggleRight } from 'lucide-react';
import { getDoctors, toggleDoctorAvailability } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DoctorPanel = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDoctors = async () => {
      setLoading(true);
      try {
        const res = await getDoctors();
        setDoctors(res.data || []);
      } catch (err) {
        setError(err.message || 'Unable to load doctor profiles.');
      } finally {
        setLoading(false);
      }
    };

    loadDoctors();
  }, []);

  const handleToggleAvailability = async (doctorId) => {
    setMessage('');
    setError('');
    try {
      const res = await toggleDoctorAvailability(doctorId, token);
      const updated = res.data;
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === updated._id ? updated : doc))
      );
      setMessage(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to update availability.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Doctor Dashboard</h1>
        <p className="subtitle">
          Welcome, <strong>{user?.name || 'Doctor'}</strong>
        </p>
      </div>

      <div className="doctor-panel-grid">
        <div className="card">
          <h2 className="section-title">
            <ClipboardCheck size={20} />
            <span>Appointment Status Updates</span>
          </h2>
          <p className="subtitle">
            Consultation queue and patient status progression controls (
            <code>booked → checked-in → in-consultation → completed</code>) will be
            connected in the upcoming phase.
          </p>
        </div>

        <div className="card">
          <h2 className="section-title">
            <Stethoscope size={20} />
            <span>Clinic Availability Control</span>
          </h2>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          {loading && <div className="loading-box">Loading doctor profiles...</div>}

          {!loading && (
            <div className="doctor-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-toggle-row">
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="doctor-sub">{doc.specialization}</div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      doc.isAvailable ? 'btn-primary' : 'btn-outline-sm'
                    }`}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    <span>{doc.isAvailable ? 'Available' : 'Unavailable'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DoctorPanel;
