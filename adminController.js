const db = require('../models/db');

// ─── STATS ───────────────────────────────
exports.getStats = async (req, res) => {
  try {
    const [[{ patients }]] = await db.query('SELECT COUNT(*) as patients FROM patients');
    const [[{ medecins }]] = await db.query('SELECT COUNT(*) as medecins FROM medecins');
    const [[{ rdv }]]      = await db.query('SELECT COUNT(*) as rdv FROM rendez_vous WHERE DATE(date) = CURDATE()');
    const [[{ revenus }]]  = await db.query('SELECT COALESCE(SUM(prix), 0) as revenus FROM consultations WHERE MONTH(date) = MONTH(CURDATE()) AND YEAR(date) = YEAR(CURDATE())');

    console.log('Stats:', { patients, medecins, rdv, revenus }); // ← pour déboguer

    res.json({
      patients,
      medecins,
      rdv,
      revenus: revenus || 0
    });

  } catch (error) {
    console.log('Erreur stats:', error);
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};
// ─── PATIENTS ────────────────────────────
exports.getPatients = async (req, res) => {
  try {
    const [patients] = await db.query(`
      SELECT p.id, u.nom, u.email, p.telephone, p.sexe, p.date_naissance, u.created_at
      FROM patients p
      JOIN users u ON p.user_id = u.id
      ORDER BY u.created_at DESC
    `);
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    await db.query('DELETE FROM patients WHERE id = ?', [req.params.id]);
    res.json({ message: 'Patient supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── MÉDECINS ────────────────────────────
exports.getMedecins = async (req, res) => {
  try {
    const [medecins] = await db.query(`
      SELECT m.id, u.nom, u.email, m.specialite, m.telephone,
      COUNT(c.id) as total_consultations
      FROM medecins m
      JOIN users u ON m.user_id = u.id
      LEFT JOIN consultations c ON c.medecin_id = m.id
      GROUP BY m.id
      ORDER BY u.nom ASC
    `);
    res.json(medecins);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

exports.deleteMedecin = async (req, res) => {
  try {
    await db.query('DELETE FROM medecins WHERE id = ?', [req.params.id]);
    res.json({ message: 'Médecin supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

exports.updateMedecin = async (req, res) => {
  const { nom, specialite, email, telephone } = req.body;
  try {
    await db.query(
      'UPDATE users SET nom = ?, email = ? WHERE id = (SELECT user_id FROM medecins WHERE id = ?)',
      [nom, email, req.params.id]
    );
    await db.query(
      'UPDATE medecins SET specialite = ?, telephone = ? WHERE id = ?',
      [specialite, telephone, req.params.id]
    );
    res.json({ message: 'Médecin modifié avec succès !' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── RENDEZ-VOUS ─────────────────────────
exports.getRendezVous = async (req, res) => {
  try {
    const [rdv] = await db.query(`
      SELECT r.id, r.date, r.motif, r.statut,
      u_p.nom as patient_nom,
      u_m.nom as medecin_nom
      FROM rendez_vous r
      JOIN patients p ON r.patient_id = p.id
      JOIN users u_p ON p.user_id = u_p.id
      JOIN medecins m ON r.medecin_id = m.id
      JOIN users u_m ON m.user_id = u_m.id
      ORDER BY r.date DESC
    `);
    res.json(rdv);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

exports.updateRendezVous = async (req, res) => {
  const { statut } = req.body;
  try {
    await db.query('UPDATE rendez_vous SET statut = ? WHERE id = ?', [statut, req.params.id]);
    res.json({ message: 'Rendez-vous mis à jour.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── CONSULTATIONS ───────────────────────
exports.getConsultations = async (req, res) => {
  try {
    const [consultations] = await db.query(`
      SELECT c.id, c.date, c.symptomes, c.diagnostic, c.prix,
      u_p.nom as patient_nom,
      u_m.nom as medecin_nom
      FROM consultations c
      JOIN patients p ON c.patient_id = p.id
      JOIN users u_p ON p.user_id = u_p.id
      JOIN medecins m ON c.medecin_id = m.id
      JOIN users u_m ON m.user_id = u_m.id
      ORDER BY c.date DESC
    `);
    res.json(consultations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── FACTURATION ─────────────────────────
exports.getFacturation = async (req, res) => {
  try {
    const [facturation] = await db.query(`
      SELECT 
        MONTH(date) as mois,
        YEAR(date) as annee,
        SUM(prix) as total,
        COUNT(*) as nb_consultations
      FROM consultations
      GROUP BY YEAR(date), MONTH(date)
      ORDER BY annee DESC, mois DESC
    `);
    res.json(facturation);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

// ─── UTILISATEURS ────────────────────────
exports.getUtilisateurs = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, nom, email, role, created_at
      FROM users
      ORDER BY created_at DESC
    `);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};

exports.deleteUtilisateur = async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Utilisateur supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.', error });
  }
};