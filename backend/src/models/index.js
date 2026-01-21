import User from './User.js';
import Deck from './Deck.js';
import Card from './Card.js';
import UserProgress from './UserProgress.js';
import { Achievement, UserAchievement } from './Achievement.js';

// Define associations

// Deck -> Cards (1:n)
Deck.hasMany(Card, {
  foreignKey: 'deck_id',
  as: 'cards'
});
Card.belongsTo(Deck, {
  foreignKey: 'deck_id',
  as: 'deck'
});

// User -> UserProgress (1:n)
User.hasMany(UserProgress, {
  foreignKey: 'user_id',
  as: 'progress'
});
UserProgress.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Card -> UserProgress (1:n)
Card.hasMany(UserProgress, {
  foreignKey: 'card_id',
  as: 'progress'
});
UserProgress.belongsTo(Card, {
  foreignKey: 'card_id',
  as: 'card'
});

// User <-> Achievement (n:m through UserAchievement)
User.belongsToMany(Achievement, {
  through: UserAchievement,
  foreignKey: 'user_id',
  otherKey: 'achievement_id',
  as: 'achievements'
});
Achievement.belongsToMany(User, {
  through: UserAchievement,
  foreignKey: 'achievement_id',
  otherKey: 'user_id',
  as: 'users'
});

export {
  User,
  Deck,
  Card,
  UserProgress,
  Achievement,
  UserAchievement
};