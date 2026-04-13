const {
  encodeCursor,
  decodeCursor,
} = require('../src/modules/feed/feed.pagination');

describe('Feed pagination utils', () => {
  it('encodes and decodes cursor correctly', () => {
    const original = {
      createdAt: '2026-04-11T18:00:00.000Z',
      id: 123,
    };

    const encoded = encodeCursor(original);
    const decoded = decodeCursor(encoded);

    expect(decoded).toEqual({
      createdAt: '2026-04-11T18:00:00.000Z',
      id: 123,
    });
  });
});