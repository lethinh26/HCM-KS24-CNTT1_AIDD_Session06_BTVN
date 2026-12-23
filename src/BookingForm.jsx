import {useState} from 'react';

export async function request(url, options) {
  let response, result;
  try {
    response = await fetch(url, options);
    result = await response.json();
  } catch {
    throw new Error('Không thể kết nối với máy chủ');
  }
  if (!response.ok) throw new Error(result.error || 'Không thể xử lý yêu cầu');
  return result;
}

export const formatDate = date => date.split('-').reverse().join('/');

export function DateField({value, onChange}) {
  return <label className="date">Ngày: {formatDate(value)}
    <input type="date" aria-label="Ngày" value={value} onChange={onChange} />
  </label>;
}

export default function BookingForm({rooms, selection}) {
  const [form, setForm] = useState({roomId: rooms[0].id, owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00', ...selection});
  const [message, setMessage] = useState('');
  const field = name => ({value: form[name], onChange: event => setForm({...form, [name]: event.target.value})});

  const submit = async event => {
    event.preventDefault();
    try {
      await request('/api/bookings', {method: 'POST', body: JSON.stringify(form)});
      setMessage('Đã đặt phòng');
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map(room => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <DateField {...field('date')} />
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <button>Đặt phòng</button>
      <p role="status">{message}</p>
    </form>
  );
}
