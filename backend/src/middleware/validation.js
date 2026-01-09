export const validateSignup = (req, res, next) => {
  const { email, password, confirmPassword } = req.body;
  const errors = [];

  if (!email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    errors.push('Password must contain uppercase, lowercase, and number');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

export const validateBusiness = (req, res, next) => {
  const { businessName, category, city, phone, whatsappNumber } = req.body;
  const errors = [];

  if (!businessName || businessName.trim().length < 2) {
    errors.push('Business name must be at least 2 characters');
  }

  if (!category) {
    errors.push('Category is required');
  }

  if (!city || city.trim().length < 2) {
    errors.push('City is required');
  }

  if (!phone) {
    errors.push('Phone number is required');
  } else if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) {
    errors.push('Invalid phone number format');
  }

  if (whatsappNumber && !/^[6-9]\d{9}$/.test(whatsappNumber.replace(/\D/g, ''))) {
    errors.push('Invalid WhatsApp number format');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

export const validateService = (req, res, next) => {
  const { serviceName, price } = req.body;
  const errors = [];

  if (!serviceName || serviceName.trim().length < 2) {
    errors.push('Service name must be at least 2 characters');
  }

  if (price === undefined || price === null) {
    errors.push('Price is required');
  } else if (isNaN(price) || price < 0) {
    errors.push('Price must be a positive number');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

export const validateSubscription = (req, res, next) => {
  const { planType, paymentId, paymentSignature } = req.body;
  const errors = [];

  if (!planType || !['free', 'pro'].includes(planType)) {
    errors.push('Valid plan type is required');
  }

  if (planType === 'pro') {
    if (!paymentId) {
      errors.push('Payment ID is required for Pro plan');
    }
    if (!paymentSignature) {
      errors.push('Payment signature is required for Pro plan');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};
