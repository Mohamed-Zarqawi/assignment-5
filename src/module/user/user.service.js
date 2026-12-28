import { User } from '../../DB/models/index.js';

// signup
export const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists.' });
    }

    const user = User.build({ name, email, password, role });
    await user.save();

    return res.status(201).json({ message: 'User added successfully.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        message: error.errors?.map((e) => e.message).join(', ') || error.message,
      });
    }
    return res.status(400).json({ message: error.message });
  }
};

// createOrUpdateUser
export const createOrUpdateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, age, role, password } = req.body;

    const existingUser = await User.findByPk(id);

    if (existingUser) {
      await existingUser.update({ name, email, age, role }, { validate: false });
    } else {
      await User.create(
        {
          id: Number(id),
          name,
          email,
          age,
          role,
          password: password || 'defaultPassword123',
        },
        { validate: false },
      );
    }

    return res.status(200).json({
      message: 'User created or updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// getUserByEmail
export const getUserByEmail = async (req, res, next) => {
  try {
    const { email } = req.query;
    const user = await User.findOne({
      where: { email },
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'no user found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

// getUserById
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      attributes: { exclude: ['role', 'password'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'no user found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
