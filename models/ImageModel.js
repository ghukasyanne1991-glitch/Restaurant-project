import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const RestaurantImage = sequelize.define('RestaurantImage', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    imageUrl: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'image_url'
    },
    publicId: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'public_id'
    },
    restaurantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'restaurant_id',
        references: {
            model: 'restaurants',
            key: 'id'
        },
        onDelete: 'CASCADE'
    }
},
    {
        tableName: 'restaurant_images',
        underscored: true,
        timestamps: true
    });

export default RestaurantImage;
