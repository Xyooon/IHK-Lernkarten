import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const UserProgress = sequelize.define('UserProgress', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  card_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'cards',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  current_box: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1,
      max: 5
    },
    comment: 'Leitner box number (1-5)'
  },
  next_review: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'When this card is due for review'
  },
  reviews_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  correct_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  incorrect_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  last_reviewed: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'user_progress',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'card_id']
    },
    {
      fields: ['next_review']
    }
  ]
});

export default UserProgress;