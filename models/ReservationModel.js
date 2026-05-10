import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Reservation = sequelize.define('Reservation', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'user_id'
    },
    restaurantId: {
        type: DataTypes.INTEGER,
        field: 'restaurant_id'
    },
    reservationDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'reservation_date'
    },
    guestsCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'guests_count'
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
        defaultValue: 'pending'
    },
    comment: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'Reservations',
    underscored: true
});
