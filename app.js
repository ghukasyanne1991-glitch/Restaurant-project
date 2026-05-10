import 'dotenv/config';
import createError from 'http-errors';
import express from 'express';
import session from 'express-session';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';


import i18next from './config/i18n.js';
import middleware from 'i18next-http-middleware';
import { socketHandler } from './controllers/chatController.js';
import { Server } from 'socket.io';
import { sequelize } from './config/database.js';
import { Notification } from './models/indexModel.js';
import { setUser } from './middleware/user.js';
import indexRouter from './routes/indexRoutes.js';

const app = express();

app.setupSocket = (server) => {
  const io = new Server(server);
  app.set('io', io);

  io.on('connection', (socket) => {
    socketHandler(io, socket);
  });
};

// View engine setup
app.set('views', path.resolve('views'));
app.set('view engine', 'ejs');

app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.resolve('public')));

// Сессии
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 86400000
  }
}));

app.use(middleware.handle(i18next));

app.use(setUser);

app.use(async (req, res, next) => {
  res.locals.t = req.t;
  res.locals.currentLng = req.language || 'ru';
  res.locals.user = req.session.user || null;

  if (req.session && req.session.user) {
    try {
      res.locals.unreadCount = await Notification.count({
        where: { userId: req.session.user.id, isRead: false }
      });
    } catch (e) {
      res.locals.unreadCount = 0;
    }
  } else {
    res.locals.unreadCount = 0;
  }
  next();
});


app.use('/', indexRouter);

// DB
sequelize.authenticate()
    .then(() => {
      console.log('Connection to the database was successful.');
      return sequelize.sync(); // Используйте alter вместо force, чтобы не удалять данные
    })
    .then(() => console.log('The database is synchronized'))
    .catch(err => {
      console.error('Error database', err.message);
    });

// Error handlers
app.use((req, res, next) => next(createError(404)));
app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

export default app;