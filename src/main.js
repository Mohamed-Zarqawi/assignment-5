import express from 'express';
import { config } from './config/config.service.js';
import { connectDB } from './DB/connection.db.js';
import { userRouter } from './module/user/index.js';
import { postRouter } from './module/post/index.js';
import { commentRouter } from './module/comment/index.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();
app.use(express.json());

app.use('/users', userRouter);
app.use('/user', userRouter);
app.use('/posts', postRouter);
app.use('/comments', commentRouter);

app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`Server is running on http://localhost:${config.port}`);
  });
};

startServer();
