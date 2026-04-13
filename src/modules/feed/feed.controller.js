const feedService = require('./feed.service');

async function getFeedByUserId(req, res) {
  const result = await feedService.getFeedByUserId(req.user.id, req.query);
  res.status(200).json(result);
}

module.exports = {
  getFeedByUserId,
};