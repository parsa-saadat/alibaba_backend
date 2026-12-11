import {
  refreshSessionService,
  sendLoginCodeService,
  verifyLoginCodeService,
} from './auth.service.js';

export const sendCodeController = async (req, res) => {
  try {
    const { phone } = req.body;
    const code = await sendLoginCodeService({ phone });

    res.status(200).json({
      body: code || null,
      status: 200,
      message: 'Code sent successfully',
      success: true,
    });
  } catch (e) {
    res.status(e.cause?.code || 500).json({
      body: null,
      status: e.cause?.code || 500,
      message: e.message,
      ...(e.cause?.code===503 ? {error_code:"SMS_UNAVAILABLE"}:{}),
      success: false,
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { phone, code } = req.body;
    const token = await verifyLoginCodeService({ phone, code });

    res.status(200).json({
      body: token,
      status: 200,
      message: 'Login successfully',
      success: true,
    });
  } catch (e) {
    res.status(e.cause?.code || 500).json({
      body: null,
      status: e.cause?.code || 500,
      message: e.message,
      success: false,
    });
  }
};

export const sessionController = async (req, res) => {
  try {
    const session = await refreshSessionService(req.user);
    res.status(200).json({
      body: session,
      status: 200,
      message: 'Session is valid',
      success: true,
    });
  } catch (e) {
    res.status(e.cause?.code || 500).json({
      body: null,
      status: e.cause?.code || 500,
      message: e.message,
      success: false,
    });
  }
};
