import {afterEach, beforeEach, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

const booking = {
  roomId: 1,
  owner: 'Nam',
  title: 'Họp thử',
  date: '2032-01-05',
  startTime: '09:00',
  endTime: '10:00',
};

describe('Booking API response contracts', () => {
  let server;

  beforeEach(async () => {
    server = await startServer();
  });

  afterEach(async () => {
    await server.stop();
  });

  it('rejects a fully booked series even when skipping conflicts', async () => {
    const series = {...booking, repeatWeekly: true, weeks: 2};
    const created = await server.api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(series),
    });
    assert.equal(created.status, 201);
    assert.ok(created.body.seriesId);

    const retry = await server.api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({...series, skipConflicts: true}),
    });
    assert.deepEqual(retry, {
      status: 409,
      body: {error: 'Tất cả các tuần được chọn đều đã có lịch đặt'},
    });

    const list = await server.api('/api/bookings?owner=Nam');
    const occurrences = list.body.filter((row) => row.title === booking.title);
    assert.deepEqual(occurrences.map((row) => row.date), ['2032-01-05', '2032-01-12']);
    assert.ok(occurrences.every((row) => row.seriesId === created.body.seriesId));
  });

  it('reports only newly cancelled IDs when posting twice without a body', async () => {
    const created = await server.api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    assert.equal(created.status, 201);
    const list = await server.api('/api/bookings?owner=Nam');
    const {id} = list.body.find((row) => row.title === booking.title);
    const path = `/api/bookings/${id}/cancel`;

    assert.deepEqual(await server.api(path, {method: 'POST'}), {
      status: 200,
      body: {ok: true, id, status: 'cancelled', cancelledIds: [id]},
    });
    assert.deepEqual(await server.api(path, {method: 'POST'}), {
      status: 200,
      body: {ok: true, id, status: 'cancelled', cancelledIds: []},
    });
  });

  it('rejects malformed reschedule JSON and keeps the server healthy', async () => {
    const result = await server.api('/api/bookings/1/reschedule', {
      method: 'PATCH',
      body: '{bad',
    });
    assert.deepEqual(result, {
      status: 400,
      body: {error: 'Dữ liệu không hợp lệ'},
    });
    assert.deepEqual(await server.api('/api/health'), {status: 200, body: {ok: true}});
  });

  it('returns only room details in ID order when no date is supplied', async () => {
    assert.deepEqual(await server.api('/api/rooms'), {
      status: 200,
      body: [
        {id: 1, name: 'Phòng Sen', capacity: 6},
        {id: 2, name: 'Phòng Trúc', capacity: 10},
        {id: 3, name: 'Phòng Mai', capacity: 20},
      ],
    });
  });
});
