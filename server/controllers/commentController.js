const Comment = require('../models/Comment');

const getComments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', blog = '' } = req.query;
    const query = {};
    if (status) query.status = status;
    if (blog) query.blog = blog;

    const total = await Comment.countDocuments(query);
    const comments = await Comment.find(query)
      .populate('blog', 'title')
      .sort('-createdAt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({
      success: true,
      data: comments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateCommentStatus = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('blog', 'title');
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    res.json({ success: true, data: comment, message: 'Comment status updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST comment from public
const createComment = async (req, res) => {
  try {
    const comment = await Comment.create({ ...req.body });
    res.status(201).json({ success: true, data: comment, message: 'Comment submitted for review' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getComments, updateCommentStatus, deleteComment, createComment };
