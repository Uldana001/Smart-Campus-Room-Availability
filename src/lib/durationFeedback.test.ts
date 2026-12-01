import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import { SAMPLE_ROOMS } from '../data';
import { mapReasonsToCodes } from './llm/explain';

const ROOM_B = SAMPLE_ROOMS.find((room) => room.id === 'room-b')!;

const durationMessage = (minutes: number) =>
  `Booking duration cannot exceed 120 minutes (requested: ${minutes} minutes).`;

describe('duration feedback (Issue #1 and #2)', () => {
  it('0 minutes: reports the ordering reason, not the duration reason', () => {
    const result = checkAvailability(ROOM_B, { roomId: 'room-b', start: 700, end: 700, currentTime: 540 });
    expect(result.available).toBe(false);
    expect(result.reasons).toEqual(['Start time must be earlier than end time.']);
  });

  it('120 minutes: is available and has no duration reason', () => {
    const result = checkAvailability(ROOM_B, { roomId: 'room-b', start: 700, end: 820, currentTime: 540 });
    expect(result.available).toBe(true);
    expect(result.reasons).toEqual([]);
  });

  it('121 minutes: rejected with the requested duration in the message', () => {
    const result = checkAvailability(ROOM_B, { roomId: 'room-b', start: 700, end: 821, currentTime: 540 });
    expect(result.available).toBe(false);
    expect(result.reasons).toEqual([durationMessage(121)]);
  });

  it('150 minutes: the message shows the actual requested duration', () => {
    const result = checkAvailability(ROOM_B, { roomId: 'room-b', start: 700, end: 850, currentTime: 540 });
    expect(result.reasons).toEqual([durationMessage(150)]);
  });

  it('does not change the fictional room data', () => {
    const before = JSON.stringify(SAMPLE_ROOMS);
    checkAvailability(ROOM_B, { roomId: 'room-b', start: 700, end: 821, currentTime: 540 });
    expect(JSON.stringify(SAMPLE_ROOMS)).toBe(before);
  });
    it('new message still maps to the TOO_LONG reason code', () => {
    expect(mapReasonsToCodes([durationMessage(121)])).toEqual(['TOO_LONG']);
  });
});
