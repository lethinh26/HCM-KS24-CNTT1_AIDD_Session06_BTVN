import {test, after} from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const {server} = await import('./index.js');
server.listen(0);
after(() => server.close());
const api = (path, options) => fetch(`http://localhost:${server.address().port}/api/${path}`, options);
const get = async path => (await api(path)).json();

test('Lịch phòng theo ngày gồm cả giờ của người khác, không lộ nội dung', async () => {
  assert.deepEqual(await get('slots?date=2026-12-14'), [
    {room_id: 1, start_time: '09:00', end_time: '10:00'},
    {room_id: 2, start_time: '13:30', end_time: '14:30'},
  ]);
});

test('Lịch cá nhân chỉ trả về lịch Nam cùng tên phòng', async () => {
  const bookings = await get('bookings');
  assert.deepEqual(bookings.map(b => b.title), ['Họp nhóm tuần', 'Demo cho khách']);
  assert.equal(bookings[0].room, 'Phòng Sen');
});

test('Hủy giữ lịch sử và giải phóng giờ đặt, không được hủy lịch của Hà', async () => {
  const cancel = id => api('bookings/' + id, {method: 'PATCH'});
  const book = () => api('bookings', {method: 'POST', body: JSON.stringify({
    roomId: '1', owner: 'Nam', title: 'Đặt lại', date: '2026-12-14', startTime: '09:00', endTime: '10:00'
  })});
  assert.equal((await book()).status, 409);
  assert.equal((await cancel(3)).status, 404);
  assert.equal((await cancel(1)).status, 200);
  assert.equal((await get('bookings')).find(b => b.id === 1).cancelled, 1);
  assert.deepEqual((await get('slots?date=2026-12-14')).map(s => s.room_id), [2]);
  assert.equal((await book()).status, 201);
});

const booking = {roomId: 1, owner: 'Nam', title: 'Họp', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};
const post = body => api('bookings', {method: 'POST', body});

test('Không tạo lịch nếu Nội dung chỉ có ba dấu cách', async () => {
  const response = await post(JSON.stringify({...booking, title: '   '}));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Vui lòng nhập nội dung đặt phòng');
  assert.deepEqual(await get('slots?date=2026-12-16'), []);
});
