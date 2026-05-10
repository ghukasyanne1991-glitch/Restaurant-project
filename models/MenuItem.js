import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const MenuItem = sequelize.define('MenuItem', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    price: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    image: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "https://loremflickr.com"
    },
    restaurantId: {
        type: DataTypes.INTEGER,
        field: 'restaurant_id',
        allowNull: false
    }
}, {
    tableName: 'menu_items',
    underscored: true,
    timestamps: true
});

export default MenuItem;
