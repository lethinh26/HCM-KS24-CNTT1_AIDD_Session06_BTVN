import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

export const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/slots') {
    return send(response, 200, db.prepare(
      'SELECT room_id, start_time, end_time FROM bookings WHERE cancelled = 0 AND date = ? ORDER BY start_time'
    ).all(url.searchParams.get('date')));
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    return send(response, 200, db.prepare(`
      SELECT b.*, r.name AS room FROM bookings b JOIN rooms r ON r.id = b.room_id
      WHERE b.owner = 'Nam' ORDER BY b.date, b.start_time
    `).all());
  }
  const cancel = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'PATCH' && cancel) {
    const result = db.prepare("UPDATE bookings SET cancelled = 1 WHERE id = ? AND owner = 'Nam' AND cancelled = 0").run(cancel[1]);
    if (!result.changes) return send(response, 404, {error: 'Không tìm thấy lịch có thể hủy'});
    return send(response, 200, {ok: true});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (typeof title !== 'string' || !title.trim()) {
      return send(response, 400, {error: 'Vui lòng nhập nội dung đặt phòng'});
    }
    if (!roomId || !owner || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE cancelled = 0 AND room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
});

if (import.meta.main) server.listen(5191);
