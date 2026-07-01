const User = require('../models/User');
const Payment = require('../models/Payment');
const crypto = require('crypto');
const { getMailTransporter } = require('../config/mail');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// â”€â”€â”€ REGISTER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    // Create user
    const newUser = await User.create({ full_name, email, password, phone });

    // Store in session with proper structure
    req.session.user = {
      id: newUser.id,
      full_name: newUser.full_name,
      email: newUser.email,
      role: 'user'
    };

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: { id: newUser.id, full_name: newUser.full_name, email: newUser.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// â”€â”€â”€ LOGIN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Compare password
    const isMatch = await User.comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Store in session with proper structure
    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role
    };

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// â”€â”€â”€ LOGOUT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Could not log out.' });
    }
    res.clearCookie('gw_session', {
      path: '/',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
  });
};

// â”€â”€â”€ FORGOT PASSWORD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findByEmail(email);
    // Always return success to avoid email enumeration
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'Si cet e-mail est enregistrÃ©, un lien de rÃ©initialisation a Ã©tÃ© envoyÃ©.',
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await User.saveResetToken(email, resetToken, expires);

    const clientBase = process.env.CLIENT_URL || 'http://localhost:3000';
    const resetURL = `${clientBase.replace(/\/$/, '')}/reset-password?token=${resetToken}`;

    const isProd = process.env.NODE_ENV === 'production';
    const transporter = getMailTransporter();
    let mailSent = false;

    if (transporter) {
      try {
        const fromAddr = process.env.EMAIL_FROM || process.env.EMAIL_USER;
        const info = await transporter.sendMail({
          from: `Tourna <${fromAddr}>`,
          to: email,
          replyTo: process.env.EMAIL_USER,
          subject: 'Tourna â€” Password reset / Mot de passe',
          text: `RÃ©initialisez votre mot de passe (lien valable 1 h) :\n${resetURL}\n\nSi vous n'Ãªtes pas Ã  l'origine de cette demande, ignorez ce message.`,
          html: `
        <h2>RÃ©initialisation du mot de passe</h2>
        <p>Vous avez demandÃ© une rÃ©initialisation. Ouvrez le lien ci-dessous :</p>
        <p><a href="${resetURL}" style="
          display:inline-block;
          padding:12px 24px;
          background:#22c55e;
          color:#fff;
          text-decoration:none;
          border-radius:6px;
        ">RÃ©initialiser le mot de passe</a></p>
        <p>Ou copiez cette adresse dans votre navigateur :<br/><span style="word-break:break-all">${resetURL}</span></p>
        <p>Ce lien expire dans <strong>1 heure</strong>.</p>
        <p>Si vous n'avez pas demandÃ© cette rÃ©initialisation, ignorez cet e-mail.</p>
      `,
        });
        mailSent = true;
        console.log(
          '[Tourna] Reset email accepted by SMTP. messageId=',
          info.messageId,
          'to=',
          email,
          'accepted=',
          info.accepted,
          info.rejected?.length ? `rejected=${info.rejected}` : ''
        );
      } catch (err) {
        console.error('[Tourna] Password reset email failed:', err.message);
        if (err.response) {
          console.error('[Tourna] SMTP response:', err.response);
        }
        if (!isProd) {
          console.log('[Tourna] Dev fallback â€” reset link:', resetURL);
        }
      }
    } else if (!isProd) {
      console.log('[Tourna] SMTP non configurÃ© â€” lien de reset :', resetURL);
    }

    const payload = {
      success: true,
      message: mailSent
        ? 'Si cet e-mail est enregistrÃ©, un lien de rÃ©initialisation a Ã©tÃ© envoyÃ©. VÃ©rifiez aussi les courriers indÃ©sirables.'
        : 'Si cet e-mail est enregistrÃ©, un lien de rÃ©initialisation a Ã©tÃ© envoyÃ©.',
    };

    if (!isProd && !mailSent) {
      payload.devResetUrl = resetURL;
      payload.devHint =
        transporter == null
          ? 'SMTP non configurÃ© : utilisez le lien ci-dessous (dÃ©veloppement uniquement).'
          : "L'envoi d'e-mail a Ã©chouÃ© : utilisez le lien ci-dessous (dÃ©veloppement uniquement).";
    }

    return res.status(200).json(payload);
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// â”€â”€â”€ RESET PASSWORD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const user = await User.findByResetToken(token);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    await User.updatePassword(user.id, password);

    return res.status(200).json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// â”€â”€â”€ GET CURRENT USER (me) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Check for active subscription via user_subscriptions table (with real end_date check)
    const db = require('../config/db');
    const [activeSubs] = await db.execute(
      `SELECT * FROM user_subscriptions
       WHERE user_id = ? AND status = 'active' AND end_date >= NOW()
       ORDER BY end_date DESC LIMIT 1`,
      [user.id]
    );

    const activeSubscription = activeSubs.length > 0 ? activeSubs[0] : null;
    const hasActiveSubscription = activeSubscription !== null;

    const userWithSub = { ...user, hasActiveSubscription, activeSubscription };

    return res.status(200).json({ success: true, user: userWithSub });
  } catch (err) {
    console.error('Get me error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// â”€â”€â”€ CREATE ADMIN (for seeding) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.createAdmin = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    // Create admin user
    const adminUser = await User.create({ full_name, email, password, phone, role: 'admin' });

    // Store in session
    req.session.user = {
      id: adminUser.id,
      full_name: adminUser.full_name,
      email: adminUser.email,
      role: 'admin'
    };

    return res.status(201).json({
      success: true,
      message: 'Admin account created successfully.',
      user: { id: adminUser.id, full_name: adminUser.full_name, email: adminUser.email, role: 'admin' },
    });
  } catch (err) {
    console.error('Create admin error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// â”€â”€â”€ GOOGLE LOGIN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential token is required.' });
    }

    // Verify Google ID token
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch (verifyErr) {
      console.error('Google token verification failed:', verifyErr);
      return res.status(401).json({ success: false, message: 'Invalid Google token.' });
    }

    const payload = ticket.getPayload();
    const { sub: googleId, email, name } = payload;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address not provided by Google account.' });
    }

    // 1. Find user by googleId
    let user = await User.findByGoogleId(googleId);

    // 2. If not found by googleId, check by email
    if (!user) {
      user = await User.findByEmail(email);
      if (user) {
        // Link Google ID to existing account
        await User.updateGoogleId(user.id, googleId);
        user.google_id = googleId;
      }
    }

    // 3. If still not found, create new user
    if (!user) {
      user = await User.create({
        full_name: name || 'Utilisateur Google',
        email,
        phone: null,
        password: null,
        google_id: googleId,
        role: 'user',
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    // Store user in session
    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    };

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully with Google.',
      user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Google login error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};
