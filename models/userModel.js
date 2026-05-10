import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import bcrypt from 'bcrypt';

class User extends Model {
    async comparePassword(plainPassword) {
        return bcrypt.compare(plainPassword, this.password);
    }
}

User.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false, unique: true,
        validate: { isEmail: true } },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false },
    role: {
        type: DataTypes.ENUM('user', 'owner', 'admin'),
        defaultValue: 'user' },
    language: {
        type: DataTypes.STRING(5),
        defaultValue: 'am' }
}, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true,
    scopes: {
        withoutPassword: {
            attributes: { exclude: ['password'] }
        }
    },
    hooks: {
        beforeSave: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    }
});
export default User;
