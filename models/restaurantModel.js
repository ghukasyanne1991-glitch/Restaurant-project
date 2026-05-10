import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

class Restaurant extends Model {}

Restaurant.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT
        },
        cuisineType: {
            type: DataTypes.STRING(100),
            field: 'cuisine_type'
        },
        city: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: 'Yerevan'
        },
        address: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        latitude: {
            type: DataTypes.DECIMAL(10, 8),
            allowNull: false,
            validate: { min: -90, max: 90 }
        },
        longitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: false,
            validate: { min: -180, max: 180 }
        },
        rating: {
            type: DataTypes.FLOAT,
            defaultValue: 0
        },
        priceRange: {
            type: DataTypes.ENUM('$', '$$', '$$$', '$$$$'),
            field: 'price_range'
        },
        phone: {
            type: DataTypes.STRING(50)
        },
        image: {
            type: DataTypes.STRING(255)
        },
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'owner_id',
            references: {
                model: 'users',
                key: 'id'
            }
        }
    },
    {
        sequelize,
        modelName: 'Restaurant',
        tableName: 'restaurants',
        timestamps: true,
        underscored: true
    }
);

export default Restaurant;