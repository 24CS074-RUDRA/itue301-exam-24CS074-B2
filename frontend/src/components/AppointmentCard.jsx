import { Calendar, Clock, Video, MapPin, IndianRupee, XCircle } from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: 'status-blue',
  'checked-in': 'status-teal',
  'in-consultation': 'status-orange',
  completed: 'status-green',
  cancelled: 'status-grey',
};

const formatDateDDMMYYYY = (dateValue) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return 'N/A';

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeClass = STATUS_COLOR_MAP[status] || 'status-grey';

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-title">{doctorName}</h3>
        </div>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className={`status-pill ${badgeClass}`}>{status}</span>
        </div>
      </div>

      <div className="card-details">
        <div className="detail-item">
          <Calendar size={16} />
          <span>{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <Clock size={16} />
          <span>{timeSlot}</span>
        </div>
        <div className="detail-item">
          {visitType === 'video' ? <Video size={16} /> : <MapPin size={16} />}
          <span className="capitalize">{visitType}</span>
        </div>
        <div className="detail-item">
          <IndianRupee size={16} />
          <span>₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            <XCircle size={16} />
            <span>Cancel</span>
          </button>
        </div>
      )}
    </article>
  );
};

export default AppointmentCard;
