import { Sequelize } from 'sequelize';
import { Post, User, Comment } from '../../DB/models/index.js';

// createPost
export const createPost = async (req, res, next) => {
  try {
    const { title, content, userId } = req.body;
    const post = new Post({ title, content, userId });
    await post.save();

    return res.status(201).json({ message: 'Post created successfully.' });
  } catch (error) {
    next(error);
  }
};

// deletePost
export const deletePost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.userId !== Number(userId)) {
      return res.status(403).json({
        message: 'You are not authorized to delete this post.',
      });
    }

    await post.destroy();
    return res.status(200).json({ message: 'Post deleted.' });
  } catch (error) {
    next(error);
  }
};

// getPostsDetails
export const getPostsDetails = async (req, res, next) => {
  try {
    const posts = await Post.findAll({
      attributes: ['id', 'title'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name'],
        },
        {
          model: Comment,
          as: 'comments',
          attributes: ['id', 'content'],
        },
      ],
    });

    return res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
};

// getPostsCommentCount
export const getPostsCommentCount = async (req, res, next) => {
  try {
    const posts = await Post.findAll({
      attributes: ['id', 'title', [Sequelize.fn('COUNT', Sequelize.col('comments.id')), 'commentCount']],
      include: [
        {
          model: Comment,
          as: 'comments',
          attributes: [],
        },
      ],
      group: ['Post.id'],
    });

    return res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
};
