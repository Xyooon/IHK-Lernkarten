import dotenv from 'dotenv';
import { syncDatabase } from '../config/database.js';
import * as models from '../models/index.js';

dotenv.config();

const { User, Deck, Card, Achievement, UserProgress } = models;

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Sync database (recreate tables)
    await syncDatabase(true);

    // Create test user
    console.log('Creating test user...');
    await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password_hash: 'password123',
      total_xp: 500,
      current_level: 3,
      streak_days: 5
    });

    // Create decks
    console.log('Creating decks...');

    const deck1 = await Deck.create({
      name: 'Hardware & Betriebssysteme Basics',
      description: 'Grundlagen der Hardware und Betriebssysteme',
      category: 'Hardware & Betriebssysteme',
      icon: 'cpu'
    });

    const deck2 = await Deck.create({
      name: 'Netzwerktechnik Grundlagen',
      description: 'Basics der Netzwerktechnik und Protokolle',
      category: 'Vernetzte Systeme',
      icon: 'network'
    });

    const deck3 = await Deck.create({
      name: 'Programmierung Basics',
      description: 'Grundlagen der Programmierung und Algorithmen',
      category: 'Anwendungsentwicklung',
      icon: 'code'
    });

    const deck4 = await Deck.create({
      name: 'WiSo & Recht',
      description: 'Wirtschafts- und Sozialkunde',
      category: 'Wirtschafts- & Sozialkunde',
      icon: 'briefcase'
    });

    // Create sample cards
    console.log('Creating sample cards...');

    // Hardware cards
    await Card.bulkCreate([
      {
        deck_id: deck1.id,
        front: { text: 'Was bedeutet die Abkürzung RAM?' },
        back: {
          text: 'Random Access Memory',
          explanation: 'RAM ist ein flüchtiger Arbeitsspeicher, der Daten nur bei aktiver Stromversorgung speichert.'
        },
        base_difficulty: 1,
        damage_value: 20,
        tags: ['Hardware', 'Speicher']
      },
      {
        deck_id: deck1.id,
        front: { text: 'Erklären Sie den Unterschied zwischen RAID 1 und RAID 5.' },
        back: {
          text: 'RAID 1 spiegelt Daten auf zwei Festplatten (Redundanz), RAID 5 verteilt Daten und Parität auf mind. 3 Festplatten.',
          explanation: 'RAID 1 bietet 100% Redundanz aber nur 50% Speichereffizienz. RAID 5 bietet bessere Effizienz mit n-1 nutzbarer Kapazität.'
        },
        base_difficulty: 4,
        damage_value: 80,
        tags: ['Hardware', 'RAID', 'Speichersysteme']
      },
      {
        deck_id: deck1.id,
        front: { text: 'Was ist der Unterschied zwischen HDD und SSD?' },
        back: {
          text: 'HDD (Hard Disk Drive) verwendet rotierende magnetische Scheiben, SSD (Solid State Drive) nutzt Flash-Speicher.',
          explanation: 'SSDs sind schneller, leiser und stoßfester, aber teurer pro GB. HDDs bieten mehr Speicher für weniger Geld.'
        },
        base_difficulty: 2,
        damage_value: 40,
        tags: ['Hardware', 'Speicher']
      }
    ]);

    // Network cards
    await Card.bulkCreate([
      {
        deck_id: deck2.id,
        front: { text: 'Welche IP-Adresse gehört zur Netzwerkadresse 192.168.10.0/24?', code: '192.168.10.45\n192.168.10.128\n192.168.11.1' },
        back: {
          text: '192.168.10.45 und 192.168.10.128',
          explanation: 'Mit Subnetzmaske /24 (255.255.255.0) gehören alle Adressen von 192.168.10.0 bis 192.168.10.255 zum Netz.'
        },
        base_difficulty: 3,
        damage_value: 60,
        tags: ['Netzwerk', 'IP', 'Subnetting']
      },
      {
        deck_id: deck2.id,
        front: { text: 'In welcher OSI-Schicht arbeitet ein Router?' },
        back: {
          text: 'Schicht 3 (Network Layer / Vermittlungsschicht)',
          explanation: 'Router arbeiten auf Layer 3 und treffen Routing-Entscheidungen basierend auf IP-Adressen.'
        },
        base_difficulty: 2,
        damage_value: 40,
        tags: ['Netzwerk', 'OSI', 'Router']
      },
      {
        deck_id: deck2.id,
        front: { text: 'Was ist der Unterschied zwischen TCP und UDP?' },
        back: {
          text: 'TCP ist verbindungsorientiert und garantiert Zustellung, UDP ist verbindungslos und schneller.',
          explanation: 'TCP: Transmission Control Protocol - zuverlässig, langsamer. UDP: User Datagram Protocol - schnell, keine Garantie.'
        },
        base_difficulty: 3,
        damage_value: 60,
        tags: ['Netzwerk', 'Protokolle', 'TCP', 'UDP']
      }
    ]);

    // Programming cards
    await Card.bulkCreate([
      {
        deck_id: deck3.id,
        front: { text: 'Was ist der Unterschied zwischen einer While- und einer Do-While-Schleife?', code: 'while(bedingung) { }\ndo { } while(bedingung);' },
        back: {
          text: 'While prüft Bedingung vor Ausführung, Do-While prüft nach der ersten Ausführung.',
          explanation: 'Do-While wird mindestens 1x ausgeführt, While kann 0x ausgeführt werden.'
        },
        base_difficulty: 2,
        damage_value: 40,
        tags: ['Programmierung', 'Schleifen', 'Algorithmen']
      },
      {
        deck_id: deck3.id,
        front: { text: 'Was ist die 3. Normalform (3NF) in Datenbanken?' },
        back: {
          text: 'Keine transitiven Abhängigkeiten: Nicht-Schlüssel-Attribute hängen nur vom Primärschlüssel ab.',
          explanation: 'Jedes Nicht-Schlüssel-Attribut muss direkt vom Primärschlüssel abhängen, nicht über andere Attribute.'
        },
        base_difficulty: 4,
        damage_value: 80,
        tags: ['Datenbank', 'Normalisierung', '3NF']
      },
      {
        deck_id: deck3.id,
        front: { text: 'Was ist der Big-O-Notation-Wert einer einfachen For-Schleife?', code: 'for(int i=0; i<n; i++) { }' },
        back: {
          text: 'O(n) - lineare Komplexität',
          explanation: 'Die Schleife durchläuft n Elemente, daher wächst die Laufzeit linear mit der Eingabegröße.'
        },
        base_difficulty: 3,
        damage_value: 60,
        tags: ['Algorithmen', 'Komplexität', 'Big-O']
      }
    ]);

    // WiSo cards
    await Card.bulkCreate([
      {
        deck_id: deck4.id,
        front: { text: 'Welche Kündigungsfrist gilt nach BBiG für Azubis nach der Probezeit?' },
        back: {
          text: '4 Wochen zum Monatsende',
          explanation: 'Nach der Probezeit können Azubis mit einer Frist von 4 Wochen zum Monatsende kündigen.'
        },
        base_difficulty: 2,
        damage_value: 40,
        tags: ['WiSo', 'BBiG', 'Arbeitsrecht']
      },
      {
        deck_id: deck4.id,
        front: { text: 'Was versteht man unter dem Handelsregister?' },
        back: {
          text: 'Öffentliches Verzeichnis aller Kaufleute und Handelsgesellschaften beim Amtsgericht.',
          explanation: 'Das Handelsregister enthält wichtige Informationen über Unternehmen und ist öffentlich einsehbar.'
        },
        base_difficulty: 2,
        damage_value: 40,
        tags: ['WiSo', 'BWL', 'Handelsrecht']
      },
      {
        deck_id: deck4.id,
        front: { text: 'Nennen Sie drei Rechtsformen für Unternehmen.' },
        back: {
          text: 'Einzelunternehmen, GmbH (Gesellschaft mit beschränkter Haftung), AG (Aktiengesellschaft)',
          explanation: 'Weitere: OHG, KG, UG, GmbH & Co. KG. Unterscheiden sich in Haftung, Gründungsaufwand und Kapitalbedarf.'
        },
        base_difficulty: 1,
        damage_value: 20,
        tags: ['WiSo', 'Rechtsformen', 'BWL']
      }
    ]);

    // Create achievements
    console.log('Creating achievements...');
    await Achievement.bulkCreate([
      {
        name: 'Erste Schritte',
        description: 'Beantworte deine erste Karte richtig',
        criteria: { type: 'correct_answers', value: 1 },
        icon_url: 'star',
        points: 50,
        rarity: 'common'
      },
      {
        name: 'Level 5 erreicht',
        description: 'Erreiche Level 5',
        criteria: { type: 'level', value: 5 },
        icon_url: 'trophy',
        points: 200,
        rarity: 'rare'
      },
      {
        name: 'Fleißbienchen',
        description: 'Lerne 7 Tage am Stück',
        criteria: { type: 'streak', value: 7 },
        icon_url: 'flame',
        points: 300,
        rarity: 'epic'
      },
      {
        name: 'Wissensdurst',
        description: 'Beantworte 100 Karten',
        criteria: { type: 'reviews', value: 100 },
        icon_url: 'book-open',
        points: 500,
        rarity: 'epic'
      },
      {
        name: 'Meister des Gedächtnisses',
        description: 'Erreiche Box 5 mit 50 Karten',
        criteria: { type: 'mastered_cards', value: 50 },
        icon_url: 'brain',
        points: 1000,
        rarity: 'legendary'
      },
      {
        name: 'XP Sammler',
        description: 'Sammle 5000 XP',
        criteria: { type: 'total_xp', value: 5000 },
        icon_url: 'zap',
        points: 500,
        rarity: 'rare'
      }
    ]);

    // Initialize learning progress for test user
    console.log('Initializing learning progress for test user...');
    const testUser = await User.findOne({ where: { email: 'test@example.com' } });
    const allCards = await Card.findAll();

    const progressRecords = allCards.map(card => ({
      user_id: testUser.id,
      card_id: card.id,
      current_box: 1,
      next_review: new Date(), // Due immediately
      reviews_count: 0,
      correct_count: 0,
      incorrect_count: 0
    }));

    await UserProgress.bulkCreate(progressRecords);
    console.log(`Created ${progressRecords.length} progress records for learning mode.`);

    console.log('✅ Database seeded successfully!');
    console.log('\nTest credentials:');
    console.log('  Email: test@example.com');
    console.log('  Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();