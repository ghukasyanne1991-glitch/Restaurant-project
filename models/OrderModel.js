import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

class Order extends Model {}

Order.init({
    status: {
        type: DataTypes.STRING,
        defaultValue: 'pending'
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2) },
    stripeSessionId: {
        type: DataTypes.STRING,
        field: 'stripe_session_id'
    },
    userId: {
        type: DataTypes.INTEGER,
        field: 'user_id'
    }
}, {
    sequelize, modelName: 'Order',
    tableName: 'orders',
    underscored: true
});

export default Order;