import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm, {DateField, formatDate, request} from './BookingForm.jsx';
import './styles.css';

const pages = {'#book': 'Đặt phòng', '#rooms': 'Phòng họp', '#mine': 'Lịch của tôi'};
const hours = slot => `${slot.start_time}–${slot.end_time}`;

function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    request('/api/bookings').then(setBookings).catch(error => setMessage(error.message));
  }, []);

  async function cancel(booking) {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch “${booking.title}” không?`)) return;
    try {
      await request(`/api/bookings/${booking.id}`, {method: 'PATCH'});
      setBookings(list => list.map(item => item.id === booking.id ? {...item, cancelled: 1} : item));
      setMessage('Đã hủy lịch');
    } catch (error) {
      setMessage(error.message);
    }
  }

  return <>
    <div role="status">{message}</div>
    {bookings?.length === 0 && <p>Bạn chưa có lịch đặt phòng.</p>}
    <section>{bookings?.map(booking => <article key={booking.id}>
      <h2>{booking.title}</h2>
      <p>{booking.room}</p>
      <p>{formatDate(booking.date)} · {hours(booking)}</p>
      {booking.cancelled ? <span className="cancelled">Đã hủy</span> : <>
        <span>Đã đặt</span>
        <button className="cancel" onClick={() => cancel(booking)}>Hủy lịch</button>
      </>}
    </article>)}</section>
  </>;
}

function App() {
  const [hash, setHash] = useState(location.hash);
  const page = pages[hash] ? hash : '#book';
  const [date, setDate] = useState('2026-12-14');
  const [selection, setSelection] = useState({});
  const [rooms, setRooms] = useState([]);
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    let current = true;
    setError('');
    setSlots(null);
    if (page === '#mine') return;
    Promise.all([request('/api/rooms'), page === '#rooms' ? request(`/api/slots?date=${date}`) : []])
      .then(([rooms, slots]) => {
        if (current) { setRooms(rooms); setSlots(slots); }
      }).catch(error => { if (current) setError(error.message); });
    return () => { current = false; };
  }, [page, date]);

  function book(roomId) {
    setSelection({roomId, date});
    location.hash = '#book';
  }

  return <>
    <header><strong>Đặt phòng họp</strong><nav>
      {Object.entries(pages).map(([href, label]) => <a key={href} href={href} aria-current={page === href ? 'page' : undefined}>{label}</a>)}
    </nav></header>
    <main>
      <h1>{page === '#book' ? 'Đặt phòng họp' : pages[page]}</h1>
      {page === '#mine' && <MyBookings />}
      {error && <p role="alert">{error}</p>}
      {page === '#book' && rooms.length > 0 && <BookingForm rooms={rooms} selection={selection} />}
      {page === '#rooms' && <>
        <DateField value={date} onChange={event => { if (event.target.value) setDate(event.target.value); }} />
        <section>{slots && rooms.map(room => {
          const busy = slots.filter(slot => slot.room_id === room.id);
          return <article key={room.id}>
            <h2>{room.name}</h2>
            <p>Sức chứa: {room.capacity} người</p>
            {busy.length ? busy.map(slot => <p key={slot.start_time}>{hours(slot)} đã đặt</p>) : <p>Còn trống cả ngày</p>}
            <button onClick={() => book(room.id)}>Đặt phòng này</button>
          </article>;
        })}</section>
      </>}
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
