import { Message, User } from '../models/indexModel.js';
import { Op } from 'sequelize';

export const getMyChats = async (req, res, next) => {
    try {
        const userId = req.session.user.id;
        const messages = await Message.findAll({
            where: { [Op.or]: [{ senderId: userId }, { receiverId: userId }] },
            include: [
                { model: User, as: 'sender', attributes: ['id', 'username'] },
                { model: User, as: 'receiver', attributes: ['id', 'username'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        const chatsMap = new Map();
        messages.forEach(m => {
            const interlocutor = m.senderId === userId ? m.receiver : m.sender;
            if (interlocutor && !chatsMap.has(interlocutor.id)) {
                chatsMap.set(interlocutor.id, {
                    user: interlocutor,
                    lastMessage: m.message,
                    time: m.createdAt
                });
            }
        });

        res.render('my-chats', {
            chatList: Array.from(chatsMap.values()),
            user: req.session.user,
            title: 'Мои переписки'
        });
    } catch (err) { next(err); }
};

export const getChat = async (req, res, next) => {
    try {
        const senderId = req.session.user.id;
        const receiverId = req.params.userId;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { senderId, receiverId },
                    { senderId: receiverId, receiverId: senderId }
                ]
            },
            order: [['createdAt', 'ASC']]
        });

        const receiver = await User.findByPk(receiverId);
        res.render('chat', {
            messages,
            user: req.session.user,
            receiverId,
            receiverName: receiver ? receiver.username : 'User'
        });
    } catch (err) { next(err); }
};

export const socketHandler = (io, socket) => {
    // Вход и статус онлайн
    socket.on('join', (userId) => {
        socket.join(`user_${userId}`);
        socket.userId = userId;
        io.emit('user_status', { userId, status: 'online' });
    });

    // Проверка статуса
    socket.on('check_status', (receiverId) => {
        const isOnline = io.sockets.adapter.rooms.has(`user_${receiverId}`);
        socket.emit('user_status', { userId: receiverId, status: isOnline ? 'online' : 'offline' });
    });

    // Отключение
    socket.on('disconnect', () => {
        if (socket.userId) {
            io.emit('user_status', { userId: socket.userId, status: 'offline' });
        }
    });

    // Печать
    socket.on('typing', (data) => {
        io.to(`user_${data.receiverId}`).emit('display_typing', { senderId: data.senderId });
    });

    // Сообщение
    socket.on('send_message', async (data) => {
        const { senderId, receiverId, message } = data;
        try {
            const newMessage = await Message.create({ senderId, receiverId, message });
            io.to(`user_${receiverId}`).emit('receive_message', {
                id: newMessage.id, senderId, message, createdAt: newMessage.createdAt
            });
            io.to(`user_${receiverId}`).emit('new_notification', { message: `Новое сообщение!` });
        } catch (err) { console.error(err); }
    });

    // Удаление
    socket.on('delete_message', async (data) => {
        const { messageId, receiverId } = data;
        try {
            await Message.destroy({ where: { id: messageId } });
            io.to(`user_${receiverId}`).emit('message_deleted', { messageId });
        } catch (err) { console.error(err); }
    });
};