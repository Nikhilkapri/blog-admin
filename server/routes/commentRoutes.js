const express = require('express');
const router = express.Router();
const { getComments, updateCommentStatus, deleteComment, createComment } = require('../controllers/commentController');

router.route('/').get(getComments).post(createComment);
router.route('/:id').put(updateCommentStatus).delete(deleteComment);

module.exports = router;
