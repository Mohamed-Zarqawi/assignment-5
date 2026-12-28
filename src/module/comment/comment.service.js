import { Op } from 'sequelize';
import { Comment, User, Post } from '../../DB/models/index.js';

// createBulkComments
export const createBulkComments = async (req, res, next) => {
  try {
    const { comments } = req.body;
    await Comment.bulkCreate(comments);

    return res.status(201).json({ message: 'comments created.' });
  } catch (error) {
    next(error);
  }
};

// updateComment
export const updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { userId, content } = req.body;

    const comment = await Comment.findByPk(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'comment not found.' });
    }

    if (comment.userId !== Number(userId)) {
      return res.status(403).json({
        message: 'You are not authorized to update this comment.',
      });
    }

    comment.content = content;
    await comment.save();

    return res.status(200).json({ message: 'Comment updated.' });
  } catch (error) {
    next(error);
  }
};

// findOrCreateComment
export const findOrCreateComment = async (req, res, next) => {
  try {
    const { postId, userId, content } = req.body;
    const [comment, created] = await Comment.findOrCreate({
      where: { postId, userId, content },
      defaults: { postId, userId, content },
    });

    return res.status(200).json({ comment, created });
  } catch (error) {
    next(error);
  }
};

// searchComments
export const searchComments = async (req, res, next) => {
  try {
    const word = req.query.word?.trim();
    const result = await Comment.findAndCountAll({
      where: {
        content: {
          [Op.like]: `%${word}%`,
        },
      },
    });

    if (result.count === 0) {
      return res.status(404).json({ message: 'no comments found.' });
    }

    return res.status(200).json({
      count: result.count,
      comments: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// getNewestComments
export const getNewestComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const comments = await Comment.findAll({
      where: { postId },
      attributes: ['id', 'content', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 3,
    });

    return res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
};

// getCommentDetailsById
export const getCommentDetailsById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comment = await Comment.findByPk(id, {
      attributes: ['id', 'content'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Post,
          as: 'post',
          attributes: ['id', 'title', 'content'],
        },
      ],
    });

    if (!comment) {
      return res.status(404).json({ message: 'no comment found' });
    }

    return res.status(200).json(comment);
  } catch (error) {
    next(error);
  }
};
