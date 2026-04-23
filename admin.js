const express    = require('express');
const router     = express.Router();
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

// ─── STATS TABLEAU DE BORD ───────────────
router.get('/stats', verifyToken, isAdmin, adminController.getStats);

// ─── PATIENTS ────────────────────────────
router.get('/patients',        verifyToken, isAdmin, adminController.getPatients);
router.delete('/patients/:id', verifyToken, isAdmin, adminController.deletePatient);

// ─── MÉDECINS ────────────────────────────
router.get('/medecins',        verifyToken, isAdmin, adminController.getMedecins);
router.put('/medecins/:id',    verifyToken, isAdmin, adminController.updateMedecin);  // ← ajouter
router.delete('/medecins/:id', verifyToken, isAdmin, adminController.deleteMedecin);

// ─── RENDEZ-VOUS ─────────────────────────
router.get('/rendezvous',     verifyToken, isAdmin, adminController.getRendezVous);
router.put('/rendezvous/:id', verifyToken, isAdmin, adminController.updateRendezVous);

// ─── CONSULTATIONS ───────────────────────
router.get('/consultations', verifyToken, isAdmin, adminController.getConsultations);

// ─── FACTURATION ─────────────────────────
router.get('/facturation', verifyToken, isAdmin, adminController.getFacturation);

// ─── UTILISATEURS ────────────────────────
router.get('/utilisateurs',        verifyToken, isAdmin, adminController.getUtilisateurs);
router.delete('/utilisateurs/:id', verifyToken, isAdmin, adminController.deleteUtilisateur);

module.exports = router;