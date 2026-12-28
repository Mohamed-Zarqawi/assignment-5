import { Sequelize } from 'sequelize';
import { config } from '../config/config.service.js';

export const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: false,
});

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    await sequelize.sync({ alter: true });
    console.log('Models synchronized.');
  } catch (error) {
    console.error('Database connection failed:', error.message);
  }
};
