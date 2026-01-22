import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Card = sequelize.define('Card', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  deck_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'decks',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  front: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
    comment: 'Question content: {text, code, image}'
  },
  back: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
    comment: 'Answer content: {text, code, image, explanation}'
  },
  base_difficulty: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
    validate: {
      min: 1,
      max: 5
    }
  },
  damage_value: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    comment: 'Damage dealt to boss when answered correctly'
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'cards',
  timestamps: true
});

export default Card;