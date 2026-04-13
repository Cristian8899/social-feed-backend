const AppError = require('../../shared/errors/AppError');

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

function parsePagination(query) {
  const rawLimit = query.limit;
  const rawCursor = query.cursor;

  let limit = DEFAULT_LIMIT;

  if (rawLimit !== undefined) {
    const parsedLimit = Number(rawLimit);

    if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
      throw new AppError('limit must be a positive integer', 400);
    }

    if (parsedLimit > MAX_LIMIT) {
      throw new AppError(`limit must be less than or equal to ${MAX_LIMIT}`, 400);
    }

    limit = parsedLimit;
  }

  let cursor = null;

  if (rawCursor) {
    cursor = decodeCursor(rawCursor);
  }

  return {
    limit,
    cursor,
  };
}

function encodeCursor({ createdAt, id }) {
  return `${new Date(createdAt).toISOString()}_${id}`;
}

function decodeCursor(cursor) {
  if (typeof cursor !== 'string') {
    throw new AppError('cursor must be a string', 400);
  }

  const separatorIndex = cursor.lastIndexOf('_');

  if (separatorIndex === -1) {
    throw new AppError('Invalid cursor format', 400);
  }

  const createdAtPart = cursor.slice(0, separatorIndex);
  const idPart = cursor.slice(separatorIndex + 1);

  const createdAt = new Date(createdAtPart);
  const id = Number(idPart);

  if (Number.isNaN(createdAt.getTime()) || !Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid cursor value', 400);
  }

  return {
    createdAt: createdAt.toISOString(),
    id,
  };
}

module.exports = {
  DEFAULT_LIMIT,
  MAX_LIMIT,
  parsePagination,
  encodeCursor,
  decodeCursor,
};