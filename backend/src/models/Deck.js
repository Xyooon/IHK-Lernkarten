import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Deck = sequelize.define('Deck', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM(
      'Hardware & Betriebssysteme',
      'Vernetzte Systeme',
      'Anwendungsentwicklung',
      'Wirtschafts- & Sozialkunde',
      'Eigene Karten'
    ),
    allowNull: false,
    defaultValue: 'Hardware & Betriebssysteme'
  },
  icon: {
    type: DataTypes.STRING(50),
    defaultValue: 'book'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'decks',
  timestamps: true
});

export default Deck;