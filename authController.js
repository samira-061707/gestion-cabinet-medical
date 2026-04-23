const db = require('../models/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// ─── INSCRIPTION ─────────────────────────
exports.register = async (req, res) => {
  const { nom, email, password, telephone } = req.body;

  try {
    const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (nom, email, password, role) VALUES (?, ?, ?, ?)',
      [nom, email, hashedPassword, 'patient']
    );

    // Créer le profil patient
    await db.query(
      'INSERT INTO patients (user_id, telephone) VALUES (?, ?)',
      [result.insertId, telephone || null]
    );

    res.status(201).json({ message: 'Compte créé avec succès !' });

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── CONNEXION ───────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const token = jwt.sign(
      { id: user.id, nom: user.nom, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Connexion réussie !',
      token,
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role }
    });

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── CRÉER UN MÉDECIN (par l'admin) ──────
exports.createMedecin = async (req, res) => {
  const { nom, email, password, specialite, telephone } = req.body;

  try {
    const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (nom, email, password, role) VALUES (?, ?, ?, ?)',
      [nom, email, hashedPassword, 'medecin']
    );

    await db.query(
      'INSERT INTO medecins (user_id, specialite, telephone) VALUES (?, ?, ?)',
      [result.insertId, specialite, telephone]
    );

    res.status(201).json({ message: 'Compte médecin créé avec succès !' });

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};